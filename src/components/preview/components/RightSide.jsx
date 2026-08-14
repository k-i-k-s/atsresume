import WorkExperiences from "./workExperience/ui/WorkExperiences";
import Projects from "./projects/ui/Projects";

const RightSide = () => {
  return (
    <div className="col-span-2 space-y-2">
      <WorkExperiences />
      <Projects />
    </div>
  );
};

export default RightSide;
