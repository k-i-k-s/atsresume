"use client";

import React from "react";
import useResumeStore from "../../../../../store/useResumeStore";
import Education from "../components/Education";
import { MdAddCircle } from "react-icons/md";
import { useTranslations } from "../../../../../i18n/I18nProvider";
import SectionAiButton from "../../../../ai/SectionAiButton";

const Educations = () => {
  const brandContrast = useResumeStore((s) => s.brandContrast);
  const t = useTranslations();
  const { education, ...resumeData } = useResumeStore((state) => state.resumeData);
  const setResumeData = useResumeStore((state) => state.setResumeData);

  return (
    <div className="flex-col-gap-2" id="form-section-education">
      <h2 className="input-title">{t("education.title")}<SectionAiButton section="education" /></h2>

      {education.map((education, index) => (
        <Education key={index} education={education} index={index} />
      ))}

      <button
        type="button"
        onClick={() => {
          setResumeData({
            ...resumeData,
            education: [
              ...education,
              { school: "", degree: "", startYear: "", endYear: "" },
            ],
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

export default Educations;
