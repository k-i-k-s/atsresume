import WorkExperiences from "./workExperience/ui/WorkExperiences";
import Projects from "./projects/ui/Projects";
import useResumeStore from "../../../store/useResumeStore";

const RightSide = () => {
  const { workExperience, projects } = useResumeStore(
    (state) => state.resumeData,
  );

  return (
    <div className="col-span-2 space-y-2">
      {workExperience.length > 0 && <WorkExperiences />}
      {projects.length > 0 && <Projects />}
    </div>
  );
};

export default RightSide;
