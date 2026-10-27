"use client";

import { useSyncExternalStore } from "react";
import {
  DISPLAY_MODE_EVENT,
  DISPLAY_MODE_KEY,
  type DisplayMode,
} from "@/utils/constants/display-mode";

const read = (): DisplayMode =>
  document.documentElement.dataset.displayMode === "contrast"
    ? "contrast"
    : "light";
const serverSnapshot = (): DisplayMode => "light";
const subscribe = (notify: () => void) => {
  const storage = (event: StorageEvent) => {
    if (event.key !== DISPLAY_MODE_KEY && event.key !== null) return;
    document.documentElement.dataset.displayMode =
      event.newValue === "contrast" ? "contrast" : "light";
    notify();
  };
  window.addEventListener(DISPLAY_MODE_EVENT, notify);
  window.addEventListener("storage", storage);
  return () => {
    window.removeEventListener(DISPLAY_MODE_EVENT, notify);
    window.removeEventListener("storage", storage);
  };
};
const changeDisplayMode = (mode: DisplayMode) => {
  document.documentElement.dataset.displayMode = mode;
  try {
    localStorage.setItem(DISPLAY_MODE_KEY, mode);
  } catch {
    // The current document remains usable when storage is unavailable.
  }
  window.dispatchEvent(new Event(DISPLAY_MODE_EVENT));
};

export const useDisplayMode = () => ({
  displayMode: useSyncExternalStore(subscribe, read, serverSnapshot),
  changeDisplayMode,
});
