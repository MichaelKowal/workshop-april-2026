import { useSyncExternalStore } from "react";
import type { AppState } from "./hunt/model";
import { STARTER_HUNT } from "./hunt/starter";

class Store<T> {
  private state: T;
  private subs = new Set<(s: T) => void>();

  constructor(initial: T) {
    this.state = initial;
  }

  get = (): T => this.state;

  set = (updater: (s: T) => T): void => {
    this.state = updater(this.state);
    this.subs.forEach((fn) => fn(this.state));
  };

  subscribe = (fn: (s: T) => void): (() => void) => {
    this.subs.add(fn);
    return () => {
      this.subs.delete(fn);
    };
  };
}

const initialState: AppState = {
  mode: "play",
  hunt: JSON.parse(JSON.stringify(STARTER_HUNT)),
  editingClueId: null,
  pendingLocation: null,
  pendingRadius: 80,
  isPlacingClue: false,
  victoryShown: false,
};

export const store = new Store<AppState>(initialState);

export function useStore(): AppState {
  return useSyncExternalStore(store.subscribe, store.get, store.get);
}
