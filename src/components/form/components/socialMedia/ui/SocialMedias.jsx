"use client";

import React from "react";
import useResumeStore from "../../../../../store/useResumeStore";
import SocialMediaComponent from "../components/SocialMedia";
import { MdAddCircle } from "react-icons/md";
import { useTranslations } from "../../../../../i18n/I18nProvider";
import SectionAiButton from "../../../../ai/SectionAiButton";

const SocialMedias = () => {
  const t = useTranslations();
  const { socialMedia, ...resumeData } = useResumeStore(
    (state) => state.resumeData,
  );
  const setResumeData = useResumeStore((state) => state.setResumeData);
  const brandContrast = useResumeStore((s) => s.brandContrast);
  return (
    <div className="flex-col-gap-2" id="form-section-social-media">
      <h3 className="input-title">{t("socialMedia.title")}<SectionAiButton section="socialMedia" /></h3>

      {socialMedia.map((socialMedia, index) => (
        <SocialMediaComponent
          key={index}
          socialMedia={socialMedia}
          index={index}
        />
      ))}

      <button
        type="button"
        onClick={() => {
          setResumeData({
            ...resumeData,
            socialMedia: [
              ...socialMedia,
              { socialMedia: "", link: "" },
            ],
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

export default SocialMedias;
