"use client";

import React from "react";
import useResumeStore from "../../../store/useResumeStore";
import { useTranslations } from "../../../i18n/I18nProvider";
import SectionAiButton from "../../ai/SectionAiButton";

const Summary = () => {
  const resumeData = useResumeStore((state) => state.resumeData);
  const setResumeData = useResumeStore((state) => state.setResumeData);
  const handleChange = useResumeStore((state) => state.handleChange);
  const t = useTranslations();
  return (
    <div className="flex-col-gap-2" id="form-section-summary">
      <h2 className="input-title">{t("summary.title")}<SectionAiButton section="summary" /></h2>
      <div className="grid-4">
        <textarea
          placeholder={t("summary.placeholder")}
          name="summary"
          className="w-full other-input h-40"
          value={resumeData.summary}
          onChange={handleChange}
          maxLength="500"
        />
      </div>
    </div>
  );
};

export default Summary;