"use client";

import React from "react";
import useResumeStore from "../../../../../store/useResumeStore";
import WorkExperience from "../components/WorkExperience";
import { MdAddCircle } from "react-icons/md";
import { useTranslations } from "../../../../../i18n/I18nProvider";
import SectionAiButton from "../../../../ai/SectionAiButton";

const WorkExperiences = () => {
  const { workExperience, ...resumeData } = useResumeStore((state) => state.resumeData);
  const setResumeData = useResumeStore((state) => state.setResumeData);
  const t = useTranslations();
  const brandContrast = useResumeStore((s) => s.brandContrast);
  return (
    <div className="flex-col-gap-2" id="form-section-work-experience">
      <h2 className="input-title">{t("workExperience.title")}<SectionAiButton section="workExperience" /></h2>

      {workExperience.map((workExperience, index) => (
        <WorkExperience
          key={index}
          workExperience={workExperience}
          index={index}
        />
      ))}

      <button
        type="button"
        onClick={() => {
          setResumeData({
            ...resumeData,
            workExperience: [
              ...workExperience,
              {
                company: "",
                position: "",
                description: "",
                keyAchievements: "",
                startYear: "",
                endYear: "",
              },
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

export default WorkExperiences;
