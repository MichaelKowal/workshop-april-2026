import { useEffect, useState } from "react";
import * as reactiveUtils from "@arcgis/core/core/reactiveUtils";
import { useStore } from "../store";
import { useMapRequired } from "../map/MapView";
import { activeClue, isHuntComplete } from "../hunt/model";
import { distanceToClueMeters } from "../map/distance";

export function PlayPanel() {
  const state = useStore();
  const { view } = useMapRequired();
  const [distance, setDistance] = useState<number | null>(null);

  const clue = activeClue(state.hunt);
  const done = isHuntComplete(state.hunt);

  useEffect(() => {
    if (!clue || done) {
      setDistance(null);
      return;
    }
    const handle = reactiveUtils.when(
      () => view.stationary,
      () => {
        setDistance(distanceToClueMeters(view, clue.location));
      },
      { initial: true }
    );
    return () => handle.remove();
  }, [view, clue?.id, done]);

  if (done) return null;
  if (!clue) return null;

  const zoomShort = distance !== null && distance < clue.radiusMeters && view.zoom < clue.minZoom - 0.05;

  return (
    <div className="play-banner">
      <div className="play-banner-header">
        Clue {state.hunt.currentIndex + 1} of {state.hunt.clues.length}
      </div>
      <p className="play-banner-text">{clue.text}</p>
      <div className="progress-dots" aria-label="progress">
        {state.hunt.clues.map((c, idx) => (
          <span
            key={c.id}
            className={`dot ${c.solved ? "solved" : idx === state.hunt.currentIndex ? "active" : ""}`}
          />
        ))}
      </div>
      <div className="play-banner-footer">
        <span>{formatDistance(distance)}</span>
        {zoomShort ? <span className="zoom-hint">zoom closer</span> : <span>&nbsp;</span>}
      </div>
    </div>
  );
}

function formatDistance(d: number | null): string {
  if (d === null || !isFinite(d)) return "—";
  if (d >= 1000) return `${(d / 1000).toFixed(2)} km away`;
  return `${Math.round(d)} m away`;
}
