import background from "@/components/HomeBackground/HomeBackground.module.scss";
import { ChevronDown } from "lucide-react";
import AmbientWorld from "./AmbientWorld";
import HeroCharacters from "./HeroCharacters";
import HeroContent from "./HeroContent";
import HeroTerminal from "./HeroTerminal";
import HomeEffects from "./HomeEffects";
import HomeStatus from "./HomeStatus";

export default function Home() {
  return (
    <section
      id="home"
      className={`scene hero ${background.section}`}
      data-scene="home"
    >
      <AmbientWorld />
      <HomeStatus />
      <div className={`shade ${background.legacyShade}`} />
      <div className="ambient" />
      <div className="hero-stage">
        <HeroContent />
        <HeroCharacters />
        <a className="scroll-hint" href="#projects">
          SCROLL TO EXPLORE{" "}
          <span>
            <ChevronDown aria-hidden="true" />
          </span>
        </a>
      </div>
      <HeroTerminal />
      <HomeEffects />
    </section>
  );
}
