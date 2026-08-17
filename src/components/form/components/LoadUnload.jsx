"use client";

import { FaCloudUploadAlt, FaCloudDownloadAlt } from "react-icons/fa";
import React from "react";
import useResumeStore from "../../../store/useResumeStore";
import { useTranslations } from "../../../i18n/I18nProvider";

const LoadUnload = () => {
  const resumeData = useResumeStore((state) => state.resumeData);
  const setResumeData = useResumeStore((state) => state.setResumeData);
  const brandColor = useResumeStore((state) => state.brandColor);
  const t = useTranslations();

  // load backup resume data
  const handleLoad = (event) => {
    const file = event.target.files[0];
    const reader = new FileReader();
    reader.onload = (event) => {
      const resumeData = JSON.parse(event.target.result);
      setResumeData(resumeData);
    };
    reader.readAsText(file);
  };

  // download resume data
  const handleDownload = (data, filename, event) => {
    event.preventDefault();
    const jsonData = JSON.stringify(data, undefined, 2);
    const blob = new Blob([jsonData], { type: "application/json" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = filename;
    link.click();
  };

  return (
    <div className="flex flex-col flex-wrap w-full gap-4 mb-2 items-center justify-center">
      <label
        className="inline-flex flex-row items-center gap-2 cursor-pointer"
        style={{color: 'var(--brand-text)'}}
        aria-label={t("common.loadData")}>
        <h2 className="text-[1.2rem]">{t("loadUnload.loadData")}</h2>

        <div
          className="p-2 rounded"
          style={{ backgroundColor: brandColor, color: 'var(--brand-text)' }}>
          <FaCloudUploadAlt className="text-[1.2rem]" />

          <input
            aria-label={t("common.loadData")}
            type="file"
            className="hidden"
            onChange={handleLoad}
            accept=".json"
          />
        </div>
      </label>
      <label
        className="inline-flex flex-row items-center gap-2 cursor-pointer"
        style={{color: 'var(--brand-text)'}}
        aria-label={t("common.saveData")}>
        <h2 className="text-[1.2rem]">{t("loadUnload.saveData")}</h2>

        <button
          className="p-2 rounded"
          style={{ backgroundColor: brandColor, color: 'var(--brand-text)' }}
          onClick={(event) =>
            handleDownload(
              resumeData,
              resumeData.name + " by ATSResume.json",
              event
            )
          }>
          <FaCloudDownloadAlt className="text-[1.2rem]" />
        </button>
      </label>
    </div>
  );
};

export default LoadUnload;
