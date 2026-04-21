import type { Hunt } from "./model";
import { STARTER_HUNT } from "./starter";

const KEY = "scavenger.hunt.v1";

export function loadHunt(): Hunt {
  if (typeof localStorage === "undefined") return cloneStarter();

  const raw = localStorage.getItem(KEY);
  if (!raw) return cloneStarter();

  try {
    const parsed = JSON.parse(raw) as Hunt;
    if (!parsed.clues || parsed.clues.length === 0) return cloneStarter();
    return resetPlayState(parsed);
  } catch {
    return cloneStarter();
  }
}

export function saveHunt(hunt: Hunt): void {
  if (typeof localStorage === "undefined") return;
  localStorage.setItem(KEY, JSON.stringify(hunt));
}

export function clearHunt(): void {
  if (typeof localStorage === "undefined") return;
  localStorage.removeItem(KEY);
}

function cloneStarter(): Hunt {
  return JSON.parse(JSON.stringify(STARTER_HUNT));
}

function resetPlayState(hunt: Hunt): Hunt {
  return {
    ...hunt,
    currentIndex: 0,
    startedAt: undefined,
    completedAt: undefined,
    clues: hunt.clues.map((c) => ({ ...c, solved: false, solvedAt: undefined })),
  };
}
