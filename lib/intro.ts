export const INTRO_STORAGE_KEY = "aurelia:intro-played";
export const INTRO_DONE_EVENT = "aurelia:intro-done";

export function introAlreadyPlayed() {
  if (typeof window === "undefined") return true;
  try {
    return sessionStorage.getItem(INTRO_STORAGE_KEY) === "1";
  } catch {
    return true;
  }
}

export function markIntroPlayed() {
  try {
    sessionStorage.setItem(INTRO_STORAGE_KEY, "1");
  } catch {
    // storage can be blocked; the intro will simply play again next visit
  }
}
