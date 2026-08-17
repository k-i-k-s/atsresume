"use client";

import { MdAddCircle, MdRemoveCircle } from "react-icons/md";
import { useTranslations } from "../../../i18n/I18nProvider";
import useResumeStore from "../../../store/useResumeStore";

const FormButton = ({ size, remove, add }) => {
  const brandColor = useResumeStore((state) => state.brandColor);
  const { t } = useTranslations();

  return (
    <div className="flex-wrap-gap-2 mb-2">
      <button type="button" onClick={add}
        aria-label={t("common.add")}
        className="p-2 rounded text-xl"
        style={{ backgroundColor: brandColor, color: 'var(--brand-text)' }}>
        <MdAddCircle />
      </button>
      {
        size > 0 &&
        <button type="button" onClick={remove}
          aria-label={t("common.remove")}
          className="p-2 rounded text-xl"
          style={{ backgroundColor: brandColor, color: 'var(--brand-text)' }}>
          <MdRemoveCircle />
        </button>
      }
    </div>
  );
};

export default FormButton;
