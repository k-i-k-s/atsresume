import React from 'react';
import useResumeStore from '../../../../../store/useResumeStore';
import SkillsGroup from "../components/SkillsGroup";
import SectionAiButton from "../../../../ai/SectionAiButton";
import { useTranslations } from '../../../../../i18n/I18nProvider';

const Skills = () => {
  const resumeData = useResumeStore((state) => state.resumeData);
  const t = useTranslations();

  return (
    <div className="flex-col-gap-2" id="form-section-skills">
      <h2 className="input-title">{t("skills.title")}<SectionAiButton section="skills" /></h2>
      {
        resumeData.skills.map((skill, index) => (
          <SkillsGroup
            title={skill.title}
            index={index}
            key={index}
          />
        ))
      }
    </div>
  );
};

export default Skills;