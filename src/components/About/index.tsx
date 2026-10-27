import background from "@/components/HomeBackground/HomeBackground.module.scss";
import SceneParallax from "@/components/motion/SceneParallax";
import AboutHeader from "./AboutHeader";
import AboutProfile from "./AboutProfile";
import EngineerLog from "./EngineerLog";
export default function About() {
  return (
    <section
      id="about"
      className={`scene about-game interactive-scene ${background.section}`}
      aria-labelledby="aboutTitle"
    >
      <div
        className={`section-parallax-bg about-parallax-bg ${background.legacyBackground}`}
        aria-hidden="true"
      />
      <div className={`about-shade ${background.legacyShade}`} />
      <div className={`about-scanlines ${background.legacyShade}`} />
      <div className="about-shell scene-content">
        <AboutHeader />
        <div className="about-layout">
          <AboutProfile />
          <EngineerLog />
        </div>
      </div>
      <SceneParallax selector="#about" />
    </section>
  );
}
