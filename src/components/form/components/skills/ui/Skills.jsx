import React from 'react';
import useResumeStore from '../../../../../store/useResumeStore';
import SkillsGroup from "../components/SkillsGroup";

const Skills = () => {
  const resumeData = useResumeStore((state) => state.resumeData);

  return (
    <div>
      {
        resumeData.skills.map((skill, index) => (
          <SkillsGroup
            title={skill.title}
            key={index}
          />
        ))
      }
    </div>
  );
};

export default Skills;