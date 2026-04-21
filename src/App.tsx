import { useEffect } from "react";
import { CalciteSegmentedControl, CalciteSegmentedControlItem, CalciteButton } from "@esri/calcite-components-react";
import { store, useStore } from "./store";
import { MapCanvas } from "./map/MapView";
import { MapEffects } from "./map/MapEffects";
import { BuildPanel } from "./build/BuildPanel";
import { PlayPanel } from "./play/PlayPanel";
import { Vignette } from "./play/Vignette";
import { Victory } from "./play/Victory";
import { saveHunt } from "./hunt/persist";

export function App() {
  const state = useStore();

  useEffect(() => {
    saveHunt(state.hunt);
  }, [state.hunt]);

  const setMode = (mode: "play" | "build") => {
    store.set((s) => {
      let hunt = s.hunt;
      if (mode === "play") {
        // Build mode may have added/deleted clues, leaving currentIndex stale.
        // Snap it to the first unsolved clue (or past the end if all solved).
        const firstUnsolved = hunt.clues.findIndex((c) => !c.solved);
        const nextIndex = firstUnsolved === -1 ? hunt.clues.length : firstUnsolved;
        const allSolved = firstUnsolved === -1;
        hunt = {
          ...hunt,
          currentIndex: nextIndex,
          // Restart the timer on every entry to Play, unless the hunt is already complete.
          startedAt: allSolved ? hunt.startedAt : Date.now(),
          completedAt: allSolved ? hunt.completedAt : undefined,
        };
      }
      return {
        ...s,
        mode,
        hunt,
        editingClueId: null,
        pendingLocation: null,
        pendingRadius: 80,
        isPlacingClue: false,
        victoryShown: false,
      };
    });
  };

  const resetHunt = () => {
    store.set((s) => ({
      ...s,
      hunt: {
        ...s.hunt,
        currentIndex: 0,
        startedAt: undefined,
        completedAt: undefined,
        clues: s.hunt.clues.map((c) => ({ ...c, solved: false, solvedAt: undefined })),
      },
      victoryShown: false,
    }));
  };

  return (
    <div className={`app-shell${state.isPlacingClue ? " map-placement-cursor" : ""}`}>
      <header className="app-header">
        <h1>Scavenger Hunt</h1>
        <CalciteSegmentedControl
          scale="s"
          value={state.mode}
          onCalciteSegmentedControlChange={(e) => setMode((e.target as HTMLCalciteSegmentedControlElement).value as "play" | "build")}
        >
          <CalciteSegmentedControlItem value="play" checked={state.mode === "play"}>
            Play
          </CalciteSegmentedControlItem>
          <CalciteSegmentedControlItem value="build" checked={state.mode === "build"}>
            Build
          </CalciteSegmentedControlItem>
        </CalciteSegmentedControl>
        {state.mode === "play" && (
          <CalciteButton scale="s" kind="neutral" appearance="outline" onClick={resetHunt}>
            Restart
          </CalciteButton>
        )}
      </header>
      <div className="app-body">
        <MapCanvas>
          <MapEffects />
          {state.mode === "play" ? <PlayPanel /> : null}
          {state.mode === "play" ? <Vignette /> : null}
          {state.mode === "play" ? <Victory /> : null}
        </MapCanvas>
        {state.mode === "build" ? <BuildPanel /> : null}
      </div>
    </div>
  );
}
