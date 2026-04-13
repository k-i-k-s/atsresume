"use client";

import React from 'react';
import dynamic from "next/dynamic";
import WorkExperience from "../components/WorkExperience";
import { useTranslations } from 'next-intl';

const Droppable = dynamic(
  () => import("react-beautiful-dnd").then((mod) => mod.Droppable),
  {ssr: false}
);

const WorkExperiences = ({ resumeData, onWorkExperienceChange }) => {
  const t = useTranslations();

  // Create a handler that wraps onWorkExperienceChange with index
  const handleWorkExperienceFieldChange = (index, fieldName, newValue) =>
    onWorkExperienceChange?.(index, fieldName, newValue);

  return (
    <Droppable droppableId="work-experience" type="WORK_EXPERIENCE">
      {(provided) => (
        <div {...provided.droppableProps} ref={provided.innerRef}>
          <h2
            className="section-title mb-1 border-b-2 border-gray-300 editable"
            contentEditable
            suppressContentEditableWarning
          >
            {t("preview.workExperience")}
          </h2>
          {resumeData.workExperience.map((item, index) => (
            <WorkExperience
              key={index}
              item={item}
              index={index}
              onFieldChange={handleWorkExperienceFieldChange}
            />
          ))}
          {provided.placeholder}
        </div>
      )}
    </Droppable>
  );
};

export default WorkExperiences;
