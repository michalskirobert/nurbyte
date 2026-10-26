"use client";
import { useEffect } from "react";
import { observeSections } from "@/utils/functions/observe-sections";

const SectionReveal = () => {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    return observeSections({
      selector: "main > section[id]:not(#home)",
      expected: 4,
      once: true,
      onEnter: (section) => section.classList.add("section-entered"),
    });
  }, []);
  return null;
};

export default SectionReveal;
