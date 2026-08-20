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

export default AchievementItem;
