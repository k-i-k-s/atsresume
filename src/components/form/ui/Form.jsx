import React, { useRef } from "react";
import LoadUnload from "../components/LoadUnload";
import LanguageSelector from "../components/languageSelector/components/LanguageSelector";
import useResumeStore from "../../../store/useResumeStore";
import AiPanel from "../../ai/AiPanel";
import { AiProvider } from "../../ai/AiContext";
import PersonalInformation from "../components/PersonalInformation";
import SocialMedias from "../components/socialMedia/ui/SocialMedias";
import Summary from "../components/Summary";
import Educations from "../components/education/ui/Educations";
import WorkExperiences from "../components/workExperience/ui/WorkExperiences";
import Projects from "../components/projects/ui/Projects";
import Skills from "../components/skills/ui/Skills";
import Languages from "../components/languages/ui/Languages";
import TestsAndCertifications from "../components/testsAndCertifications/ui/TestsAndCertifications";
import ThemeColor from "./ThemeColor";

const Form = () => {
  const resumeData = useResumeStore((state) => state.resumeData);
  const applyFullResume = useResumeStore((state) => state.applyFullResume);
  const mergeSection = useResumeStore((state) => state.mergeSection);
  const aiPanelRef = useRef(null);

  const scrollToAiPanel = () => {
    aiPanelRef.current?.scrollTo();
  };

  const onSelectTarget = (section) => {
    aiPanelRef.current?.setTarget(section);
  };

  const handleAiApply = (preview) => {
    if (!preview.section) {
      // Full resume generation
      applyFullResume(preview);
    } else {
      // Section generation
      mergeSection(preview.section, preview.data, preview.mode);
    }
  };

  return (
    <AiProvider value={{ scrollToAiPanel, onSelectTarget }}>
    <form onSubmit={(e) => e.preventDefault()} className="p-4 bg-[var(--brand)] exclude-print md:max-w-[40%] md:h-screen md:overflow-y-scroll">
      <div className="flex gap-4 justify-center items-center">
        <LanguageSelector />
        <ThemeColor />
      </div>
      <div className="flex justify-center items-center">
        <LoadUnload />
      </div>
      <AiPanel ref={aiPanelRef} resumeData={resumeData} onApply={handleAiApply} />
      <PersonalInformation />
      <SocialMedias />
      <Summary />
      <Educations />
      <WorkExperiences />
      <Projects />
      <Skills />
      <Languages />
      <TestsAndCertifications />
    </form>
    </AiProvider>
  );
};

export default Form;
