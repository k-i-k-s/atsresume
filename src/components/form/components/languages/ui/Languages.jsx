"use client";

import React from "react";
import useResumeStore from "../../../../../store/useResumeStore";
import LanguageLine from "../components/LanguageLine";
import { MdAddCircle } from "react-icons/md";
import { useTranslations } from "../../../../../i18n/I18nProvider";
import SectionAiButton from "../../../../ai/SectionAiButton";

const Languages = () => {
  const t = useTranslations();
  const { languages, ...resumeData } = useResumeStore((state) => state.resumeData);
  const setResumeData = useResumeStore((state) => state.setResumeData);
  const brandContrast = useResumeStore((s) => s.brandContrast);
  return (
    <div className="flex-col-gap-2" id="form-section-languages">
      <h3 className="input-title">{t("languages.title")}<SectionAiButton section="languages" /></h3>

      {languages.map((lang, index) => (
        <LanguageLine
          key={index}
          lang={lang}
          index={index}
        />
      ))}

      <button
        type="button"
        onClick={() => {
          setResumeData({
            ...resumeData,
            languages: [...languages, ""],
          });
        }}
        aria-label={t("common.add")}
        className="p-2 w-[37px] bg-[var(--brand)] rounded text-xl"
        style={{ color: brandContrast }}
      >
        <MdAddCircle />
      </button>
    </div>
  );
};

export default Languages;
