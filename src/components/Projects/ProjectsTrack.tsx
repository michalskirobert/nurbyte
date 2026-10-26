"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useRef } from "react";
import ProjectCard from "./ProjectCard";
import { projects } from "./projects.data";
import styles from "./ProjectsTrack.module.scss";

const ProjectsTrack = () => {
  const trackRef = useRef<HTMLDivElement>(null);
  const move = (direction: number) => {
    const track = trackRef.current;
    if (!track) return;
    track.scrollBy({
      left: direction * track.clientWidth * 0.8,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
    });
  };

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const wheel = (event: WheelEvent) => {
      const delta =
        Math.abs(event.deltaY) >= Math.abs(event.deltaX)
          ? event.deltaY
          : event.deltaX;
      const max = track.scrollWidth - track.clientWidth;
      if (
        !delta ||
        max < 2 ||
        (delta < 0 && track.scrollLeft <= 0) ||
        (delta > 0 && track.scrollLeft >= max - 1)
      )
        return;
      event.preventDefault();
      track.scrollLeft += delta;
    };
    track.addEventListener("wheel", wheel, { passive: false });
    return () => track.removeEventListener("wheel", wheel);
  }, []);

  return (
    <>
      <div
        ref={trackRef}
        id="projects-carousel"
        className="projects-track"
        role="region"
        aria-roledescription="carousel"
        aria-label="Projects"
        tabIndex={0}
        onKeyDown={(event) => {
          if (
            event.target !== event.currentTarget ||
            !["ArrowLeft", "ArrowRight"].includes(event.key)
          )
            return;
          event.preventDefault();
          move(event.key === "ArrowLeft" ? -1 : 1);
        }}
      >
        {projects.map((project, index) => (
          <ProjectCard key={project.id} project={project} index={index} />
        ))}
      </div>
      <div
        className={styles.controls}
        role="group"
        aria-label="Project navigation"
      >
        <button
          type="button"
          aria-label="Previous project"
          aria-controls="projects-carousel"
          onClick={() => move(-1)}
        >
          <ChevronLeft aria-hidden="true" />
        </button>
        <button
          type="button"
          aria-label="Next project"
          aria-controls="projects-carousel"
          onClick={() => move(1)}
        >
          <ChevronRight aria-hidden="true" />
        </button>
      </div>
    </>
  );
};

export default ProjectsTrack;
