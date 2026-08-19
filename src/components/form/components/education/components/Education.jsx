"use client";

import React from "react";
import useResumeStore from "../../../../../store/useResumeStore";
import { BsTrash3 } from "react-icons/bs";
import { useTranslations } from "../../../../../i18n/I18nProvider";

const Education = ({ education, index }) => {
  const t = useTranslations();
  const brandContrast = useResumeStore((s) => s.brandContrast);
  const setResumeData = useResumeStore((state) => state.setResumeData);

  const handleEducation = (e, index) => {
    const newEducation = [...resumeData.education];
    newEducation[index][e.target.name] = e.target.value;
    setResumeData({ ...resumeData, education: newEducation });
  };

  return (
    <div className="flex w-fill gap-5 items-top" id={`form-education-${index}`}>
      <div className="flex-1">
        <input
          type="text"
          placeholder={t("education.school")}
          name="school"
          className="w-full other-input"
          value={education.school}
          onChange={(e) => handleEducation(resumeData, setResumeData, e, index)}
        />
        <input
          type="text"
          placeholder={t("education.degree")}
          name="degree"
          className="w-full other-input"
          value={education.degree}
          onChange={(e) => handleEducation(resumeData, setResumeData, e, index)}
        />
        <div className="flex-wrap-gap-2">
          <input
            type="date"
            placeholder={t("education.startYear")}
            name="startYear"
            className="flex-1 m-0 other-input"
            value={education.startYear}
            onChange={(e) =>
              handleEducation(resumeData, setResumeData, e, index)
            }
          />
          <input
            type="date"
            placeholder={t("education.endYear")}
            name="endYear"
            className="flex-1 m-0 other-input"
            value={education.endYear}
            onChange={(e) =>
              handleEducation(resumeData, setResumeData, e, index)
            }
          />
        </div>
      </div>

      <button
        type="button"
        onClick={() => {
          const newEducation = [...resumeData.education].filter(
            (_, idx) => idx !== index,
          );
          setResumeData({ ...resumeData, education: newEducation });
        }}
        aria-label={t("common.remove")}
        className="p-2 h-fit bg-[var(--brand)] rounded text-xl"
        style={{ color: brandContrast }}
      >
        <BsTrash3 />
      </button>
    </div>
  );
};

export default Education;
