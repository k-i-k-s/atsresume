import { useRef, useEffect } from "react";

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

  // A row holding only whitespace or a browser-inserted <br> is empty.
  const isEmpty = () =>
    !itemRef.current || itemRef.current.textContent.trim() === "";

  const save = () => {
    if (itemRef.current && onChange) {
      onChange(
        isEmpty() ? "" : itemRef.current.innerHTML.replace(/<br>/g, ""),
      );
    }
  };

  // Move the caret to the row inserted right after this one.
  const focusNextEditable = () => {
    requestAnimationFrame(() => {
      const editables = Array.from(
        document.querySelectorAll('[contenteditable="true"]'),
      );
      const currentPos = editables.indexOf(itemRef.current);
      const next = currentPos >= 0 ? editables[currentPos + 1] : null;
      if (!next) return;
      next.focus();
      const range = document.createRange();
      range.selectNodeContents(next);
      range.collapse(false);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
    });
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      if (onAddNew) {
        save();
        onAddNew(index);
        focusNextEditable();
      }
    } else if (e.key === "Backspace" && isEmpty()) {
      e.preventDefault();
      save();
      if (onRemove) onRemove(index);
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

export default AchievementItem;
