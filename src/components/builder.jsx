"use client";
import React, { useEffect } from "react";
import Meta from "../components/meta/Meta";
import FormCloseOpenBtn from "../components/FormCloseOpenBtn";
import Preview from "../components/preview/ui/Preview";
import dynamic from "next/dynamic";
import Form from "../components/form/ui/Form";
import { useLocale } from "next-intl";
import useResumeStore from "../store/useResumeStore";
import { getContrastColor, darkenHex } from "../utils/getContrastColor";

// server side rendering false
const Print = dynamic(() => import("../components/utility/WinPrint"), {
  ssr: false,
});

export default function Builder() {
  // Use next-intl hook for locale
  const locale = useLocale();
  const { formClose, setFormClose, initializeFromStorage, resetResumeData, brandColor } = useResumeStore();

  // Load saved resume data from localStorage on first mount
  useEffect(() => {
    initializeFromStorage();
  }, [initializeFromStorage]);

  // Apply brand color as CSS variable on body for components that reference it
  useEffect(() => {
    const contrast = getContrastColor(brandColor);
    // Darken brand color slightly for hover states (multiply brightness by 0.85)
    const darkened = darkenHex(brandColor, 0.85);
    document.body.style.setProperty('--brand', brandColor);
    document.body.style.setProperty('--brand-dark', darkened);
    document.body.style.setProperty('--brand-text', contrast);
    document.body.style.setProperty('--input-title-color', contrast);
  }, [brandColor]);

  return (
    <>
      {/* English Meta */}
      <Meta
        title="ATSResume | Get hired with an ATS-optimized resume"
        description="ATSResume is a cutting-edge resume builder that helps job seekers create a professional, ATS-friendly resume in minutes. Our platform uses the latest technology to analyze and optimize your resume for maximum visibility and success with applicant tracking systems. Say goodbye to frustration and wasted time spent on manual resume formatting. Create your winning resume with ATSResume today and get noticed by employers."
        keywords="ATS-friendly, Resume optimization, Keyword-rich resume, Applicant Tracking System, ATS resume builder, ATS resume templates, ATS-compliant resume, ATS-optimized CV, ATS-friendly format, ATS resume tips, Resume writing services, Career guidance, Job search in India, Resume tips for India, Professional resume builder, Cover letter writing, Interview preparation, Job interview tips, Career growth, Online job applications, resume builder, free resume builder, resume ats, best free resume builder, resume creator, resume cv, resume design, resume editor, resume maker"
        locale="en"
      />
      {/* French Meta */}
      <Meta
        title="ATSResume | Être embauché avec un CV optimisé ATS"
        description="ATSResume est un constructeur de CV de pointe qui aide les chercheurs d'emploi à créer un CV professionnel et compatible ATS en quelques minutes. Notre plateforme utilise la dernière technologie pour analyser et optimiser votre CV pour une visibilité et un succès maximum avec les systèmes de suivi des candidats."
        keywords="Compatible ATS, Optimisation de CV, Système de suivi des candidats, Constructeur de CV ATS, Modèles de CV ATS, CV conforme ATS, CV optimisé ATS, Constructeur de CV professionnel, Recherche d'emploi, Embauche"
        locale="fr"
      />
      <div className="f-col gap-4 md:flex-row justify-evenly max-w-7xl md:mx-auto md:h-screen">
        {!formClose && <Form />}
        <Preview />
      </div>
      <FormCloseOpenBtn formClose={formClose} setFormClose={setFormClose} />
      <Print />
    </>
  );
}