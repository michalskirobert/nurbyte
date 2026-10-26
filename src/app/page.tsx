import "../styles/master.scss";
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
      <main id="main-content" tabIndex={-1}>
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
