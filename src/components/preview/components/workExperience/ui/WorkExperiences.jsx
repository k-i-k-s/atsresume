"use client";

import React from 'react';
import dynamic from "next/dynamic";
import WorkExperience from "../components/WorkExperience";
import { useTranslations } from 'next-intl';
import useResumeStore from '../../../../../store/useResumeStore';

const Droppable = dynamic(
  () => import("@hello-pangea/dnd").then((mod) => mod.Droppable),
  {ssr: false}
);

const WorkExperiences = () => {
  const t = useTranslations();
  const { workExperience } = useResumeStore(
    (state) => state.resumeData,
  );
  const focusFormSection = useResumeStore((state) => state.focusFormSection);

  return (
    <Droppable droppableId="work-experience" type="WORK_EXPERIENCE" isDropDisabled={false}>
      {(provided) => (
        <div {...provided.droppableProps} ref={provided.innerRef}>
          <h3
            className="section-title mb-1 border-b-2 border-gray-300 editable cursor-pointer transition-opacity hover:opacity-75"
            contentEditable
            suppressContentEditableWarning
            onClick={() => focusFormSection("form-section-work-experience")}
          >
            {t("preview.workExperience")}
          </h3>

          {workExperience.map((item, index) => (
            <React.Fragment key={index}>
              {index > 0 && (
                <div className="border-b-2 border-gray-300 my-4" />
              )}
              <WorkExperience
                item={item}
                index={index}
              />
            </React.Fragment>
          ))}
          {provided.placeholder}
        </div>
      )}
    </Droppable>
  );
};

export default WorkExperiences;
