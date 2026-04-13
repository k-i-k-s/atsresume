import React, { useRef, useEffect } from "react";
import DateRange from "../../../../utility/DateRange";
import HtmlContent from "../../ui/HtmlContent";
import dynamic from "next/dynamic";

const Droppable = dynamic(
  () => import("react-beautiful-dnd").then((mod) => mod.Droppable),
  { ssr: false },
);
const Draggable = dynamic(
  () => import("react-beautiful-dnd").then((mod) => mod.Draggable),
  { ssr: false },
);

// Individual achievement item with sync capability
const AchievementItem = ({
  achievement,
  index,
  onChange,
  onAddNew,
  onRemove,
}) => {
  const itemRef = useRef(null);

  useEffect(() => {
    if (itemRef.current && itemRef.current.innerHTML !== achievement) {
      itemRef.current.innerHTML = achievement;
    }
  }, [achievement]);

  const save = () => {
    if (itemRef.current && onChange) {
      onChange(itemRef.current.innerHTML.replace("<br>", ""));
    }
  };

  const handleKeyDown = (e) => {
    console.log(e.key, itemRef.current);
    if (e.key === "Enter") {
      e.preventDefault();
      if (onAddNew) {
        save();
        onAddNew(index);
      }
    }

    if (e.key === "Backspace" && itemRef.current.innerHTML === "") {
      console.log("backspace");
      save();
      onRemove(index);
    }
  };

  return (
    <div
      ref={itemRef}
      contentEditable
      suppressContentEditableWarning
      onBlur={save}
      onKeyDown={handleKeyDown}
      dangerouslySetInnerHTML={{ __html: achievement }}
    />
  );
};

const WorkExperience = ({ item, index, onFieldChange }) => {
  const handleSimpleChange = (prop, newValue) =>
    onFieldChange?.(index, prop, newValue);

  const handleKeyAchievementsChange = (newAchievements) =>
    // Join with newlines to preserve original format
    onFieldChange?.(index, "keyAchievements", newAchievements.join("\n"));

  const handleAddNewAchievement = (insertIndex) => {
    const currentAchievements =
      typeof item.keyAchievements === "string"
        ? item.keyAchievements.split("\n")
        : [];
    const newAchievements = [
      ...currentAchievements.slice(0, insertIndex + 1),
      "",
      ...currentAchievements.slice(insertIndex + 1),
    ];
    handleKeyAchievementsChange(newAchievements);
  };

  const handleRemoveAchievement = (removeIndex) => {
    const currentAchievements =
      typeof item.keyAchievements === "string"
        ? item.keyAchievements.split("\n")
        : [];
    const newAchievements = [
      ...currentAchievements.slice(0, removeIndex),
      ...currentAchievements.slice(removeIndex + 1),
    ];
    handleKeyAchievementsChange(newAchievements);
  };

  return (
    <Draggable
      key={`${item.company}-${index}`}
      draggableId={`WORK_EXPERIENCE-${index}`}
      index={index}
    >
      {(provided, snapshot) => (
        <div
          ref={provided.innerRef}
          {...provided.draggableProps}
          {...provided.dragHandleProps}
          className={`mb-1 ${
            snapshot.isDragging &&
            "outline-dashed outline-2 outline-gray-400 bg-white"
          }`}
        >
          <div className="flex flex-row justify-between space-y-1">
            <p
              className="content i-bold"
              onBlur={(e) => handleSimpleChange("company", e.target.innerText)}
              contentEditable
            >
              {item.company}
            </p>

            <DateRange
              startYear={item.startYear}
              endYear={item.endYear}
              id={`work-experience-start-end-date`}
            />
          </div>

          <p
            className="content"
            onBlur={(e) => handleSimpleChange("position", e.target.innerText)}
            contentEditable
          >
            {item.position}
          </p>

          <HtmlContent
            value={item.description}
            onChange={(v) => handleSimpleChange("description", v)}
            className="content hyphens-auto"
            contentEditable
          />

          <Droppable
            droppableId={`WORK_EXPERIENCE_KEY_ACHIEVEMENT-${index}`}
            type="WORK_EXPERIENCE_KEY_ACHIEVEMENT"
          >
            {(provided) => {
              // Collect current achievements for sync
              const currentAchievements =
                typeof item.keyAchievements === "string"
                  ? item.keyAchievements.split("\n")
                  : [];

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
                    >
                      {(provided, snapshot) => (
                        <li
                          ref={provided.innerRef}
                          {...provided.draggableProps}
                          {...provided.dragHandleProps}
                          className={`
                                        hover:outline-dashed hover:outline-2 hover:outline-gray-400
                                        ${
                                          snapshot.isDragging &&
                                          "outline-dashed outline-2 outline-gray-400 bg-white"
                                        }`}
                        >
                          <AchievementItem
                            achievement={achievement}
                            index={subIndex}
                            onChange={(newValue) => {
                              // Create new array with updated value
                              const newAchievements = [...currentAchievements];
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
      )}
    </Draggable>
  );
};

export default WorkExperience;
