import background from "@/components/HomeBackground/HomeBackground.module.scss";
import SceneParallax from "@/components/motion/SceneParallax";
import ContactForm from "./ContactForm";
import ContactHeader from "./ContactHeader";
import ContactLady from "./ContactLady";
export default function Contact() {
  return (
    <section
      id="contact"
      className={`scene contact-game interactive-scene ${background.section}`}
    >
      <div
        className={`section-parallax-bg contact-parallax-bg ${background.legacyBackground}`}
        aria-hidden="true"
      />
      <div className={`contact-shade ${background.legacyShade}`} />
      <div className={`contact-scanlines ${background.legacyShade}`} />
      <div className="contact-shell scene-content">
        <ContactHeader />
        <div className="contact-layout">
          <ContactForm />
          <ContactLady />
        </div>
      </div>
      <SceneParallax selector="#contact" />
    </section>
  );
}
