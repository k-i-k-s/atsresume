"use client";

import React from "react";
import useResumeStore from "../../../../../store/useResumeStore";
import SocialMediaComponent from "../components/SocialMedia";
import { MdAddCircle } from "react-icons/md";
import { useTranslations } from "../../../../../i18n/I18nProvider";

const SocialMedias = () => {
  const t = useTranslations();
  const { socialMedia, ...resumeData } = useResumeStore(
    (state) => state.resumeData,
  );
  const setResumeData = useResumeStore((state) => state.setResumeData);

  return (
    <div className="flex-col-gap-2">
      <h3 className="input-title">{t("socialMedia.title")}</h3>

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
              ...resumeData.socialMedia,
              { socialMedia: "", link: "" },
            ],
          });
        }}
        aria-label={t("common.add")}
        className="p-2 w-[37px] text-white bg-fuchsia-700 rounded text-xl"
      >
        <MdAddCircle />
      </button>
    </div>
  );
};

export default SocialMedias;
