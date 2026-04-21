export type LatLng = { lat: number; lon: number };

export type Clue = {
  id: string;
  text: string;
  location: LatLng;
  radiusMeters: number;
  minZoom: number;
  solved: boolean;
  solvedAt?: number;
};

export type Hunt = {
  id: string;
  name: string;
  clues: Clue[];
  startedAt?: number;
  completedAt?: number;
  currentIndex: number;
};

export type Mode = "build" | "play";

export type AppState = {
  mode: Mode;
  hunt: Hunt;
  editingClueId: string | null;
  pendingLocation: LatLng | null;
  pendingRadius: number;
  isPlacingClue: boolean;
  victoryShown: boolean;
};

export function clueId(): string {
  return `clue-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

export function huntId(): string {
  return `hunt-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

export function createClue(location: LatLng, overrides: Partial<Clue> = {}): Clue {
  return {
    id: clueId(),
    text: "",
    location,
    radiusMeters: 80,
    minZoom: 17,
    solved: false,
    ...overrides,
  };
}

export function isHuntComplete(hunt: Hunt): boolean {
  return hunt.clues.length > 0 && hunt.clues.every((c) => c.solved);
}

export function activeClue(hunt: Hunt): Clue | null {
  return hunt.clues[hunt.currentIndex] ?? null;
}
