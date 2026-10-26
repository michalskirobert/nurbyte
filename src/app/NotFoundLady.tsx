"use client";

import { Heart } from "lucide-react";
import styles from "./NotFoundLady.module.scss";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

type LadyState = "search" | "question" | "love" | "toy";

const ladyState = {
  search: {
    src: "/assets/characters/lady/shared/sniff.webp",
    width: 502,
    height: 400,
    bubble: "NOT FOUND...",
  },
  question: {
    src: "/assets/characters/lady/shared/question.webp",
    width: 119,
    height: 201,
    bubble: "?",
  },
  love: {
    src: "/assets/characters/lady/shared/idle.webp",
    width: 155,
    height: 200,
    bubble: "WOOF!",
  },
  toy: {
    src: "/assets/characters/lady/shared/toy.webp",
    width: 254,
    height: 192,
    bubble: "LET'S PLAY!",
  },
} as const;

export default function NotFoundLady() {
  const [state, setState] = useState<LadyState>("search");
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  const clearTimers = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  };

  useEffect(() => clearTimers, []);

  const play = () => {
    if (state === "love" || state === "toy") return;
    clearTimers();
    setState("love");
    timers.current.push(setTimeout(() => setState("toy"), 900));
    timers.current.push(setTimeout(() => setState("search"), 2900));
  };

  const current = ladyState[state];

  return (
    <button
      type="button"
      className={styles.lady}
      data-lady-state={state}
      aria-label="Interact with Lady"
      onMouseEnter={() => state === "search" && setState("question")}
      onMouseLeave={() => state === "question" && setState("search")}
      onFocus={() => state === "search" && setState("question")}
      onBlur={() => state === "question" && setState("search")}
      onClick={play}
    >
      {state !== "question" && (
        <span
          className={`${styles.bubble}${state === "love" ? ` ${styles.love}` : ""}`}
          aria-hidden="true"
        >
          {current.bubble}
        </span>
      )}
      <span className={styles.stage} aria-hidden="true">
        <Image
          key={state}
          src={current.src}
          alt=""
          width={current.width}
          height={current.height}
          priority={state === "search"}
          sizes="(max-width: 600px) 42vw, 350px"
          className={`${styles.frame}${state === "search" ? ` ${styles.search}` : ""}`}
        />
      </span>
      {state === "love" && (
        <span className={styles.hearts} aria-hidden="true">
          <i>
            <Heart aria-hidden="true" />
          </i>
          <i>
            <Heart aria-hidden="true" />
          </i>
          <i>
            <Heart aria-hidden="true" />
          </i>
        </span>
      )}
    </button>
  );
}
