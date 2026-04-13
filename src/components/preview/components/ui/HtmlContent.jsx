"use client";

import React, { useRef, useEffect } from "react";

/**
 * Renders HTML content with optional contentEditable for preview editing.
 * When contentEditable is enabled, changes sync back to resumeData via onChange.
 */
const HtmlContent = ({
  value,
  onChange,
  className = "",
  contentEditable = false,
  suppressContentEditableWarning = true,
}) => {
  const contentRef = useRef(null);

  // Sync content from prop to DOM when value changes (for imported data)
  useEffect(() => {
    if (contentRef.current && contentRef.current.innerHTML !== value) {
      contentRef.current.innerHTML = value || "";
    }
  }, [value]);

  const handleBlur = () => {
    if (contentRef.current && onChange) {
      onChange(contentRef.current.innerHTML);
    }
  };

  if (contentEditable) {
    return (
      <div
        ref={contentRef}
        contentEditable
        suppressContentEditableWarning={suppressContentEditableWarning}
        className={className}
        onBlur={handleBlur}
        dangerouslySetInnerHTML={{ __html: value || "" }}
      />
    );
  }

  return (
    <div
      ref={contentRef}
      className={className}
      dangerouslySetInnerHTML={{ __html: value || "" }}
    />
  );
};

export default HtmlContent;
