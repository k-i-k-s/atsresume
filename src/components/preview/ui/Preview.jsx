/* eslint-disable react/jsx-no-undef */
import {FaFacebook, FaGithub, FaInstagram, FaLinkedin, FaTwitter, FaYoutube, FaTelegramPlane,} from "react-icons/fa";
import {CgWebsite} from "react-icons/cg";
import React from "react";
import dynamic from "next/dynamic";
import ModalHighlightMenu from "../components/ModalHighlightMenu";
import Header from "../components/Header";
import LeftSide from "../components/LeftSide";
import RightSide from "../components/RightSide";
import A4PageWrapper from "../components/A4PageWrapper";
import {onDragEndHandler} from "../utils/onDrugEndHandler";

const DragDropContext = dynamic(
  () =>
    import("react-beautiful-dnd").then((mod) => {
      return mod.DragDropContext;
    }),
  {ssr: false}
);

const Preview = () => {
  const icons = [
    {name: "github", icon: <FaGithub/>},
    {name: "linkedin", icon: <FaLinkedin/>},
    {name: "twitter", icon: <FaTwitter/>},
    {name: "facebook", icon: <FaFacebook/>},
    {name: "instagram", icon: <FaInstagram/>},
    {name: "youtube", icon: <FaYoutube/>},
    {name: "telegram", icon: <FaTelegramPlane/>},
    {name: "website", icon: <CgWebsite/>},
  ];

  return (
    <div className="md:max-w-[60%] sticky top-0 preview rm-padding-print p-6 md:overflow-y-scroll md:h-screen">
      <A4PageWrapper>
        <ModalHighlightMenu/>
        <DragDropContext onDragEnd={onDragEndHandler}>
          <Header icons={icons}/>
          <hr className="border-dashed my-2"/>
          <div className="grid grid-cols-3 gap-6">
            <LeftSide
              onSummaryChange={handleSummaryChange}
              onWorkExperienceChange={handleDeepChange("workExperience")}
            />
            <RightSide
              resumeData={resumeData}
              onWorkExperienceChange={handleDeepChange("workExperience")}
              onProjectChange={handleDeepChange("projects")}
            />
          </div>
        </DragDropContext>
      </A4PageWrapper>
    </div>
  );
};

export default Preview;
