// Provider registry for the AI panel.
//
// SDK v4 note: provider instances are created with `create*` factory
// functions taking an options object. The default exports (e.g. `openai`)
// are preconfigured instances whose call signature creates a *model*, so
// they must NOT be called with an API key.
import { createOllama } from 'ai-sdk-ollama';
import { createOpenAI } from '@ai-sdk/openai';
import { createAnthropic } from '@ai-sdk/anthropic';
import { createGoogle } from '@ai-sdk/google';
import { createOpenRouter } from '@openrouter/ai-sdk-provider';
import { createOpenAICompatible } from '@ai-sdk/openai-compatible';

export const providers = {
  ollama: {
    id: 'ollama',
    label: 'Ollama (local)',
    needsKey: false,
    defaultBaseUrl: 'http://localhost:11434',
    createModel(apiKey, baseUrl) {
      return createOllama({
        baseURL: baseUrl || this.defaultBaseUrl,
        apiKey: apiKey || undefined,
      });
    },
    suggestedModels: ['llama3.2', 'mistral', 'phi3'],
  },
  llamaCpp: {
    id: 'llamaCpp',
    label: 'llama.cpp (local)',
    needsKey: false,
    defaultBaseUrl: 'http://localhost:8080/v1',
    createModel(apiKey, baseUrl) {
      return createOpenAICompatible({
        name: 'llamacpp',
        baseURL: baseUrl || this.defaultBaseUrl,
        apiKey: apiKey || undefined,
      });
    },
    suggestedModels: ['llama-3.2', 'mistral'],
  },
  openai: {
    id: 'openai',
    label: 'OpenAI (cloud)',
    needsKey: true,
    defaultBaseUrl: undefined,
    createModel(apiKey) {
      if (!apiKey) throw new Error('OpenAI API key required');
      return createOpenAI({ apiKey });
    },
    suggestedModels: ['gpt-4o-mini', 'gpt-4o'],
  },
  anthropic: {
    id: 'anthropic',
    label: 'Anthropic (cloud)',
    needsKey: true,
    defaultBaseUrl: undefined,
    createModel(apiKey) {
      if (!apiKey) throw new Error('Anthropic API key required');
      return createAnthropic({ apiKey });
    },
    suggestedModels: ['claude-haiku-3.5', 'claude-sonnet-3.5'],
  },
  google: {
    id: 'google',
    label: 'Google (cloud)',
    needsKey: true,
    defaultBaseUrl: undefined,
    createModel(apiKey) {
      if (!apiKey) throw new Error('Google API key required');
      return createGoogle({ apiKey });
    },
    suggestedModels: ['gemini-2.0-flash', 'gemini-1.5-pro'],
  },
  openrouter: {
    id: 'openrouter',
    label: 'OpenRouter (cloud)',
    needsKey: true,
    defaultBaseUrl: undefined,
    createModel(apiKey) {
      if (!apiKey) throw new Error('OpenRouter API key required');
      return createOpenRouter({ apiKey });
    },
    suggestedModels: ['openrouter/random'],
  },
};

// Default provider for local-first UX
export const defaultProvider = 'ollama';
