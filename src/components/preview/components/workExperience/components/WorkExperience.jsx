"use client";

import React, { useRef, useEffect, useState } from "react";
import DateRange from "../../../../utility/DateRange";
import HtmlContent from "../../ui/HtmlContent";
import dynamic from "next/dynamic";
import useResumeStore from "../../../../../store/useResumeStore";
import AchievementItem from "../../../ui/AchievmentItem";
import DragHandle from "../../DragHandle";
import { useTranslations } from "../../../../../i18n/I18nProvider";

const Droppable = dynamic(
  () => import("@hello-pangea/dnd").then((mod) => mod.Droppable),
  { ssr: false, loading: () => <div /> },
);
const Draggable = dynamic(
  () => import("@hello-pangea/dnd").then((mod) => mod.Draggable),
  { ssr: false, loading: () => <div /> },
);

// Individual achievement item with sync capability
const WorkExperience = ({ item, index }) => {
  const t = useTranslations();
  const handleDeepChange = useResumeStore((state) => state.handleDeepChange);
  const focusFormSection = useResumeStore((state) => state.focusFormSection);

  const handleSimpleChange = (prop, newValue) =>
    handleDeepChange("workExperience")(index, prop, newValue);

  const currentItem = () =>
    useResumeStore.getState().resumeData.workExperience[index];

  const handleKeyAchievementsChange = (newAchievements) =>
    // Join with newlines to preserve original format
    handleDeepChange("workExperience")(
      index,
      "keyAchievements",
      newAchievements.join("\n"),
    );

  const handleAddNewAchievement = (insertIndex) => {
    const current = currentItem();
    const currentAchievements =
      typeof current.keyAchievements === "string"
        ? current.keyAchievements.split("\n")
        : [];
    const newAchievements = [
      ...currentAchievements.slice(0, insertIndex + 1),
      "",
      ...currentAchievements.slice(insertIndex + 1),
    ];
    handleKeyAchievementsChange(newAchievements);
  };

  const handleRemoveAchievement = (removeIndex) => {
    const current = currentItem();
    const currentAchievements =
      typeof current.keyAchievements === "string"
        ? current.keyAchievements.split("\n")
        : [];
    const newAchievements = [
      ...currentAchievements.slice(0, removeIndex),
      ...currentAchievements.slice(removeIndex + 1),
    ];
    handleKeyAchievementsChange(newAchievements);
  };

  const handleResponsibilitiesChange = (newResponsibilities) =>
    handleDeepChange("workExperience")(
      index,
      "responsibilities",
      newResponsibilities.join("\n"),
    );

  const handleAddNewResponsibility = (insertIndex) => {
    const current = currentItem();
    const currentResponsibilities =
      typeof current.responsibilities === "string"
        ? current.responsibilities.split("\n")
        : [];
    const newResponsibilities = [
      ...currentResponsibilities.slice(0, insertIndex + 1),
      "",
      ...currentResponsibilities.slice(insertIndex + 1),
    ];
    handleResponsibilitiesChange(newResponsibilities);
  };

  const handleRemoveResponsibility = (removeIndex) => {
    const current = currentItem();
    const currentResponsibilities =
      typeof current.responsibilities === "string"
        ? current.responsibilities.split("\n")
        : [];
    const newResponsibilities = [
      ...currentResponsibilities.slice(0, removeIndex),
      ...currentResponsibilities.slice(removeIndex + 1),
    ];
    handleResponsibilitiesChange(newResponsibilities);
  };

  return (
    <Draggable
      key={`${item.company}-${index}`}
      draggableId={`WORK_EXPERIENCE-${index}`}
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
          onClick={() => focusFormSection([`form-work-experience-${index}`, "form-section-work-experience"])}
        >
          <DragHandle dragHandleProps={provided.dragHandleProps} />
          <div className="flex flex-row justify-between space-y-1">
            <p
              className="content i-bold"
              onBlur={(e) => handleSimpleChange("company", e.target.innerText)}
              contentEditable
              suppressContentEditableWarning
            >
              {item.company}
            </p>

          {!item.hideDate && (
            <DateRange
              startYear={item.startYear}
              endYear={item.endYear}
              id={`work-experience-start-end-date`}
            />
          )}
          </div>

          <p
            className="content"
            onBlur={(e) => handleSimpleChange("position", e.target.innerText)}
            contentEditable
            suppressContentEditableWarning
          >
            {item.position}
          </p>
        <div className="border-b border-gray-300 my-2" />

          <HtmlContent
            value={item.description}
            onChange={(v) => handleSimpleChange("description", v)}
            className="content hyphens-auto"
            contentEditable
            suppressContentEditableWarning
          />

          <div>
            <p className="font-bold text-sm mb-1">
              {t("workExperience.responsibilities")}
            </p>
            <Droppable
              droppableId={`WORK_EXPERIENCE_RESPONSIBILITY-${index}`}
              type="WORK_EXPERIENCE_RESPONSIBILITY"
              isDropDisabled={false}
            >
              {(provided) => {
                const currentResponsibilities =
                  typeof item.responsibilities === "string"
                    ? item.responsibilities.split("\n")
                    : [""];

                return (
                  <ul
                    className="list-disc ul-padding content"
                    {...provided.droppableProps}
                    ref={provided.innerRef}
                  >
                    {currentResponsibilities.map((responsibility, subIndex) => (
                      <Draggable
                        key={`${item.company}-${index}-${subIndex}`}
                        draggableId={`WORK_EXPERIENCE_RESPONSIBILITY-${index}-${subIndex}`}
                        index={subIndex}
                        isDragDisabled={false}
                      >
                        {(provided, snapshot) => (
                          <li
                            ref={provided.innerRef}
                            {...provided.draggableProps}
                            className={`dnd-item
                                hover:outline-dashed hover:outline-2 hover:outline-gray-400
                                ${snapshot.isDragging && "outline-dashed outline-2 outline-gray-400 bg-white dnd-item-dragging"}`}
                          >
                            <DragHandle dragHandleProps={provided.dragHandleProps} />
                            <AchievementItem
                              achievement={responsibility}
                              index={subIndex}
                              onChange={(newValue) => {
                                const newResponsibilities = [
                                  ...currentResponsibilities,
                                ];
                                newResponsibilities[subIndex] = newValue;
                                handleResponsibilitiesChange(
                                  newResponsibilities,
                                );
                              }}
                              onAddNew={handleAddNewResponsibility}
                              onRemove={handleRemoveResponsibility}
                            />
                          </li>
                        )}
                      </Draggable>
                    ))}
                    {provided.placeholder}
                  </ul>
                );
              }}
            </Droppable>
          </div>

          <div>
            <p className="font-bold text-sm mb-1">
              {t("workExperience.keyAchievements")}
            </p>
            <Droppable
              droppableId={`WORK_EXPERIENCE_KEY_ACHIEVEMENT-${index}`}
              type="WORK_EXPERIENCE_KEY_ACHIEVEMENT"
              isDropDisabled={false}
            >
              {(provided) => {
                // Collect current achievements for sync
                const currentAchievements =
                  typeof item.keyAchievements === "string"
                    ? item.keyAchievements.split("\n")
                    : [""];

                return (
                  <ul
                    className="list-disc ul-padding content"
                    {...provided.droppableProps}
                    ref={provided.innerRef}
                  >
                    {currentAchievements.map((achievement, subIndex) => (
                      <Draggable
                        key={`${item.company}-${index}-${subIndex}`}
                        draggableId={`WORK_EXPERIENCE_KEY_ACHIEVEMENT-${index}-${subIndex}`}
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
                            <DragHandle dragHandleProps={provided.dragHandleProps} />
                            <AchievementItem
                              achievement={achievement}
                              index={subIndex}
                              onChange={(newValue) => {
                                // Create new array with updated value
                                const newAchievements = [
                                  ...currentAchievements,
                                ];
                                newAchievements[subIndex] = newValue;
                                handleKeyAchievementsChange(newAchievements);
                              }}
                              onAddNew={handleAddNewAchievement}
                              onRemove={handleRemoveAchievement}
                            />
                          </li>
                        )}
                      </Draggable>
                    ))}
                    {provided.placeholder}
                  </ul>
                );
              }}
            </Droppable>
          </div>
        <div>
          <p className="font-bold text-sm mb-1">
            {t("workExperience.technicalContext")}
          </p>
          <div
            className="content hyphens-auto"
            contentEditable
            suppressContentEditableWarning
            onBlur={(e) => handleSimpleChange("skills", e.target.innerText)}
          >
            {item.skills}
          </div>
        </div>
        </div>
      )}
    </Draggable>
  );
};

export default WorkExperience;
