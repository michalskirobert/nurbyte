export type DisplayMode = "light" | "contrast";
export const DISPLAY_MODE_KEY = "nurbyte-display-mode";
export const DISPLAY_MODE_EVENT = "nurbyte-display-mode-change";
export const INTRO_SESSION_KEY = "nurbyte:intro:seen";

export const DISPLAY_INIT = `
try {
  document.documentElement.dataset.displayMode = localStorage.getItem("${DISPLAY_MODE_KEY}") === "contrast" ? "contrast" : "light";
} catch (_) {
  document.documentElement.dataset.displayMode = "light";
}
try {
  if (sessionStorage.getItem("${INTRO_SESSION_KEY}") === "1") document.documentElement.dataset.introSeen = "true";
} catch (_) {}
`;
