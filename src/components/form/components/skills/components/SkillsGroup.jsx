"use client";

import React from "react";
import useResumeStore from "../../../../../store/useResumeStore";
import SkillLine from "./SkillLine";
import { MdAddCircle } from "react-icons/md";
import { useTranslations } from "../../../../../i18n/I18nProvider";

const SkillsGroup = ({ title }) => {
  const t = useTranslations();
  const { skills } = useResumeStore((state) => state.resumeData);
  const setResumeData = useResumeStore((state) => state.setResumeData);
  const skillType = skills.find((skillType) => skillType.title === title);

  if (!skillType || !skillType.skills) {
    return null;
  }

  return (
    <div className="flex-col-gap-2">
      <h3 className="input-title">{title}</h3>

      {skillType.skills.map((skill, index) => (
        <SkillLine key={index} skill={skill} title={title} index={index} />
      ))}

      <button
        type="button"
        onClick={() => {
          setResumeData((prevData) => {
            const skillType = prevData.skills.find(
              (skillType) => skillType.title === title,
            );
            const newSkills = [...skillType.skills, ""];
            const updatedSkills = prevData.skills.map((skill) =>
              skill.title === title ? { ...skill, skills: newSkills } : skill,
            );
            return {
              ...prevData,
              skills: updatedSkills,
            };
          });
        }}
        aria-label={t("common.add")}
        className="p-2 w-[37px] text-white bg-fuchsia-700 rounded text-xl"
      >
        <MdAddCircle />
      </button>
    </div>
  );
};

export default SkillsGroup;
