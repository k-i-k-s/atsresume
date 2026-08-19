"use client";

import React from "react";

const GripIcon = () => (
  <svg
    width="10"
    height="16"
    viewBox="0 0 10 16"
    fill="currentColor"
    aria-hidden="true"
    focusable="false"
  >
    <circle cx="3.5" cy="2.5" r="1.4" />
    <circle cx="7" cy="2.5" r="1.4" />
    <circle cx="3.5" cy="8" r="1.4" />
    <circle cx="7" cy="8" r="1.4" />
    <circle cx="3.5" cy="13.5" r="1.4" />
    <circle cx="7" cy="13.5" r="1.4" />
  </svg>
);

/**
 * Hover-only drag affordance for preview items.
 *
 * Spread `dragHandleProps` onto this strip (not the whole draggable element)
 * so both the grab cursor and drag initiation are limited to this surface.
 * The strip is invisible until its parent `.dnd-item` is hovered or dragged —
 * see `.drag-handle` / `.dnd-item` in src/styles/globals.css.
 */
const DragHandle = ({ dragHandleProps }) => (
  <span className="drag-handle" {...dragHandleProps}>
    <GripIcon />
  </span>
);

export default DragHandle;
