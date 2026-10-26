"use client";

import { useEffect } from "react";
import styles from "./ProductMotion.module.scss";

const ProductMotion = () => {
  useEffect(() => {
    const root = document.querySelector<HTMLElement>("[data-product-page]");
    if (!root || !("IntersectionObserver" in window)) return;
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const targets = [...root.querySelectorAll<HTMLElement>("[data-reveal]")];
    let observer: IntersectionObserver | undefined;
    const stop = () => {
      observer?.disconnect();
      targets.forEach((target) => target.removeAttribute("data-reveal-state"));
    };
    const start = () => {
      stop();
      if (preference.matches) return;
      observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (!entry.isIntersecting) continue;
            entry.target.setAttribute("data-reveal-state", "visible");
            observer?.unobserve(entry.target);
          }
        },
        { threshold: 0, rootMargin: "0px 0px -24px 0px" },
      );
      targets.forEach((target) => observer?.observe(target));
    };
    start();
    preference.addEventListener("change", start);
    return () => {
      stop();
      preference.removeEventListener("change", start);
    };
  }, []);

  return <span className={styles.marker} aria-hidden="true" />;
};

export default ProductMotion;
