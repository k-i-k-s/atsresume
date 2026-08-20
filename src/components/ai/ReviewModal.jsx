'use client';

import React from 'react';
import { useTranslations } from '../../i18n/I18nProvider';

function fmtDate(value) {
  // 'YYYY-MM-DD' -> 'YYYY-MM' for compact display
  if (typeof value === 'string' && /^\d{4}-\d{2}/.test(value)) return value.slice(0, 7);
  return value || '';
}

function SectionItem({ item, section }) {
  if (typeof item === 'string') {
    return <div className="text-sm bg-white/5 p-2 rounded">{item}</div>;
  }

  switch (section) {
    case 'workExperience':
      return (
        <div className="text-sm bg-white/5 p-2 rounded space-y-1">
          <div>
            <strong>{item.position}</strong> at {item.company}
            {(item.startYear || item.endYear) && !item.hideDate && (
              <span className="text-gray-500"> ({fmtDate(item.startYear)} – {fmtDate(item.endYear)})</span>
            )}
          </div>
          {item.description && <div className="text-gray-600">{item.description}</div>}
          {item.keyAchievements && <div className="text-gray-600 whitespace-pre-line">{item.keyAchievements}</div>}
          {item.responsibilities && <div className="text-gray-600 whitespace-pre-line">{item.responsibilities}</div>}
        </div>
      );
    case 'projects':
      return (
        <div className="text-sm bg-white/5 p-2 rounded space-y-1">
          <div><strong>{item.name}</strong>{item.link && <span className="text-gray-500"> — {item.link}</span>}</div>
          {item.description && <div className="text-gray-600">{item.description}</div>}
          {Array.isArray(item.technologies) && item.technologies.length > 0 && (
            <div className="text-gray-500">{item.technologies.join(', ')}</div>
          )}
        </div>
      );
    case 'education':
      return (
        <div className="text-sm bg-white/5 p-2 rounded">
          <strong>{item.degree}</strong>, {item.school}
          <span className="text-gray-500"> ({fmtDate(item.startYear)} – {fmtDate(item.endYear)})</span>
        </div>
      );
    case 'skills':
      return (
        <div className="text-sm bg-white/5 p-2 rounded">
          <strong>{item.title}</strong>: {Array.isArray(item.skills) ? item.skills.join(', ') : item.skills}
        </div>
      );
    case 'socialMedia':
      return (
        <div className="text-sm bg-white/5 p-2 rounded">
          {item.socialMedia}: {item.link}
        </div>
      );
    default:
      return <div className="text-sm bg-white/5 p-2 rounded">{JSON.stringify(item)}</div>;
  }
}

export default function ReviewModal({ preview, onApply, onDiscard }) {
  const t = useTranslations();
  const isFullResume = !preview.section;

  const renderPreview = () => {
    if (isFullResume) {
      return (
        <div className="space-y-4 max-h-[60vh] overflow-y-auto">
          <div><strong>Name:</strong> {preview.name}</div>
          <div><strong>Position:</strong> {preview.position}</div>
          <div><strong>Email:</strong> {preview.email}</div>
          <div><strong>Summary:</strong> {preview.summary}</div>

          {preview.education?.length > 0 && (
            <div>
              <h4 className="font-bold mt-2">Education</h4>
              {preview.education.map((edu, i) => (
                <div key={i} className="ml-4 text-sm">• {edu.school} — {edu.degree}</div>
              ))}
            </div>
          )}

          {preview.workExperience?.length > 0 && (
            <div>
              <h4 className="font-bold mt-2">Work Experience</h4>
              {preview.workExperience.map((work, i) => (
                <div key={i} className="ml-4 text-sm">• {work.position} at {work.company}</div>
              ))}
            </div>
          )}

          {preview.skills?.length > 0 && (
            <div>
              <h4 className="font-bold mt-2">Skills</h4>
              {preview.skills.map((skill, i) => (
                <div key={i} className="ml-4 text-sm">• {skill.title}: {skill.skills.join(', ')}</div>
              ))}
            </div>
          )}

          {preview.projects?.length > 0 && (
            <div>
              <h4 className="font-bold mt-2">Projects</h4>
              {preview.projects.map((proj, i) => (
                <div key={i} className="ml-4 text-sm">• {proj.name}</div>
              ))}
            </div>
          )}

          {preview.languages?.length > 0 && (
            <div><strong>Languages:</strong> {preview.languages.join(', ')}</div>
          )}

          {preview.certifications?.length > 0 && (
            <div><strong>Certifications:</strong> {preview.certifications.join(', ')}</div>
          )}
        </div>
      );
    }

    // Section preview — render items readably instead of raw JSON
    const isList = Array.isArray(preview.data);
    return (
      <div className="space-y-2 max-h-[60vh] overflow-y-auto">
        <div><strong>Section:</strong> {preview.section}</div>
        <div><strong>Mode:</strong> {preview.mode}</div>

        {isList && preview.data.length === 0 && (
          <div className="text-sm text-gray-500">No items generated.</div>
        )}

        {isList && preview.data.map((item, i) => (
          <SectionItem key={i} item={item} section={preview.section} />
        ))}

        {!isList && <div className="text-sm bg-white/5 p-2 rounded whitespace-pre-line">{preview.data}</div>}
      </div>
    );
  };

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
      <div className="bg-white border border-white/20 rounded-lg w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="px-6 py-4 border-b border-white/10 flex justify-between items-center">
          <h3 className="font-semibold text-lg">
            {isFullResume ? t('aiPanel.reviewFullResume') : t('aiPanel.reviewSection')}
          </h3>
          <button type="button" onClick={onDiscard} className="text-gray-400 hover:text-gray-600 text-2xl">×</button>
        </div>

        {/* Preview */}
        <div className="px-6 py-4 overflow-y-auto flex-1">
          {renderPreview()}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-white/10 flex justify-end gap-3">
          <button
            type="button"
            onClick={onDiscard}
            className="px-4 py-2 bg-gray-600/10 hover:bg-white/20 rounded transition"
          >
            {t('aiPanel.discardButton')}
          </button>
          <button
            type="button"
            onClick={onApply}
            className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded font-medium transition"
          >
            {t('aiPanel.applyButton')}
          </button>
        </div>
      </div>
    </div>
  );
}
