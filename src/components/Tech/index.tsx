import background from "@/components/HomeBackground/HomeBackground.module.scss";
import SceneParallax from "@/components/motion/SceneParallax";
import TechContent from "./TechContent";
import TechHeader from "./TechHeader";
export default function Tech() {
  return (
    <section
      id="tech"
      className={`scene tech-game interactive-scene ${background.section}`}
      aria-labelledby="techTitle"
    >
      <div
        className={`section-parallax-bg tech-parallax-bg ${background.legacyBackground}`}
        aria-hidden="true"
      />
      <div className={`tech-shade ${background.legacyShade}`} />
      <div className={`tech-scanlines ${background.legacyShade}`} />
      <div className="tech-shell scene-content">
        <TechHeader />
        <TechContent />
      </div>
      <SceneParallax selector="#tech" />
    </section>
  );
}
