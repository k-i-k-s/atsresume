"use client";

import React from "react";
import useResumeStore from "../../../../../store/useResumeStore";
import { BsTrash3 } from "react-icons/bs";
import { useTranslations } from "../../../../../i18n/I18nProvider";

const SkillLine = ({ skill, title, index }) => {
  const resumeData = useResumeStore((state) => state.resumeData);
  const setResumeData = useResumeStore((state) => state.setResumeData);
  const t = useTranslations();
  const brandContrast = useResumeStore((s) => s.brandContrast);
  return (
    <div className="flex gap-5 items-center">
      <input
        type="text"
        placeholder={title}
        name={title}
        className="w-full mb-0 other-input"
        value={skill}
        onChange={(e) => {
          const currentSkillType = resumeData.skills.find((s) => s.title === title);
          const newSkills = [...(currentSkillType?.skills ?? [])];


          newSkills[index] = e.target.value;

          setResumeData((prevData) => ({
            ...prevData,
            skills: prevData.skills.map((skill) =>
              skill.title === title ? { ...skill, skills: newSkills } : skill,
            ),
          }));
        }}
      />
      <button
        type="button"
        onClick={() => {
          setResumeData((prevData) => {
            const st = prevData.skills.find((s) => s.title === title);

            if (!st) return prevData;

            const newSkills = [...st.skills].filter(

              (_, idx) => idx !== index,
            );

            const updatedSkills = prevData.skills.map((skill) =>
              skill.title === title ? { ...skill, skills: newSkills } : skill,
            );

            return {
              ...prevData,
              skills: updatedSkills,
            };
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

export default SkillLine;
