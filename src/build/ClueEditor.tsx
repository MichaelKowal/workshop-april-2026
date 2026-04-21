import { useEffect, useState } from "react";
import { CalciteButton } from "@esri/calcite-components-react";
import type { Clue, LatLng } from "../hunt/model";
import { createClue } from "../hunt/model";
import { store } from "../store";

type Props = {
  location: LatLng;
  existing: Clue | null;
  onClose: () => void;
};

export function ClueEditor({ location, existing, onClose }: Props) {
  const [text, setText] = useState(existing?.text ?? "");
  const [radius, setRadius] = useState(existing?.radiusMeters ?? 80);
  const [minZoom, setMinZoom] = useState(existing?.minZoom ?? 17);

  // Live preview: for existing clues mutate in-place; for new clues track pendingRadius
  useEffect(() => {
    if (existing) {
      store.set((s) => ({
        ...s,
        hunt: {
          ...s.hunt,
          clues: s.hunt.clues.map((c) =>
            c.id === existing.id ? { ...c, radiusMeters: radius, minZoom } : c
          ),
        },
      }));
    } else {
      store.set((s) => ({ ...s, pendingRadius: radius }));
    }
  }, [radius, minZoom, existing]);

  const save = () => {
    const trimmed = text.trim();
    if (!trimmed) return;

    if (existing) {
      store.set((s) => ({
        ...s,
        hunt: {
          ...s.hunt,
          clues: s.hunt.clues.map((c) =>
            c.id === existing.id
              ? { ...c, text: trimmed, radiusMeters: radius, minZoom, location }
              : c
          ),
        },
        editingClueId: null,
        pendingLocation: null,
      }));
    } else {
      const clue = createClue(location, { text: trimmed, radiusMeters: radius, minZoom });
      store.set((s) => ({
        ...s,
        hunt: { ...s.hunt, clues: [...s.hunt.clues, clue] },
        pendingLocation: null,
        pendingRadius: 80,
      }));
    }
    onClose();
  };

  const cancel = () => {
    store.set((s) => ({ ...s, editingClueId: null, pendingLocation: null, pendingRadius: 80 }));
    onClose();
  };

  return (
    <div className="clue-editor">
      <div>
        <label htmlFor="clue-text">Riddle</label>
        <textarea
          id="clue-text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="e.g. Where metal sea birds touch glass water."
          autoFocus
        />
      </div>

      <div>
        <label htmlFor="clue-radius">Reveal radius</label>
        <div className="slider-row">
          <input
            id="clue-radius"
            type="range"
            min={10}
            max={500}
            step={10}
            value={radius}
            onChange={(e) => setRadius(Number(e.target.value))}
          />
          <span className="slider-value">{radius} m</span>
        </div>
      </div>

      <div>
        <label htmlFor="clue-zoom">Required zoom</label>
        <div className="slider-row">
          <input
            id="clue-zoom"
            type="range"
            min={12}
            max={20}
            step={1}
            value={minZoom}
            onChange={(e) => setMinZoom(Number(e.target.value))}
          />
          <span className="slider-value">Level {minZoom}</span>
        </div>
      </div>

      <div className="actions">
        <CalciteButton scale="s" kind="neutral" appearance="outline" onClick={cancel}>
          Cancel
        </CalciteButton>
        <CalciteButton scale="s" kind="brand" onClick={save} disabled={!text.trim() || undefined}>
          {existing ? "Update" : "Save clue"}
        </CalciteButton>
      </div>
    </div>
  );
}
