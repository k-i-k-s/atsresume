"use client";

import React, { useRef, useEffect } from "react";
import DateRange from "../../../../utility/DateRange";
import Link from "next/link";
import HtmlContent from "../../ui/HtmlContent";
import dynamic from "next/dynamic";
import { useTranslations } from "next-intl";
import useResumeStore from "../../../../../store/useResumeStore";
import DragHandle from "../../DragHandle";
import AchievementItem from "../../../ui/AchievmentItem";

const Droppable = dynamic(
  () => import("@hello-pangea/dnd").then((mod) => mod.Droppable),
  { ssr: false, loading: () => <div /> },
);
const Draggable = dynamic(
  () => import("@hello-pangea/dnd").then((mod) => mod.Draggable),
  { ssr: false, loading: () => <div /> },
);

const Projects = () => {
  const t = useTranslations();
  const { projects } = useResumeStore((state) => state.resumeData);
  const handleDeepChange = useResumeStore((state) => state.handleDeepChange);
  const focusFormSection = useResumeStore((state) => state.focusFormSection);

  if (!projects || projects.length === 0) {
    return null;
  }

  // Handler for project field changes
  const handleProjectFieldChange = (index, fieldName, newValue) =>
    handleDeepChange("projects")(index, fieldName, newValue);

  // Handler for key achievements changes
  const handleKeyAchievementsChange = (index, newAchievements) =>
    handleDeepChange("projects")(
      index,
      "keyAchievements",
      newAchievements.join("\n"),
    );

  // Handler for adding a new achievement when pressing Enter on an item
  const handleAddNewAchievement = (projectIndex, insertIndex) => {
    const project = useResumeStore.getState().resumeData.projects[projectIndex];
    const currentAchievements =
      typeof project.keyAchievements === "string"
        ? project.keyAchievements.split("\n")
        : [];
    const newAchievements = [
      ...currentAchievements.slice(0, insertIndex + 1),
      "",
      ...currentAchievements.slice(insertIndex + 1),
    ];
    handleKeyAchievementsChange(projectIndex, newAchievements);
  };

  const handleRemoveAchievement = (projectIndex, removeIndex) => {
    const project = useResumeStore.getState().resumeData.projects[projectIndex];
    const currentAchievements =
      typeof project.keyAchievements === "string"
        ? project.keyAchievements.split("\n")
        : [];
    const newAchievements = [
      ...currentAchievements.slice(0, removeIndex),
      ...currentAchievements.slice(removeIndex + 1),
    ];
    handleKeyAchievementsChange(projectIndex, newAchievements);
  };

  return (
    <Droppable droppableId="projects" type="PROJECTS" isDropDisabled={false}>
      {(provided) => (
        <div {...provided.droppableProps} ref={provided.innerRef}>
          <h2
            className="section-title mb-1 border-b-2 border-gray-300 editable cursor-pointer transition-opacity hover:opacity-75"
            contentEditable
            suppressContentEditableWarning
            onClick={() => focusFormSection("form-section-projects")}
          >
            {t("preview.projects")}
          </h2>
          {projects?.map((item, index) => {
            const currentAchievements =
              typeof item.keyAchievements === "string"
                ? item.keyAchievements.split("\n")
                : [""];

            return (
              <Draggable
                key={`${item.name}-${index}`}
                draggableId={`PROJECTS-${index}`}
                index={index}
                isDragDisabled={false}
              >
                {(provided, snapshot) => (
                  <div
                    ref={provided.innerRef}
                    {...provided.draggableProps}
                    className={`dnd-item mb-1 cursor-pointer transition-opacity hover:opacity-75 ${
                      snapshot.isDragging &&
                      "outline-dashed outline-2 outline-gray-400 bg-white dnd-item-dragging"
                    }`}
                    onClick={() =>
                      focusFormSection([
                        `form-project-${index}`,
                        "form-section-projects",
                      ])
                    }
                  >
                    <DragHandle dragHandleProps={provided.dragHandleProps} />
                    <div className="flex flex-row justify-between space-y-1">
                      <p className="content i-bold">{item.name}</p>
                      {!item.hideDate && (
                        <DateRange
                          startYear={item.startYear}
                          endYear={item.endYear}
                          id={`projects-start-end-date`}
                        />
                      )}
                    </div>

                    {item.link && (
                      <Link
                        href={item.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="content"
                      >
                        {item.link}
                      </Link>
                    )}

                    <HtmlContent
                      value={item.description}
                      onChange={(newValue) =>
                        handleProjectFieldChange(index, "description", newValue)
                      }
                      className="content"
                      contentEditable={true}
                    />

                    <Droppable
                      droppableId={`PROJECTS_KEY_ACHIEVEMENT-${index}`}
                      type="PROJECTS_KEY_ACHIEVEMENT"
                      isDropDisabled={false}
                    >
                      {(provided) => (
                        <ul
                          className="list-disc ul-padding content"
                          {...provided.droppableProps}
                          ref={provided.innerRef}
                        >
                          {currentAchievements.map((achievement, subIndex) => (
                            <Draggable
                              key={`${item.name}-${index}-${subIndex}`}
                              draggableId={`PROJECTS_KEY_ACHIEVEMENT-${index}-${subIndex}`}
                              index={subIndex}
                              isDragDisabled={false}
                            >
                              {(provided, snapshot) => (
                                <li
                                  ref={provided.innerRef}
                                  {...provided.draggableProps}
                                  className={`dnd-item
                                          hover:outline-dashed hover:outline-2 hover:outline-gray-400
                                          ${
                                            snapshot.isDragging &&
                                            "outline-dashed outline-2 outline-gray-400 bg-white dnd-item-dragging"
                                          }`}
                                >
                                  <DragHandle
                                    dragHandleProps={provided.dragHandleProps}
                                  />
                                  <AchievementItem
                                    achievement={achievement}
                                    index={subIndex}
                                    onChange={(newValue) => {
                                      const newAchievements = [
                                        ...currentAchievements,
                                      ];
                                      newAchievements[subIndex] = newValue;
                                      handleKeyAchievementsChange(
                                        index,
                                        newAchievements,
                                      );
                                    }}
                                    onAddNew={(subIndex) =>
                                      handleAddNewAchievement(index, subIndex)
                                    }
                                    onRemove={(removeIndex) =>
                                      handleRemoveAchievement(
                                        index,
                                        removeIndex,
                                      )
                                    }
                                  />
                                </li>
                              )}
                            </Draggable>
                          ))}
                          {provided.placeholder}
                        </ul>
                      )}
                    </Droppable>
                  </div>
                )}
              </Draggable>
            );
          })}
          {provided.placeholder}
        </div>
      )}
    </Droppable>
  );
};

export default Projects;
