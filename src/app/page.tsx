import "../styles/master.scss";
import HomeBackground from "@/components/HomeBackground";
import background from "@/components/HomeBackground/HomeBackground.module.scss";
import AppIntro from "@/components/AppIntro/AppIntro";
import SectionReveal from "@/components/motion/SectionReveal";
import About from "@/components/About";
import Contact from "@/components/Contact";
import Header from "@/components/Header";
import Home from "@/components/Home";
import Projects from "@/components/Projects";
import Tech from "@/components/Tech";
export default function Page() {
  return (
    <>
      <AppIntro />
      <Header />
      <main className={background.page} id="main-content" tabIndex={-1}>
        <HomeBackground />
        <SectionReveal />
        <Home />
        <Projects />
        <About />
        <Tech />
        <Contact />
      </main>
    </>
  );
}
