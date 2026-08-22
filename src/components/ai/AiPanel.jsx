'use client';

import React, { useState, useRef, forwardRef } from 'react';
import { useLocale } from 'next-intl';
import { useTranslations } from '../../i18n/I18nProvider';
import ModelSelector from './ModelSelector';
import FileDropzone from './FileDropzone';
import ReviewModal from './ReviewModal';
import useAiStore from '../../store/useAiStore';

const TARGETS = [
  'full',
  'summary',
  'education',
  'workExperience',
  'projects',
  'skills',
  'languages',
  'certifications',
];

const AiPanel = forwardRef(function AiPanel({ resumeData, onApply }, ref) {
  const panelWrapperRef = useRef(null);
  const abortControllerRef = useRef(null);
  const locale = useLocale();
  const t = useTranslations();
  const [target, setTarget] = useState('full');

  React.useImperativeHandle(ref, () => ({
    scrollTo: () => {
      setCollapsed(false);
      panelWrapperRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    },
    setTarget: (newTarget) => setTarget(newTarget),
  }));
  const [prompt, setPrompt] = useState('');
  const [fileTexts, setFileTexts] = useState([]);
  const [preview, setPreview] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [collapsed, setCollapsed] = useState(true);

  // Abort an in-flight generation if the panel unmounts mid-request.
  React.useEffect(
    () => () => abortControllerRef.current?.abort(),
    []
  );

  const { error, setError, setLoading } = useAiStore();

  const handleGenerate = async () => {
    if (!prompt.trim() || isGenerating) return;

    try {
      useAiStore.getState().validate();
    } catch (err) {
      setError(err.message);
      return;
    }

    const controller = new AbortController();
    abortControllerRef.current = controller;
    setIsGenerating(true);
    setError(null);
    setLoading(true);

    try {
      // The model call now runs server-side in /api/ai so the browser only
      // talks to its own origin — this is what removes the cross-origin/CORS
      // block on remote (OpenAI-compatible / Ollama) endpoints.
      const settings = useAiStore.getState();
      const res = await fetch('/api/ai', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          providerId: settings.providerId,
          modelId: settings.modelId,
          apiKey: settings.apiKey,
          baseUrl: settings.baseUrl,
          target,
          prompt,
          fileTexts,
          locale,
          currentResume: resumeData,
        }),
        signal: controller.signal,
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || `Request failed (${res.status})`);
      setPreview(data.result);
    } catch (err) {
      if (controller.signal.aborted || err?.name === 'AbortError') return;
      setError(err.message || String(err));
    } finally {
      setIsGenerating(false);
      setLoading(false);
      abortControllerRef.current = null;
    }
  };

  const handleCancel = () => {
    abortControllerRef.current?.abort();
  };

  const handleApply = () => {
    if (!preview) return;
    onApply(preview);
    setPreview(null);
    setPrompt('');
    setFileTexts([]);
  };

  const handleDiscard = () => {
    setPreview(null);
  };

  return (
    <div ref={panelWrapperRef} id="ai-panel" className="my-6 rounded-lg border p-3" style={{ borderColor: 'var(--brand-text)' }}>
      {/* Collapsible header */}
      <button
        type="button"
        onClick={() => setCollapsed((c) => !c)}
        aria-expanded={!collapsed}
        aria-controls="ai-panel-body"
        className="w-full flex items-center justify-between gap-2 text-left cursor-pointer"
      >
        <span className="input-title">{t('aiPanel.title')}</span>
        <span className="text-lg leading-none" style={{ color: 'var(--brand-text)' }} aria-hidden="true">
          {collapsed ? '▸' : '▾'}
        </span>
      </button>

      {!collapsed && (
        <div id="ai-panel-body" className="mt-3">
          {/* Target selector */}
          <div className="mb-3">
            <label className="block text-sm mb-1" style={{ color: 'var(--brand-text)' }}>{t('aiPanel.targetLabel')}</label>
            <select
              value={target}
              onChange={(e) => setTarget(e.target.value)}
              className="w-full p-2 rounded bg-white text-black border-0"
            >
              {TARGETS.map((value) => (
                <option key={value} value={value}>{t(`aiPanel.targets.${value}`)}</option>
              ))}
            </select>
          </div>

          {/* Prompt */}
          <div className="mb-3">
            <label className="block text-sm mb-1" style={{ color: 'var(--brand-text)' }}>{t('aiPanel.promptLabel')}</label>
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder={t('aiPanel.promptPlaceholder')}
              rows={3}
              className="w-full p-2 rounded bg-white text-black resize-none border-0"
            />
          </div>

          {/* File dropzone */}
          <FileDropzone onFilesProcessed={setFileTexts} />

          {/* Model selector */}
          <ModelSelector />

          {/* Generate / Cancel buttons */}
          <div className="flex gap-2 mt-3">
            <button
              type="button"
              onClick={handleGenerate}
              disabled={!prompt.trim() || isGenerating}
              className="flex-1 px-4 py-2 rounded font-medium transition hover:opacity-85 disabled:opacity-50"
              style={{ backgroundColor: 'var(--brand-text)', color: 'var(--brand)' }}
            >
              {isGenerating ? t('aiPanel.generatingLabel') : t('aiPanel.generateButton')}
            </button>
            {isGenerating && (
              <button
                type="button"
                onClick={handleCancel}
                className="px-4 py-2 rounded font-medium transition hover:opacity-80 border"
                style={{ color: 'var(--brand-text)', borderColor: 'var(--brand-text)' }}
              >
                {t('aiPanel.cancelButton')}
              </button>
            )}
          </div>

          {/* Error display */}
          {error && (
            <div className="mt-2 p-2 bg-red-600 text-white rounded text-sm">
              {t('aiPanel.errorPrefix')}: {error}
            </div>
          )}
        </div>
      )}

      {/* Review modal */}
      {preview && (
        <ReviewModal
          preview={preview}
          onApply={handleApply}
          onDiscard={handleDiscard}
        />
      )}
    </div>
  );
});

export default AiPanel;
