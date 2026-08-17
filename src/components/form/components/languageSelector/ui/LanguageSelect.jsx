"use client";

import { useTranslations } from "../../../../../i18n/I18nProvider";
import useResumeStore from "../../../../../store/useResumeStore";

const LanguageSelect = ({ value, onChange, children }) => {
  const t = useTranslations();
  const brandContrast = useResumeStore((s) => s.brandContrast);

  return (
    <div className="flex flex-wrap gap-4 justify-center">
      <div className="inline-flex flex-row items-center gap-2">
        <select
          value={value || "en"}
          onChange={onChange}
          className="p-2 bg-[var(--brand)] rounded text-xl cursor-pointer"
          style={{ color: brandContrast }}
          aria-label={t("languageSelector.aria-label")}
        >
          {children}
        </select>
      </div>
    </div>
  );
};

export default LanguageSelect;
