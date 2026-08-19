import React from 'react';
import useResumeStore from '../../../../../store/useResumeStore';
import SkillsGroup from "../components/SkillsGroup";

const Skills = () => {
  const resumeData = useResumeStore((state) => state.resumeData);

  return (
    <div id="form-section-skills">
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