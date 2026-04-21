import { useEffect } from "react";
import * as reactiveUtils from "@arcgis/core/core/reactiveUtils";
import Point from "@arcgis/core/geometry/Point";
import * as webMercatorUtils from "@arcgis/core/geometry/support/webMercatorUtils";
import Extent from "@arcgis/core/geometry/Extent";
import confetti from "canvas-confetti";
import { store, useStore } from "../store";
import { useMapRequired } from "./MapView";
import {
  makePendingMarker,
  makeRadiusRing,
  makeCluePin,
  makeCluePinLabel,
  makeSolvedPin,
  makeSolvedPinCheck,
  makeVictoryPolyline,
} from "./graphics";
import { distanceToClueMeters, extentHalfMeters, toMercator } from "./distance";
import { activeClue, isHuntComplete } from "../hunt/model";

const ZOOM_FORGIVENESS = 0.05;

export function MapEffects() {
  const { view, graphicsLayer, ringLayer, solvedLayer, victoryLayer } = useMapRequired();
  const state = useStore();
  const { mode, hunt, pendingLocation, pendingRadius, editingClueId } = state;

  // Map click handler — only in build mode during placement
  useEffect(() => {
    const handler = view.on("click", (event) => {
      const s = store.get();
      if (s.mode !== "build") return;
      if (!s.isPlacingClue && !s.editingClueId) return;
      if (!event.mapPoint) return;

      const wgs = webMercatorUtils.webMercatorToGeographic(event.mapPoint) as Point;
      const loc = { lat: wgs.latitude!, lon: wgs.longitude! };

      if (s.editingClueId && s.isPlacingClue) {
        // Relocating an existing clue
        const id = s.editingClueId;
        store.set((prev) => ({
          ...prev,
          hunt: {
            ...prev.hunt,
            clues: prev.hunt.clues.map((c) => (c.id === id ? { ...c, location: loc } : c)),
          },
          isPlacingClue: false,
        }));
      } else if (s.isPlacingClue) {
        store.set((prev) => ({
          ...prev,
          pendingLocation: loc,
          isPlacingClue: false,
        }));
      }
    });
    return () => handler.remove();
  }, [view]);

  // Build-mode graphics: rings + numbered pins for every saved clue
  useEffect(() => {
    ringLayer.removeAll();
    graphicsLayer.removeAll();

    if (mode !== "build") return;

    hunt.clues.forEach((clue, idx) => {
      ringLayer.add(makeRadiusRing(clue.location, clue.radiusMeters, clue.id));
      graphicsLayer.add(makeCluePin(clue, idx));
      graphicsLayer.add(makeCluePinLabel(clue, idx));
    });

    if (pendingLocation) {
      graphicsLayer.add(makePendingMarker(pendingLocation));
      ringLayer.add(makeRadiusRing(pendingLocation, pendingRadius, "pending-preview"));
    }
  }, [mode, hunt, pendingLocation, pendingRadius, editingClueId, graphicsLayer, ringLayer]);

  // Play-mode graphics: solved-pin trail only
  useEffect(() => {
    solvedLayer.removeAll();
    if (mode !== "play") return;

    hunt.clues.forEach((clue) => {
      if (clue.solved) {
        solvedLayer.add(makeSolvedPin(clue));
        solvedLayer.add(makeSolvedPinCheck(clue));
      }
    });
  }, [mode, hunt, solvedLayer]);

  // Victory polyline
  useEffect(() => {
    victoryLayer.removeAll();
    if (mode !== "play") return;
    if (!isHuntComplete(hunt)) return;

    victoryLayer.add(makeVictoryPolyline(hunt.clues.map((c) => c.location)));
  }, [mode, hunt, victoryLayer]);

  // On entering Play mode, stamp startedAt and zoom to overview
  useEffect(() => {
    if (mode !== "play") return;
    if (hunt.clues.length === 0) return;

    store.set((s) => {
      if (s.hunt.startedAt || s.hunt.clues.some((c) => c.solved)) return s;
      return { ...s, hunt: { ...s.hunt, startedAt: Date.now() } };
    });

    const extent = extentOfClues(hunt.clues.map((c) => c.location));
    if (extent) {
      view.goTo(extent.expand(1.3)).catch(() => {});
    }
  }, [mode, view]); // eslint-disable-line react-hooks/exhaustive-deps

  // Stationary handler — vignette + solve detection
  useEffect(() => {
    if (mode !== "play") return;

    const handle = reactiveUtils.when(
      () => view.stationary,
      () => updateStationary(),
      { initial: true }
    );

    function updateStationary() {
      const s = store.get();
      if (s.mode !== "play") return;
      const clue = activeClue(s.hunt);
      if (!clue || clue.solved) {
        clearVignette();
        return;
      }
      if (!view.extent) return;

      const distance = distanceToClueMeters(view, clue.location);
      const half = extentHalfMeters(view);
      const normalized = Math.min(1, distance / half);
      const closeness = 1 - normalized;
      const zoomShort = distance < clue.radiusMeters && view.zoom < clue.minZoom - ZOOM_FORGIVENESS;
      const effective = zoomShort ? Math.min(closeness, 0.55) : closeness;

      // hue: 0 = red (hot/close), 210 = blue (cold/far)
      const hue = 210 * effective;
      const intensity = 0.25 + 0.55 * effective;

      document.documentElement.style.setProperty("--vignette-hue", String(hue));
      document.documentElement.style.setProperty("--vignette-intensity", String(intensity));

      // Solve check
      if (distance <= clue.radiusMeters && view.zoom >= clue.minZoom - ZOOM_FORGIVENESS) {
        handleSolve(clue.id);
      }
    }

    return () => handle.remove();
  }, [mode, view, hunt.currentIndex]); // re-bind when active clue changes

  // Clear vignette on mode change
  useEffect(() => {
    if (mode !== "play") {
      clearVignette();
    }
  }, [mode]);

  return null;
}

function clearVignette() {
  document.documentElement.style.setProperty("--vignette-intensity", "0");
  document.documentElement.style.setProperty("--vignette-hue", "210");
}

function handleSolve(clueId: string) {
  const s = store.get();
  const clue = s.hunt.clues.find((c) => c.id === clueId);
  if (!clue || clue.solved) return;

  const now = Date.now();

  store.set((prev) => {
    const clues = prev.hunt.clues.map((c) => (c.id === clueId ? { ...c, solved: true, solvedAt: now } : c));
    const nextIndex = clues.findIndex((c) => !c.solved);
    const allDone = nextIndex === -1;
    return {
      ...prev,
      hunt: {
        ...prev.hunt,
        clues,
        currentIndex: allDone ? clues.length : nextIndex,
        completedAt: allDone ? now : prev.hunt.completedAt,
      },
      victoryShown: allDone ? true : prev.victoryShown,
    };
  });

  confetti({ particleCount: 160, spread: 90, origin: { y: 0.55 } });

  // If hunt just completed, fire a bigger celebration
  const after = store.get();
  if (isHuntComplete(after.hunt)) {
    setTimeout(() => {
      confetti({ particleCount: 260, spread: 110, startVelocity: 45, origin: { y: 0.6 } });
    }, 350);
  }
}

function extentOfClues(points: { lat: number; lon: number }[]): Extent | null {
  if (points.length === 0) return null;
  if (points.length === 1) {
    const p = toMercator(points[0]);
    return new Extent({
      xmin: p.x - 500,
      xmax: p.x + 500,
      ymin: p.y - 500,
      ymax: p.y + 500,
      spatialReference: p.spatialReference,
    });
  }
  const merc = points.map((p) => toMercator(p));
  const xs = merc.map((p) => p.x);
  const ys = merc.map((p) => p.y);
  return new Extent({
    xmin: Math.min(...xs),
    xmax: Math.max(...xs),
    ymin: Math.min(...ys),
    ymax: Math.max(...ys),
    spatialReference: merc[0].spatialReference,
  });
}
