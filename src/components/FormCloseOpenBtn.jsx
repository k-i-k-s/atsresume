"use client";

import React from "react";
import { BsArrowRightCircleFill, BsArrowLeftCircleFill } from "react-icons/bs";
import useResumeStore from "../store/useResumeStore";
import { useTranslations } from "../i18n/I18nProvider";

const FormCloseOpenBtn = ({ formClose, setFormClose }) => {
  const t = useTranslations();
  const { brandContrast } = useResumeStore();

  return (
    <button
      aria-label={t("common.formOpenClose")}
      className="exclude-print fixed bottom-5 left-10 font-bold rounded-full bg-white shadow-lg border-4 border-double"
      style={{ borderColor: "var(--input-title-color)", backgroundColor: "var(--brand)" }}

      onClick={() => setFormClose(!formClose)}
    >
      <span>
        {formClose ? (
          <BsArrowRightCircleFill
            className="w-10 h-10"
            color={brandContrast}
            title={t("common.formOpen")}
          />
        ) : (
          <BsArrowLeftCircleFill
            className="w-10 h-10"
            color={brandContrast}
            title={t("common.formClose")}
          />
        )}
      </span>
    </button>
  );
};

export default FormCloseOpenBtn;
