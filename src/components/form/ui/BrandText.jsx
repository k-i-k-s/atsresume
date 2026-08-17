"use client";

import useResumeStore from "../../../store/useResumeStore";

/**
 * Renders children with text color that contrasts against the brand background.
 * Use when placing text labels on brand-colored backgrounds in the left panel.
 * 
 * @example
 * <BrandText>Work Experience</BrandText>  // auto-inverts to black/white based on brand luminosity
 */
const BrandText = ({ children, className = "" }) => {
  const brandContrast = useResumeStore((state) => state.brandContrast);

  return (
    <span className={className} style={{ color: brandContrast }}>
      {children}
    </span>
  );
};

export default BrandText;