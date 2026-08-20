'use client';

import React from 'react';
import { useTranslations } from '../../i18n/I18nProvider';
import { providers } from '../../lib/ai/providers';
import useAiStore from '../../store/useAiStore';

export default function ModelSelector() {
  const t = useTranslations();
  const { providerId, modelId, apiKey, baseUrl, setProviderId, setModelId, setApiKey, setBaseUrl } = useAiStore();
  const currentProvider = providers[providerId];

  return (
    <div className="mb-3 space-y-2">
      {/* Provider */}
      <div className="flex items-center gap-2">
        <label className="text-sm whitespace-nowrap" style={{ color: 'var(--brand-text)' }}>{t('aiPanel.providerLabel')}</label>
        <select
          value={providerId}
          onChange={(e) => setProviderId(e.target.value)}
          className="flex-1 p-1.5 rounded bg-white text-black border-0 text-sm"
        >
          {Object.values(providers).map((p) => (
            <option key={p.id} value={p.id}>{p.label}</option>
          ))}
        </select>
      </div>

      {/* Model ID */}
      <div className="flex items-center gap-2">
        <label className="text-sm whitespace-nowrap" style={{ color: 'var(--brand-text)' }}>{t('aiPanel.modelIdLabel')}</label>
        <input
          type="text"
          value={modelId}
          onChange={(e) => setModelId(e.target.value)}
          list={`models-${providerId}`}
          placeholder={currentProvider?.suggestedModels?.[0] || 'model-id'}
          className="flex-1 p-1.5 rounded bg-white text-black border-0 text-sm"
        />
        <datalist id={`models-${providerId}`}>
          {currentProvider?.suggestedModels?.map((m) => (
            <option key={m} value={m} />
          ))}
        </datalist>
      </div>

      {/* API Key */}
      <div className="flex items-center gap-2">
        <label className="text-sm whitespace-nowrap" style={{ color: 'var(--brand-text)' }}>{t('aiPanel.apiKeyLabel')}</label>
        <input
          type="password"
          value={apiKey}
          onChange={(e) => setApiKey(e.target.value)}
          placeholder="sk-..."
          className="flex-1 p-1.5 rounded bg-white text-black border-0 text-sm"
        />
      </div>

      {/* Base URL (for local providers) */}
      {currentProvider?.defaultBaseUrl && (
        <div className="flex items-center gap-2">
          <label className="text-sm whitespace-nowrap" style={{ color: 'var(--brand-text)' }}>{t('aiPanel.baseUrlLabel')}</label>
          <input
            type="text"
            value={baseUrl}
            onChange={(e) => setBaseUrl(e.target.value)}
            placeholder={currentProvider.defaultBaseUrl}
            className="flex-1 p-1.5 rounded bg-white text-black border-0 text-sm"
          />
        </div>
      )}
    </div>
  );
}
