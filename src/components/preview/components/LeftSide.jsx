"use client";

import React, { useState, useEffect } from 'react';
import Skills from "../components/Skills";
import DateRange from "../../utility/DateRange";
import HtmlContent from "../components/ui/HtmlContent";
import dynamic from "next/dynamic";
import { useTranslations } from "next-intl";
import useResumeStore from "../../../store/useResumeStore";
import DragHandle from "./DragHandle";

const Droppable = dynamic(
  () => import("@hello-pangea/dnd").then((mod) => mod.Droppable),
  { ssr: false, loading: () => <div /> }
);
const Draggable = dynamic(
  () => import("@hello-pangea/dnd").then((mod) => mod.Draggable),
  { ssr: false, loading: () => <div /> }
);

const LeftSide = () => {
  const t = useTranslations();
  const { summary, education, skills, languages, certifications } =
    useResumeStore((state) => state.resumeData);
  const handleSummaryChange = useResumeStore((state) => state.handleSummaryChange);

  return (
    <div className="col-span-1 space-y-2">
      {summary.length > 0 && (
        <div className="mb-1">
          <h3 className="section-title mb-1 border-b-2 border-gray-300">
            {t("preview.summary")}
          </h3>

          <HtmlContent
            value={summary}
            onChange={handleSummaryChange}
            className="content break-words"
            contentEditable
          />
        </div>
      )}

      {education.length > 0 && (
        <div className="mb-1">
          <h2 className="section-title mb-1 border-b-2 border-gray-300">
            {t("preview.education")}
          </h2>

          {education.map((item, index) => (
            <div key={index} className="mb-1">
              <p className="content i-bold">{item.degree}</p>
              <p className="content">{item.school}</p>

              <DateRange
                startYear={item.startYear}
                endYear={item.endYear}
                id={`education-start-end-date`}
              />
            </div>
          ))}
        </div>
      )}

      <Droppable droppableId="skills" type="SKILLS" isDropDisabled={false}>
        {(provided) => (
          <div {...provided.droppableProps} ref={provided.innerRef}>
            {skills.map((skill, index) => (
              <Draggable
                key={`SKILLS-${index}`}
                draggableId={`SKILLS-${index}`}
                index={index}
              >
                {(provided, snapshot) => (
                  <div
                    ref={provided.innerRef}
                    {...provided.draggableProps}
                    className={`dnd-item mb-1 ${
                      snapshot.isDragging &&
                      "outline-dashed outline-2 outline-gray-400 bg-white dnd-item-dragging"
                    }`}
                  >
                    <DragHandle dragHandleProps={provided.dragHandleProps} />
                    <Skills title={skill.title} skills={skill.skills} />
                  </div>
                )}
              </Draggable>
            ))}

            {provided.placeholder}
          </div>
        )}
      </Droppable>

      <div>
        <h3 className="section-title mb-1 border-b-2 border-gray-300">
          {t("preview.languages")}
        </h3>

        <p className="sub-content">{languages.join(", ")}</p>
      </div>

      {certifications.length > 0 && (
        <div>
          <h3 className="section-title mb-1 border-b-2 border-gray-300">
            {t("preview.certifications")}
          </h3>

          <ul className="sub-content list-disc ul-padding">
            {certifications.map((certification, index) => (
              <li key={index}>{certification}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

export default LeftSide;
