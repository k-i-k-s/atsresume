'use client';

import React, { useState, useCallback } from 'react';
import { useTranslations } from '../../i18n/I18nProvider';
import { extractText } from '../../lib/ai/extractText';

const ACCEPTED_TYPES = [
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'text/plain',
  'text/markdown',
  'application/json',
];

export default function FileDropzone({ onFilesProcessed }) {
  const t = useTranslations();
  const [files, setFiles] = useState([]);
  const [totalChars, setTotalChars] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const processFile = useCallback(async (file) => {
    try {
      const result = await extractText(file);
      const newEntry = { name: file.name, text: result.text, truncated: result.truncated };
      
      setFiles((prev) => [...prev, newEntry]);
      setTotalChars((prev) => prev + result.text.length);
      onFilesProcessed((prev) => [...prev, result.text]);
    } catch (err) {
      alert(`Error processing ${file.name}: ${err.message}`);
    }
  }, [onFilesProcessed]);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    setIsDragging(false);
    const droppedFiles = Array.from(e.dataTransfer.files);
    droppedFiles.forEach(processFile);
  }, [processFile]);

  const handleFileSelect = useCallback((e) => {
    const selectedFiles = Array.from(e.target.files);
    selectedFiles.forEach(processFile);
    e.target.value = ''; // Reset input
  }, [processFile]);

  const removeFile = useCallback((index) => {
    setFiles((prev) => {
      const removed = prev[index];
      setTotalChars((c) => c - removed.text.length);
      onFilesProcessed((prevTexts) => prevTexts.filter((_, i) => i !== index));
      return prev.filter((_, i) => i !== index);
    });
  }, [onFilesProcessed]);

  return (
    <div className="mb-3">
      <label className="block text-sm mb-1" style={{ color: 'var(--brand-text)' }}>{t('aiPanel.fileDropzoneLabel')}</label>
      
      <div
        onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        className={`rounded-lg border-2 p-4 text-center transition ${isDragging ? 'border-solid' : 'border-dashed'}`}
        style={{ borderColor: 'var(--brand-text)', backgroundColor: isDragging ? 'color-mix(in srgb, var(--brand-text) 15%, transparent)' : 'transparent' }}
      >
        <p className="text-sm" style={{ color: 'var(--brand-text)' }}>
          {t('aiPanel.fileDropzoneText')}
        </p>
        <input
          type="file"
          accept={ACCEPTED_TYPES.join(',')}
          onChange={handleFileSelect}
          className="hidden"
          id="file-input"
          multiple
        />
        <label
          htmlFor="file-input"
          className="inline-block mt-2 px-3 py-1 rounded text-sm cursor-pointer border transition hover:opacity-75"
          style={{ color: 'var(--brand-text)', borderColor: 'var(--brand-text)' }}
        >
          {t('aiPanel.browseFiles')}
        </label>
      </div>

      {/* File list */}
      {files.length > 0 && (
        <div className="mt-2 space-y-1">
          {files.map((file, i) => (
            <div key={i} className="flex justify-between items-center text-sm px-2 py-1 rounded" style={{ color: 'var(--brand-text)', backgroundColor: 'color-mix(in srgb, var(--brand-text) 10%, transparent)' }}>
              <span className="truncate flex-1">{file.name}</span>
              <span className="ml-2 text-xs">{(file.text.length / 1024).toFixed(1)}KB</span>
              {file.truncated && <span className="ml-1 text-xs" title={t('aiPanel.truncationWarning')}>⚠️</span>}
              <button type="button" onClick={() => removeFile(i)} className="ml-2 hover:opacity-60">×</button>
            </div>
          ))}
        </div>
      )}

      {/* Char count */}
      <div className="flex justify-between mt-1 text-xs" style={{ color: 'var(--brand-text)' }}>
        <span>{t('aiPanel.charCount')}: {totalChars.toLocaleString()}</span>
        {totalChars > 24000 && <span>{t('aiPanel.truncationWarning')}</span>}
      </div>
    </div>
  );
}
