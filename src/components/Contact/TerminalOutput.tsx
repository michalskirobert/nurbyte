"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import styles from "./ContactForm.module.scss";

const reducedMotion = "(prefers-reduced-motion: reduce)";

function subscribeToMotion(callback: () => void) {
  const query = window.matchMedia(reducedMotion);
  query.addEventListener("change", callback);
  return () => query.removeEventListener("change", callback);
}

export function useTypingSound() {
  const [enabled, setEnabled] = useState(true);
  const context = useRef<AudioContext>(null);
  const selection = useRef(true);
  const lastClick = useRef(0);

  useEffect(
    () => () => {
      if (context.current) void context.current.close().catch(() => undefined);
      context.current = null;
    },
    [],
  );

  function unlock() {
    if (!selection.current || !window.AudioContext) return;
    context.current ??= new AudioContext();
    if (context.current.state !== "running") {
      void context.current.resume().catch(() => undefined);
    }
  }

  async function toggle() {
    if (selection.current) {
      selection.current = false;
      setEnabled(false);
      void context.current?.suspend().catch(() => undefined);
      return;
    }

    if (!window.AudioContext) return;
    context.current ??= new AudioContext();
    const audio = context.current;
    selection.current = true;
    try {
      await audio.resume();
      if (selection.current && context.current === audio) setEnabled(true);
    } catch {
      selection.current = false;
    }
  }

  function click() {
    const audio = context.current;
    if (!selection.current || audio?.state !== "running") return;
    const now = audio.currentTime;
    if (now - lastClick.current < 0.045) return;
    lastClick.current = now;

    const striker = audio.createOscillator();
    const envelope = audio.createGain();
    striker.type = "triangle";
    striker.frequency.setValueAtTime(340, now);
    striker.frequency.exponentialRampToValueAtTime(90, now + 0.035);
    envelope.gain.setValueAtTime(0.055, now);
    envelope.gain.exponentialRampToValueAtTime(0.001, now + 0.038);
    striker.connect(envelope).connect(audio.destination);
    striker.start(now);
    striker.stop(now + 0.04);
  }

  return { enabled, toggle, click, unlock };
}

export function TerminalOutput({
  text,
  active,
  tick,
}: {
  text: string;
  active: boolean;
  tick?: () => void;
}) {
  const staticOutput = useSyncExternalStore(
    subscribeToMotion,
    () => window.matchMedia(reducedMotion).matches,
    () => false,
  );
  const [visible, setVisible] = useState<number | null>(null);
  const line = useRef<HTMLSpanElement>(null);
  const sound = useRef(tick);

  useEffect(() => {
    sound.current = tick;
  }, [tick]);

  useEffect(() => {
    if (!active || staticOutput || !line.current) return;
    const characters = Array.from(text);
    const length = characters.length;
    const duration = Math.min(length * 20, 850);
    let frame = 0;
    let painted = 0;
    let started: number | undefined;
    const animate = (now: number) => {
      started ??= now;
      const next = Math.min(
        painted + 1,
        Math.floor(((now - started) / duration) * length),
      );
      if (next !== painted) {
        setVisible(next);
        if (/\S/u.test(characters[next - 1])) sound.current?.();
        painted = next;
      }
      if (next < length) frame = requestAnimationFrame(animate);
    };
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      frame = requestAnimationFrame(animate);
    });
    observer.observe(line.current);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [active, staticOutput, text]);

  const characters = Array.from(text);
  const typing = active && !staticOutput && (visible ?? 0) < characters.length;
  return (
    <span className={styles.outputLine} ref={line}>
      <span className={typing ? styles.outputSpace : undefined}>{text}</span>
      {typing && (
        <span aria-hidden="true" className={styles.outputLetters}>
          {characters.slice(0, visible ?? 0).join("")}
          <span className={styles.outputCursor} />
        </span>
      )}
    </span>
  );
}
