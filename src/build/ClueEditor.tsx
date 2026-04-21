import { useEffect, useRef, useState } from "react";
import { CalciteButton } from "@esri/calcite-components-react";
import { store, useStore } from "../store";
import { createClue } from "../hunt/model";
import type { Clue } from "../hunt/model";

export function ClueEditor() {
  const state = useStore();
  const { editingClueId, pendingLocation, pendingRadius, hunt, isPlacingClue } = state;

  const editingClue: Clue | null = editingClueId
    ? hunt.clues.find((c) => c.id === editingClueId) ?? null
    : null;

  // Snapshot the original so Cancel can restore it.
  const originalRef = useRef<Clue | null>(null);
  useEffect(() => {
    originalRef.current = editingClue ? { ...editingClue } : null;
  }, [editingClueId]); // eslint-disable-line react-hooks/exhaustive-deps

  const [text, setText] = useState(editingClue?.text ?? "");
  const [radius, setRadius] = useState(editingClue?.radiusMeters ?? pendingRadius);
  const [minZoom, setMinZoom] = useState(editingClue?.minZoom ?? 17);

  // Live-preview the radius for new clues by syncing pendingRadius.
  useEffect(() => {
    if (!editingClue) {
      store.set((s) => ({ ...s, pendingRadius: radius }));
    } else {
      // Live-update the clue itself so its ring redraws on the map.
      store.set((s) => ({
        ...s,
        hunt: {
          ...s.hunt,
          clues: s.hunt.clues.map((c) =>
            c.id === editingClue.id ? { ...c, radiusMeters: radius, minZoom } : c
          ),
        },
      }));
    }
  }, [radius, minZoom, editingClue?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const save = () => {
    if (editingClue) {
      store.set((s) => ({
        ...s,
        hunt: {
          ...s.hunt,
          clues: s.hunt.clues.map((c) =>
            c.id === editingClue.id ? { ...c, text, radiusMeters: radius, minZoom } : c
          ),
        },
        editingClueId: null,
      }));
      return;
    }
    if (!pendingLocation) return;
    const newClue = createClue(pendingLocation, { text, radiusMeters: radius, minZoom });
    store.set((s) => ({
      ...s,
      hunt: { ...s.hunt, clues: [...s.hunt.clues, newClue] },
      pendingLocation: null,
      isPlacingClue: false,
    }));
  };

  const cancel = () => {
    if (editingClue && originalRef.current) {
      const original = originalRef.current;
      store.set((s) => ({
        ...s,
        hunt: {
          ...s.hunt,
          clues: s.hunt.clues.map((c) => (c.id === original.id ? original : c)),
        },
        editingClueId: null,
      }));
      return;
    }
    store.set((s) => ({
      ...s,
      pendingLocation: null,
      isPlacingClue: false,
    }));
  };

  const canSave = text.trim().length > 0;

  const startMovePin = () => {
    store.set((s) => ({ ...s, isPlacingClue: true }));
  };

  const cancelMovePin = () => {
    store.set((s) => ({ ...s, isPlacingClue: false }));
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
        />
      </div>

      {editingClue ? (
        isPlacingClue ? (
          <div className="placement-hint" style={{ margin: 0 }}>
            Click the map to move the pin
            <div style={{ marginTop: 8 }}>
              <CalciteButton
                scale="s"
                kind="neutral"
                appearance="outline"
                onClick={cancelMovePin}
              >
                Cancel move
              </CalciteButton>
            </div>
          </div>
        ) : (
          <div>
            <CalciteButton
              scale="s"
              kind="neutral"
              appearance="outline"
              iconStart="pin"
              onClick={startMovePin}
            >
              Move pin
            </CalciteButton>
          </div>
        )
      ) : null}

      <div>
        <label htmlFor="clue-radius">
          Reveal radius
          <div className="field-help">
            How close to the pin the player must center the map to solve the clue.
          </div>
        </label>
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
        <label htmlFor="clue-zoom">
          Required zoom level
          <div className="field-help">
            The player must be zoomed in at least this far before the clue can be
            solved. Higher numbers = more zoomed in (12 ≈ city, 20 ≈ building).
          </div>
        </label>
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
          <span className="slider-value">{minZoom} / 20</span>
        </div>
      </div>

      <div className="actions">
        <CalciteButton scale="s" kind="neutral" appearance="outline" onClick={cancel}>
          Cancel
        </CalciteButton>
        <CalciteButton scale="s" kind="brand" disabled={!canSave} onClick={save}>
          Save
        </CalciteButton>
      </div>
    </div>
  );
}
