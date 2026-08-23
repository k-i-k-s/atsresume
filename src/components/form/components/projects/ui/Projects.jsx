"use client";

import React from "react";
import useResumeStore from "../../../../../store/useResumeStore";
import Project from "../components/Project";
import { MdAddCircle } from "react-icons/md";
import { useTranslations } from "../../../../../i18n/I18nProvider";
import SectionAiButton from "../../../../ai/SectionAiButton";

const Projects = () => {
  const resumeData = useResumeStore((state) => state.resumeData);
  const setResumeData = useResumeStore((state) => state.setResumeData);
  const t = useTranslations();
  const brandContrast = useResumeStore((s) => s.brandContrast);
  return (
    <div className="flex-col-gap-2" id="form-section-projects">
      <h2 className="input-title" data-testid="projects-heading">
        {t("projects.title")}
        <SectionAiButton section="projects" />
      </h2>

      {resumeData?.projects.map((project, index) => (
        <Project key={index} project={project} index={index} />
      ))}

      <button
        type="button"
        onClick={() => {
          const emptyProject = {
            title: "",
            link: "",
            description: "",
            keyAchievements: "",
            startYear: "",
            endYear: "",
          };

          const newProjects = resumeData.projects
            ? [...resumeData.projects]
            : [];
          newProjects.push(emptyProject);

          setResumeData({
            ...resumeData,
            projects: newProjects,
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

export default Projects;
