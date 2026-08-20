'use client';

import React from 'react';
import { useTranslations } from '../../i18n/I18nProvider';
import { useAiContext } from './AiContext';

export default function SectionAiButton({ section }) {
  const t = useTranslations();
  const { scrollToAiPanel, onSelectTarget } = useAiContext();
  
  return (
    <button
      type="button"
      onClick={() => {
        onSelectTarget(section);
        scrollToAiPanel();
      }}
      className="ml-2 text-xl transition cursor-pointer opacity-60 hover:opacity-100"
      style={{ color: 'var(--brand-text)' }}
      title={t('aiPanel.generateWithAi')}
      aria-label={`${t('aiPanel.generateWithAi')}: ${section}`}
    >
      ✨
    </button>
  );
}
