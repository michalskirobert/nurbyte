"use client";

import { useEffect, useRef } from "react";
import styles from "./HomeBackground.module.scss";
import { getSceneProgress } from "./scene-progress";

const scenes = ["home", "projects", "about", "tech", "contact"] as const;

export default function HomeBackground() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const backdrop = ref.current;
    const page = backdrop?.parentElement;
    if (!backdrop || !page) return;
    const sections = scenes.map((id) => document.getElementById(id));
    if (sections.some((section) => !section)) return;
    const layers = [...backdrop.children] as HTMLElement[];
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const mobile = window.matchMedia("(max-width: 760px), (pointer: coarse)");
    let offsets: number[] = [];
    let viewport = window.innerHeight;
    let frame = 0;
    let ready = false;
    let disposed = false;

    const paint = () => {
      frame = 0;
      if (!ready) return;
      const center = window.scrollY + viewport / 2;
      const { current, previous, progress } = getSceneProgress(
        offsets,
        center,
        viewport,
        mobile.matches,
        motion.matches,
      );
      backdrop.dataset.scene = scenes[current];
      const positions = layers.map((_, index) => {
        const active =
          index === current || (index === previous && progress < 1);
        const opacity =
          index === current
            ? progress
            : index === previous && progress < 1
              ? 1
              : 0;
        const distance = (center - offsets[index] - viewport / 2) / viewport;
        const shift = motion.matches
          ? 0
          : Math.round(
              Math.max(-1, Math.min(1, distance)) * (mobile.matches ? 4 : 16),
            );
        return { active, opacity, shift };
      });
      positions.forEach(({ active, opacity, shift }, index) => {
        layers[index].style.opacity = String(opacity);
        layers[index].style.transform = `translate3d(0, ${shift}px, 0)`;
        layers[index].style.willChange =
          active && !motion.matches ? "transform, opacity" : "auto";
      });
    };
    const queue = () => {
      if (!frame) frame = requestAnimationFrame(paint);
    };
    const measure = () => {
      viewport = window.innerHeight;
      offsets = sections.map((section) => section!.offsetTop);
      queue();
    };
    const observer = new ResizeObserver(measure);
    sections.forEach((section) => observer.observe(section!));
    measure();
    Promise.all(
      [...backdrop.querySelectorAll("img")].map((image) => image.decode()),
    )
      .then(() => {
        if (disposed) return;
        ready = true;
        measure();
        paint();
        page.dataset.backgroundsReady = "true";
      })
      .catch(() => {
        /* Existing section backgrounds remain the fallback. */
      });
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", measure, { passive: true });
    motion.addEventListener("change", queue);
    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", measure);
      motion.removeEventListener("change", queue);
      delete page.dataset.backgroundsReady;
    };
  }, []);

  return (
    <div ref={ref} className={styles.backdrop} aria-hidden="true">
      {scenes.map((scene) => (
        <div key={scene} className={styles.layer} data-background-scene={scene}>
          <picture>
            <source
              media="(max-width: 760px)"
              srcSet={`/assets/backgrounds/mobile/${scene}.webp`}
            />
            <img
              src={`/assets/backgrounds/${scene}.webp`}
              alt=""
              decoding="async"
            />
          </picture>
        </div>
      ))}
    </div>
  );
}
