"use client";

import React from "react";
import useResumeStore from "../../../../../store/useResumeStore";
import { BsTrash3 } from "react-icons/bs";
import { useTranslations } from "../../../../../i18n/I18nProvider";

const SocialMediaComponent = ({ socialMedia, index }) => {
  const t = useTranslations();
  const resumeData = useResumeStore((state) => state.resumeData);
  const setResumeData = useResumeStore((state) => state.setResumeData);
  const brandContrast = useResumeStore((s) => s.brandContrast);
  const handleSocialMedia = (e, index) => {
    const newSocialMedia = [...resumeData.socialMedia];
    newSocialMedia[index][e.target.name] = e.target.value.replace(
      "https://",
      "",
    );
    setResumeData({ ...resumeData, socialMedia: newSocialMedia });
  };

  return (
    <div className="flex w-fill gap-5 items-top">
      <div className="flex-wrap-gap-2">
        <input
          type="text"
          placeholder={t("socialMedia.platform")}
          name="socialMedia"
          className="w-full mb-0 other-input"
          value={socialMedia.socialMedia}
          onChange={(e) =>
            handleSocialMedia(e, index)
          }
        />

        <input
          type="text"
          placeholder={t("socialMedia.link")}
          name="link"
          className="w-full mb-0 other-input"
          value={socialMedia.link}
          onChange={(e) =>
            handleSocialMedia(e, index)
          }
        />
      </div>

      <button
        type="button"
        onClick={() => {
          const newSocialMedia = [...resumeData.socialMedia].filter(
            (_, idx) => idx !== index,
          );
          setResumeData({ ...resumeData, socialMedia: newSocialMedia });
        }}
        aria-label={t("common.remove")}
        className="p-2 h-fit bg-[var(--brand)] rounded text-xl"
        style={{ color: brandContrast }}
      >
        <BsTrash3 />
      </button>
    </div>
  );
};

export default SocialMediaComponent;
