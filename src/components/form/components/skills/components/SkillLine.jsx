"use client";

import React from "react";
import useResumeStore from "../../../../../store/useResumeStore";
import { BsTrash3 } from "react-icons/bs";
import { useTranslations } from "../../../../../i18n/I18nProvider";

const SkillLine = ({ skill, title, index }) => {
  const resumeData = useResumeStore((state) => state.resumeData);
  const setResumeData = useResumeStore((state) => state.setResumeData);
  const t = useTranslations();

  return (
    <div className="flex gap-5 items-center">
      <input
        type="text"
        placeholder={title}
        name={title}
        className="w-full mb-0 other-input"
        value={skill}
        onChange={(e) => {
          const newSkills = [
            ...resumeData.skills.find((skillType) => skillType.title === title)
              .skills,
          ];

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
            const skillType = prevData.skills.find(
              (skillType) => skillType.title === title,
            );

            if (!skillType) return prevData;

            const newSkills = [...skillType.skills].filter(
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
        className="p-2 text-white bg-fuchsia-700 rounded text-xl"
      >
        <BsTrash3 />
      </button>
    </div>
  );
};

export default SkillLine;
