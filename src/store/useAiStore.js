import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { defaultProvider, providers } from '../lib/ai/providers';

const useAiStore = create(
  persist(
    (set, get) => ({
      // Settings
      providerId: defaultProvider,
      modelId: '',
      apiKey: '',
      baseUrl: providers[defaultProvider]?.defaultBaseUrl || '',
      loading: false,
      error: null,

      // Actions
      setProviderId: (providerId) => {
        const provider = providers[providerId];
        if (!provider) throw new Error(`Unknown provider: ${providerId}`);
        set({ providerId, modelId: '', baseUrl: provider.defaultBaseUrl || '' });
      },

      setModelId: (modelId) => set({ modelId }),
      setApiKey: (apiKey) => set({ apiKey }),
      setBaseUrl: (baseUrl) => set({ baseUrl }),

      setLoading: (loading) => set({ loading }),

      setError: (error) => set({ error, loading: false }),

      // Get the model instance for a given provider/model
      getModel: () => {
        const provider = providers[get().providerId];
        if (!provider) throw new Error(`Unknown provider: ${get().providerId}`);
        return provider.createModel(get().apiKey, get().baseUrl);
      },

      // Validate inputs before generation
      validate: () => {
        const provider = providers[get().providerId];
        if (!provider) throw new Error(`Unknown provider: ${get().providerId}`);
        if (provider.needsKey && !get().apiKey) {
          throw new Error(`${provider.label} requires an API key`);
        }
        if (!get().modelId) {
          throw new Error('Model ID is required');
        }
      },
    }),
    {
      name: 'atsresume-ai-settings',
      partialize: (state) => ({
        providerId: state.providerId,
        modelId: state.modelId,
        apiKey: state.apiKey,
        baseUrl: state.baseUrl,
      }),
    }
  )
);

export default useAiStore;
