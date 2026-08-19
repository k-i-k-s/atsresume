"use client";

import React from "react";
import useResumeStore from "../../../../../store/useResumeStore";
import { BsTrash3 } from "react-icons/bs";
import { FaCalendarXmark } from "react-icons/fa6";
import { useTranslations } from "../../../../../i18n/I18nProvider";

const WorkExperience = ({ workExperience, index }) => {
  const resumeData = useResumeStore((state) => state.resumeData);
  const setResumeData = useResumeStore((state) => state.setResumeData);
  const t = useTranslations();
  const brandContrast = useResumeStore((s) => s.brandContrast);
  const handleWorkExperience = (resumeData, e, index) => {
    const newWorkExperience = [...resumeData.workExperience];
    newWorkExperience[index][e.target.name] = e.target.value;
    setResumeData({ ...resumeData, workExperience: newWorkExperience });
  };

  return (
    <div className="flex w-fill gap-5 items-top" id={`form-work-experience-${index}`}>
      <div className="flex-1">
        <input
          type="text"
          className="w-full other-input"
          value={workExperience.company}
          onChange={(e) =>
            handleWorkExperience(resumeData, setResumeData, e, index)
          }
        />
        <input
          type="text"
          placeholder={t("workExperience.jobTitle")}
          name="position"
          className="w-full other-input"
          value={workExperience.position}
          onChange={(e) =>
            handleWorkExperience(resumeData, setResumeData, e, index)
          }
        />
        <textarea
          type="text"
          placeholder={t("workExperience.description")}
          name="description"
          className="w-full other-input h-32"
          value={workExperience.description}
          maxLength="250"
          onChange={(e) =>
            handleWorkExperience(resumeData, setResumeData, e, index)
          }
        />
        <textarea
          type="text"
          placeholder={t("workExperience.responsibilities")}
          name="responsibilities"
          className="w-full other-input h-40"
          value={workExperience.responsibilities}
          onChange={(e) =>
            handleWorkExperience(resumeData, setResumeData, e, index)
          }
        />
        <textarea
          type="text"
          placeholder={t("workExperience.keyAchievements")}
          name="keyAchievements"
          className="w-full other-input h-40"
          value={workExperience.keyAchievements}
          onChange={(e) =>
            handleWorkExperience(resumeData, setResumeData, e, index)
          }
        />
        <div className={"w-fill flex-wrap-gap-2"}>
          <input
            type="date"
            placeholder={t("workExperience.startYear")}
            name="startYear"
            className="flex-1 m-0 other-input"
            value={workExperience.startYear}
            onChange={(e) =>
              handleWorkExperience(resumeData, setResumeData, e, index)
            }
          />
          <input
            type="date"
            placeholder={t("workExperience.endYear")}
            name="endYear"
            className="flex-1 m-0 other-input"
            value={workExperience.endYear}
            onChange={(e) =>
              handleWorkExperience(resumeData, setResumeData, e, index)
            }
          />
        </div>
      </div>

      <button
        type="button"
        onClick={() => {
          const newWorkExperience = [...resumeData.workExperience];
          newWorkExperience[index] = { ...newWorkExperience[index], hideDate: !newWorkExperience[index].hideDate };
          setResumeData({ ...resumeData, workExperience: newWorkExperience });
        }}
        aria-label={t("common.hideDate")}
        className={`p-2 h-fit rounded text-xl ${workExperience.hideDate ? "bg-[var(--brand)]" : "bg-gray-200"}`}
        style={{ color: workExperience.hideDate ? brandContrast : "#374151" }}
      >
        <FaCalendarXmark />
      </button>
      <button
        type="button"
        onClick={() => {
          const newWorkExperience = [...resumeData.workExperience].filter(
            (_, idx) => idx !== index,
          );
          setResumeData({ ...resumeData, workExperience: newWorkExperience });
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

export default WorkExperience;
