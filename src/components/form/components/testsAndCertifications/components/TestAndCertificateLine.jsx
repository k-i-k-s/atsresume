"use client";

import React from "react";
import { BsTrash3 } from "react-icons/bs";
import { useTranslations } from "../../../../../i18n/I18nProvider";
import useResumeStore from "../../../../../store/useResumeStore";

const TestAndCertificateLine = ({ cert, index }) => {
  const t = useTranslations();
  const { certifications, ...resumeData } = useResumeStore((state) => state.resumeData);
  const setResumeData = useResumeStore((state) => state.setResumeData);

  const brandContrast = useResumeStore((s) => s.brandContrast);
  return (
    <div className="flex gap-5 items-center">
      <input
        type="text"
        placeholder={t("testsAndCertifications.testOrCertificate")}
        name={"Certificate"}
        className="w-full mb-0 other-input"
        value={cert}
        onChange={(e) => {
          certifications[index] = e.target.value;
          setResumeData({ ...resumeData, certifications });
        }}
      />

      <button
        type="button"
        onClick={() => {
          const newCerts = certifications.filter(
            (_, idx) => idx !== index,
          );
          setResumeData({ ...resumeData, certifications: newCerts });
        }}
        aria-label={t("common.remove")}
        className="p-2 bg-[var(--brand)] rounded text-xl"
        style={{ color: brandContrast }}
      >
        <BsTrash3 />
      </button>
    </div>
  );
};

export default TestAndCertificateLine;
