import { useEffect } from "react";
import { CalciteButton } from "@esri/calcite-components-react";
import { store, useStore } from "../store";
import { useMapRequired } from "../map/MapView";
import { isHuntComplete } from "../hunt/model";
import { toMercator } from "../map/distance";
import Extent from "@arcgis/core/geometry/Extent";

export function Victory() {
  const state = useStore();
  const { view } = useMapRequired();
  const done = isHuntComplete(state.hunt);
  const shown = state.victoryShown;

  useEffect(() => {
    if (!done || !shown) return;
    const merc = state.hunt.clues.map((c) => toMercator(c.location));
    if (merc.length === 0) return;
    const xs = merc.map((p) => p.x);
    const ys = merc.map((p) => p.y);
    const extent = new Extent({
      xmin: Math.min(...xs),
      xmax: Math.max(...xs),
      ymin: Math.min(...ys),
      ymax: Math.max(...ys),
      spatialReference: merc[0].spatialReference,
    });
    const t = setTimeout(() => {
      view.goTo(extent.expand(1.4)).catch(() => {});
    }, 600);
    return () => clearTimeout(t);
  }, [done, shown, view, state.hunt.clues]);

  if (!done || !shown) return null;

  const total = state.hunt.completedAt && state.hunt.startedAt
    ? state.hunt.completedAt - state.hunt.startedAt
    : 0;

  const perClue = computePerClueTimes(state.hunt.startedAt, state.hunt.clues);

  const playAgain = () => {
    store.set((s) => ({
      ...s,
      hunt: {
        ...s.hunt,
        currentIndex: 0,
        startedAt: Date.now(),
        completedAt: undefined,
        clues: s.hunt.clues.map((c) => ({ ...c, solved: false, solvedAt: undefined })),
      },
      victoryShown: false,
    }));
  };

  const dismiss = () => {
    store.set((s) => ({ ...s, victoryShown: false }));
  };

  return (
    <div className="victory-modal" role="dialog" aria-modal="true">
      <h2>🏁 {state.hunt.name}</h2>
      <p className="subtitle">Complete!</p>
      <div className="total-time">{formatMs(total)}</div>
      <div className="per-clue">
        {perClue.map((row) => (
          <div key={row.id} className="per-clue-row">
            <span className="label">{row.label}</span>
            <span className="value">{formatMs(row.ms)}</span>
          </div>
        ))}
      </div>
      <div style={{ display: "flex", gap: 8, justifyContent: "center", marginTop: 16 }}>
        <CalciteButton kind="neutral" appearance="outline" onClick={dismiss}>
          Close
        </CalciteButton>
        <CalciteButton kind="brand" onClick={playAgain}>
          Play again
        </CalciteButton>
      </div>
    </div>
  );
}

function computePerClueTimes(
  startedAt: number | undefined,
  clues: { id: string; text: string; solvedAt?: number }[]
) {
  const rows: { id: string; label: string; ms: number }[] = [];
  let prev = startedAt ?? 0;
  clues.forEach((c, idx) => {
    const solvedAt = c.solvedAt ?? prev;
    const ms = solvedAt - prev;
    const label = c.text ? `${idx + 1}. ${truncate(c.text, 36)}` : `Clue ${idx + 1}`;
    rows.push({ id: c.id, label, ms });
    prev = solvedAt;
  });
  return rows;
}

function truncate(s: string, n: number): string {
  return s.length > n ? s.slice(0, n - 1) + "…" : s;
}

function formatMs(ms: number): string {
  if (ms <= 0) return "0:00";
  const totalSec = Math.round(ms / 1000);
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}
