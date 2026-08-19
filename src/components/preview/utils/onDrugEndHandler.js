import useResumeStore from "../../../store/useResumeStore";

// Split a "\n"-joined field into lines.
function splitLines(value) {
  return typeof value === "string" ? value.split("\n") : [];
}

// Move one element of a list (standard react-beautiful-dnd reorder).
function moveItem(list, sourceIndex, destinationIndex) {
  const next = [...list];
  const [removed] = next.splice(sourceIndex, 1);
  next.splice(destinationIndex, 0, removed);
  return next;
}

// Move a line stored in item[key] ("\n"-joined). Supports reordering within
// one item and moving lines across items. Returns a new items array.
function moveLine(items, key, fromItem, toItem, fromLine, toLine) {
  const next = items.map((item) => ({ ...item }));
  const fromLines = splitLines(next[fromItem][key]);
  const [line] = fromLines.splice(fromLine, 1);
  if (fromItem === toItem) {
    fromLines.splice(toLine, 0, line);
  } else {
    const toLines = splitLines(next[toItem][key]);
    toLines.splice(toLine, 0, line);
    next[toItem] = { ...next[toItem], [key]: toLines.join("\n") };
  }
  next[fromItem] = { ...next[fromItem], [key]: fromLines.join("\n") };
  return next;
}

// Item index encoded in nested droppable ids like "WORK_EXPERIENCE_RESPONSIBILITY-2".
function itemIndexOf(droppableId) {
  return parseInt(droppableId.split("-")[1], 10);
}

export const onDragEndHandler = (result) => {
  const { source, destination } = result;

  if (!destination) return;

  // Same position is a no-op
  if (
    destination.droppableId === source.droppableId &&
    destination.index === source.index
  )
    return;

  const { resumeData, setResumeData } = useResumeStore.getState();

  // Move whole work experience item
  if (source.droppableId === "work-experience") {
    setResumeData({
      ...resumeData,
      workExperience: moveItem(
        resumeData.workExperience,
        source.index,
        destination.index,
      ),
    });
    return;
  }

  // Work experience responsibility lines (within or across items)
  if (source.droppableId.startsWith("WORK_EXPERIENCE_RESPONSIBILITY-")) {
    setResumeData({
      ...resumeData,
      workExperience: moveLine(
        resumeData.workExperience,
        "responsibilities",
        itemIndexOf(source.droppableId),
        itemIndexOf(destination.droppableId),
        source.index,
        destination.index,
      ),
    });
    return;
  }

  // Work experience key achievement lines (within or across items)
  if (source.droppableId.startsWith("WORK_EXPERIENCE_KEY_ACHIEVEMENT-")) {
    setResumeData({
      ...resumeData,
      workExperience: moveLine(
        resumeData.workExperience,
        "keyAchievements",
        itemIndexOf(source.droppableId),
        itemIndexOf(destination.droppableId),
        source.index,
        destination.index,
      ),
    });
    return;
  }

  // Move whole skills group
  if (source.droppableId === "skills") {
    setResumeData({
      ...resumeData,
      skills: moveItem(resumeData.skills, source.index, destination.index),
    });
    return;
  }

  // Project key achievement lines (within or across projects)
  if (source.droppableId.startsWith("PROJECTS_KEY_ACHIEVEMENT-")) {
    setResumeData({
      ...resumeData,
      projects: moveLine(
        resumeData.projects,
        "keyAchievements",
        itemIndexOf(source.droppableId),
        itemIndexOf(destination.droppableId),
        source.index,
        destination.index,
      ),
    });
    return;
  }

  // Move whole project item
  if (source.droppableId === "projects") {
    setResumeData({
      ...resumeData,
      projects: moveItem(resumeData.projects, source.index, destination.index),
    });
    return;
  }
};
