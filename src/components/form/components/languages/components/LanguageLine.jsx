"use client";

import React from "react";
import { BsTrash3 } from "react-icons/bs";
import { useTranslations } from "../../../../../i18n/I18nProvider";
import useResumeStore from "../../../../../store/useResumeStore";

const LanguageLine = ({ lang, index }) => {
  const t = useTranslations();
  const { languages, ...resumeData } = useResumeStore(
    (state) => state.resumeData,
  );
  const brandContrast = useResumeStore((s) => s.brandContrast);
  const setResumeData = useResumeStore((state) => state.setResumeData);

  return (
    <div className="flex gap-5 items-center">
      <input
        type="text"
        placeholder={t("languages.language")}
        name="language"
        className="w-full mb-0 other-input"
        value={lang}
        onChange={(e) => {
          languages[index] = e.target.value;
          setResumeData({ ...resumeData, languages });
        }}
      />

      <button
        type="button"
        onClick={() => {
          setResumeData({
            ...resumeData,
            languages: languages.filter((_, idx) => idx !== index),
          });
        }}
        aria-label={t("common.remove")}
        className="p-2 bg-[var(--brand)] rounded text-xl"
        style={{ color: brandContrast }}
      >
        <BsTrash3 />
      </button>
    </div>
  );
};

export default LanguageLine;
