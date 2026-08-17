import React from "react";
import useResumeStore from "../../../store/useResumeStore";

const ThemeColor = () => {
  const brandColor = useResumeStore((state) => state.brandColor);
  const setBrandColor = useResumeStore((state) => state.setBrandColor);

  return (
    <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-black/20 backdrop-blur-sm">
      <label
        htmlFor="theme-color"
        className="flex items-center gap-1 justify-center text-xs font-medium uppercase tracking-wider opacity-80 cursor-pointer hover:opacity-100 transition-opacity"
        style={{ color: "var(--brand-text)" }}
      >
        <span className="mt-1">Theme</span>

        <input
          id="theme-color"
          type="color"
          value={brandColor}
          onChange={(e) => setBrandColor(e.target.value)}
          aria-label="Brand color"
          className="w-6 h-6 rounded-md border-0 cursor-pointer p-0 opacity-90 hover:opacity-100 transition-opacity"
        />
      </label>
    </div>
  );
};

export default ThemeColor;
