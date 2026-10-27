import background from "@/components/HomeBackground/HomeBackground.module.scss";
import SceneParallax from "@/components/motion/SceneParallax";
import ProjectsHeader from "./ProjectsHeader";
import ProjectsLady from "./ProjectsLady";
import ProjectsTrack from "./ProjectsTrack";
export default function Projects() {
  return (
    <section
      id="projects"
      className={`projects-game section interactive-scene ${background.section}`}
      aria-labelledby="projectsTitle"
    >
      <div
        className={`projects-world scene-world ${background.legacyWorld}`}
        aria-hidden="true"
      >
        <div className="project-water-shimmer" />
        <div className="project-birds">
          <i />
          <i />
          <i />
        </div>
      </div>
      <ProjectsLady />
      <div className="projects-shell scene-content">
        <ProjectsHeader />
        <ProjectsTrack />
      </div>
      <SceneParallax selector="#projects" />
    </section>
  );
}
