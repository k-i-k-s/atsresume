"use client";

import React from "react";
import useResumeStore from "../../../../../store/useResumeStore";
import TestAndCertificateLine from "../components/TestAndCertificateLine";
import { MdAddCircle } from "react-icons/md";
import { useTranslations } from "../../../../../i18n/I18nProvider";
import SectionAiButton from "../../../../ai/SectionAiButton";

const TestsAndCertifications = () => {
  const t = useTranslations();
  const { certifications, ...resumeData } = useResumeStore((state) => state.resumeData);
  const setResumeData = useResumeStore((state) => state.setResumeData);
const brandContrast = useResumeStore((s) => s.brandContrast);
  return (
    <div className="flex-col-gap-2" id="form-section-certifications">
      <h3 className="input-title">{t("testsAndCertifications.title")}<SectionAiButton section="certifications" /></h3>

      {certifications.map((cert, index) => (
        <TestAndCertificateLine
          key={index}
          cert={cert}
          index={index}
        />
      ))}

      <button
        type="button"
        onClick={() => {
          setResumeData({
            ...resumeData,
            certifications: [...certifications, ""],
          });
        }}
        aria-label={t("common.add")}
        className="p-2 w-[37px] bg-[var(--brand)] rounded text-xl"
        style={{ color: brandContrast }}
      >
        <MdAddCircle />
      </button>
    </div>
  );
};

export default TestsAndCertifications;
