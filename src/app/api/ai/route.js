import { NextResponse } from 'next/server';
import { providers } from '../../../lib/ai/providers';
import { withAbortSupport } from '../../../lib/ai/abortableModel';
import { generateFullResume, generateSection } from '../../../lib/ai/generateResume';

// AI generation runs in the Node runtime, not the browser. The panel POSTs its
// inputs here; this handler rebuilds the model and calls it server-to-server,
// which bypasses the browser Same-Origin/CORS restriction that otherwise blocks
// cross-origin (OpenAI-compatible / Ollama) endpoints like a remote llama.cpp.
export const runtime = 'nodejs';

function badRequest(message) {
  return NextResponse.json({ error: message }, { status: 400 });
}

export async function POST(req) {
  let body;
  try {
    body = await req.json();
  } catch {
    return badRequest('Invalid JSON body');
  }

  const { providerId, modelId, apiKey, baseUrl, target, prompt, fileTexts, locale, currentResume } = body ?? {};

  const provider = providers[providerId];
  if (!provider) return badRequest(`Unknown provider: ${providerId}`);
  if (provider.needsKey && !apiKey) return badRequest(`${provider.label} requires an API key`);
  if (!modelId) return badRequest('Model ID is required');
  if (typeof prompt !== 'string' || !prompt.trim()) return badRequest('Prompt is required');

  // Forward a client-side cancel into the in-flight model call. (If the host
  // does not surface a live request signal, the server still runs to completion;
  // the panel's own AbortController already stops the UI immediately.)
  const controller = new AbortController();
  if (req.signal?.addEventListener) {
    req.signal.addEventListener('abort', () => controller.abort());
  }

  try {
    const providerInstance = provider.createModel(apiKey, baseUrl);
    const model = withAbortSupport(providerInstance.languageModel(modelId));

    let result;
    if (target === 'full') {
      result = await generateFullResume({
        model,
        prompt,
        fileTexts,
        locale,
        currentResume,
        abortSignal: controller.signal,
      });
    } else {
      result = await generateSection({
        model,
        section: target,
        prompt,
        fileTexts,
        currentResume,
        locale,
        abortSignal: controller.signal,
      });
    }

    return NextResponse.json({ result });
  } catch (err) {
    if (controller.signal.aborted || err?.name === 'AbortError') {
      return NextResponse.json({ error: 'aborted' }, { status: 499 });
    }
    console.error('[/api/ai] generation failed:', err);
    return NextResponse.json({ error: err?.message || String(err) }, { status: 500 });
  }
}
