"use client";

import { useDisplayMode } from "@/hooks/useDisplayMode";
import NurByteLogo from "@/components/NurByteLogo";
import styles from "./Header.module.scss";
import { observeSections } from "@/utils/functions/observe-sections";
import { useEffect, useState } from "react";
import { Menu, Sun } from "lucide-react";
import HeaderLady from "./HeaderLady";
import MobileMenu from "./MobileMenu";
import Navigation from "./Navigation";

export default function Header() {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("home");
  const { displayMode, changeDisplayMode } = useDisplayMode();
  const [brandHovered, setBrandHovered] = useState(false);

  useEffect(
    () =>
      observeSections({
        selector: "main > section[id]",
        expected: 5,
        threshold: 0.55,
        onEnter: (section) => setActive(section.id),
      }),
    [],
  );

  useEffect(() => {
    const updateHash = () => {
      const id = window.location.hash.slice(1);
      if (["home", "projects", "about", "tech", "contact"].includes(id))
        setActive(id);
    };
    const frame = requestAnimationFrame(updateHash);
    window.addEventListener("hashchange", updateHash);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("hashchange", updateHash);
    };
  }, []);

  return (
    <>
      <header className="hud">
        <div
          className={styles.brand}
          onMouseEnter={() => setBrandHovered(true)}
          onMouseLeave={() => setBrandHovered(false)}
          onFocus={() => setBrandHovered(true)}
          onBlur={() => setBrandHovered(false)}
        >
          <a className={styles.home} href="#home" aria-label="NurByte home">
            <NurByteLogo priority />
          </a>
          <HeaderLady menuOpen={open} brandHovered={brandHovered} />
        </div>
        <Navigation active={active} />
        <div className="hud-actions">
          <span className="online">
            <i /> ONLINE
          </span>
          <div
            className="display-toggle"
            role="group"
            aria-label="Display mode"
          >
            <button
              className={displayMode === "light" ? "active" : ""}
              aria-pressed={displayMode === "light"}
              aria-label="Normal display"
              title="Normal display"
              onClick={() => changeDisplayMode("light")}
            >
              <Sun />
            </button>
            <button
              className={displayMode === "contrast" ? "active" : ""}
              aria-pressed={displayMode === "contrast"}
              aria-label="High contrast"
              title="High contrast"
              onClick={() => changeDisplayMode("contrast")}
            >
              <svg
                viewBox="0 0 24 24"
                aria-hidden="true"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="12" cy="12" r="9" />
                <path
                  d="M12 3a9 9 0 0 0 0 18V3Z"
                  fill="currentColor"
                  stroke="none"
                />
              </svg>
            </button>
            <span className={`display-toggle-indicator ${displayMode}`} />
          </div>
          <button
            className="menu-btn"
            aria-label="Open menu"
            aria-expanded={open}
            aria-controls="mobile-navigation"
            onClick={() => setOpen(true)}
          >
            <Menu />
          </button>
        </div>
      </header>
      <MobileMenu
        open={open}
        onClose={() => setOpen(false)}
        displayMode={displayMode}
        onDisplayModeChange={changeDisplayMode}
      />
    </>
  );
}
