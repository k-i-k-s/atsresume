import { generateObject, generateText } from 'ai';
import { fullResumeAiSchema, sectionSchemasAi, normalizeAiResume, normalizeAiSection } from './schemas';
import { buildFullResumeSystemPrompt, buildSectionPrompt, buildUserPrompt, buildSectionUserPrompt } from './prompts';

// Hard cap on total attached context so multi-file drops cannot blow the
// context window (each file is already capped per-file in extractText).
const MAX_TOTAL_FILE_CHARS = 100000;

export function joinFileTexts(fileTexts = []) {
  let joined = '';
  for (const text of fileTexts) {
    if (!text) continue;
    joined += `\n---\n${text}`;
    if (joined.length >= MAX_TOTAL_FILE_CHARS) break;
  }
  return joined.slice(0, MAX_TOTAL_FILE_CHARS);
}

// Generate a complete resume object matching fullResumeSchema.
export async function generateFullResume({ model, prompt, fileTexts = [], locale = 'en', currentResume = null, abortSignal }) {
  // The lenient gate accepts the array-vs-string slop that non-structured-output
  // models emit; normalize + strict re-validation produce the app's canonical shape.
  const result = await generateObject({
    model,
    schema: fullResumeAiSchema,
    system: buildFullResumeSystemPrompt(locale, currentResume),
    prompt: buildUserPrompt(prompt, [joinFileTexts(fileTexts)]),
    abortSignal,
  });
  return normalizeAiResume(result.object);
}

// Generate a single section. Returns { section, mode, data } where `data`
// matches sectionSchemas[section] (array for list sections, string for summary).
export async function generateSection({ model, section, prompt, fileTexts = [], currentResume = null, locale = 'en', mode = 'append', abortSignal }) {
  const files = [joinFileTexts(fileTexts)];

  // Plain-text sections: structured object output infers the wrong (enum)
  // path for string schemas in ai v7, so use generateText directly.
  if (section === 'summary') {
    const result = await generateText({
      model,
      system: buildSectionPrompt(section, locale, currentResume),
      prompt: buildSectionUserPrompt(section, prompt, files, currentResume),
      abortSignal,
    });
    return { section, mode, data: result.text.trim() };
  }

  // sectionSchemas values are already the exact output shape (z.array for
  // list sections) — pass through without wrapping.
  const schema = sectionSchemasAi[section];
  if (!schema) throw new Error(`Unknown section: ${section}`);

  const result = await generateObject({
    model,
    schema,
    system: buildSectionPrompt(section, locale, currentResume),
    prompt: buildSectionUserPrompt(section, prompt, files, currentResume),
    abortSignal,
  });
  return { section, mode, data: normalizeAiSection(section, result.object) };
}
