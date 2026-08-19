"use client";

import React from "react";
import useResumeStore from "../../../../../store/useResumeStore";
import { BsTrash3 } from "react-icons/bs";
import { FaCalendarXmark } from "react-icons/fa6";
import { useTranslations } from "../../../../../i18n/I18nProvider";

const Project = ({ project, index }) => {
  const t = useTranslations();
  const resumeData = useResumeStore((state) => state.resumeData);
  const brandContrast = useResumeStore((s) => s.brandContrast);

  const handleProject = (e, index) => {
    const newProjects = [...resumeData.projects];
    newProjects[index][e.target.name] = e.target.value;
    setResumeData({ ...resumeData, projects: newProjects });
  };

  return (
    <div className="flex w-fill gap-5 items-top" id={`form-project-${index}`}>
      <div className="flex-1">
        {/* Project name */}
        <input
          type="text"
          placeholder={t("projects.projectName")}
          name="name"
          className="w-full other-input"
          value={project.name}
          onChange={(e) => handleProject(resumeData, setResumeData, e, index)}
        />

        {/* Link */}
        <input
          type="text"
          placeholder={t("projects.link")}
          name="link"
          className="w-full other-input"
          value={project.link}
          onChange={(e) => handleProject(resumeData, setResumeData, e, index)}
        />

        {/* Description */}
        <textarea
          type="text"
          placeholder={t("projects.description")}
          name="description"
          className="w-full other-input h-32"
          value={project.description}
          maxLength="250"
          onChange={(e) => handleProject(resumeData, setResumeData, e, index)}
        />

        {/* Key achievements */}
        <textarea
          type="text"
          placeholder={t("projects.keyAchievements")}
          name="keyAchievements"
          className="w-full other-input h-40"
          value={project.keyAchievements}
          onChange={(e) => handleProject(resumeData, setResumeData, e, index)}
        />

        <div className="flex-wrap-gap-2">
          {/* Start date */}
          <input
            type="date"
            placeholder={t("projects.startYear")}
            name="startYear"
            className="flex-1 m-0 other-input"
            value={project.startYear}
            onChange={(e) => handleProject(resumeData, setResumeData, e, index)}
          />

          {/* End data */}
          <input
            type="date"
            placeholder={t("projects.endYear")}
            name="endYear"
            className="flex-1 m-0 other-input"
            value={project.endYear}
            onChange={(e) => handleProject(resumeData, setResumeData, e, index)}
          />
        </div>
      </div>

      <button
        type="button"
        onClick={() => {
          const newProjects = [...resumeData.projects];
          newProjects[index] = { ...newProjects[index], hideDate: !newProjects[index].hideDate };
          setResumeData({ ...resumeData, projects: newProjects });
        }}
        aria-label={t("common.hideDate")}
        className={`p-2 h-fit rounded text-xl ${project.hideDate ? "bg-[var(--brand)]" : "bg-gray-200"}`}
        style={{ color: project.hideDate ? brandContrast : "#374151" }}
      >
        <FaCalendarXmark />
      </button>
      <button
        type="button"
        onClick={() => {
          const newProjects = [...resumeData.projects].filter(
            (_, idx) => idx !== index,
          );
          setResumeData({ ...resumeData, projects: newProjects });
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

export default Project;
