import WorkExperiences from "./workExperience/ui/WorkExperiences";
import Projects from "./projects/ui/Projects";

const RightSide = ({resumeData, onWorkExperienceChange, onProjectChange}) => {
  return (
    <div className="col-span-2 space-y-2">
      {resumeData.workExperience.length > 0 && (
        <WorkExperiences 
          resumeData={resumeData} 
          onWorkExperienceChange={onWorkExperienceChange} 
        />
      )}
      {resumeData.projects.length > 0 && (
        <Projects resumeData={resumeData} onProjectChange={onProjectChange} />
      )}
    </div>
  );
};

export default RightSide;
