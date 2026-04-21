import { useState } from "react";
import { CalciteButton, CalciteInput } from "@esri/calcite-components-react";
import { store, useStore } from "./../store";
import { clearHunt } from "../hunt/persist";
import { STARTER_HUNT } from "../hunt/starter";
import { ClueList } from "./ClueList";
import { ClueEditor } from "./ClueEditor";

export function BuildPanel() {
  const state = useStore();
  const { hunt, editingClueId, pendingLocation, isPlacingClue } = state;
  const [nameDraft, setNameDraft] = useState(hunt.name);

  const editingClue = editingClueId ? hunt.clues.find((c) => c.id === editingClueId) ?? null : null;
  const editorLocation = pendingLocation ?? editingClue?.location ?? null;

  const startPlacement = () => {
    store.set((s) => ({ ...s, isPlacingClue: true, editingClueId: null, pendingLocation: null }));
  };

  const cancelPlacement = () => {
    store.set((s) => ({ ...s, isPlacingClue: false, pendingLocation: null, editingClueId: null, pendingRadius: 80 }));
  };

  const commitName = () => {
    const trimmed = nameDraft.trim() || "Untitled Hunt";
    store.set((s) => ({ ...s, hunt: { ...s.hunt, name: trimmed } }));
    setNameDraft(trimmed);
  };

  const resetToStarter = () => {
    clearHunt();
    store.set((s) => ({
      ...s,
      hunt: JSON.parse(JSON.stringify(STARTER_HUNT)),
      editingClueId: null,
      pendingLocation: null,
      pendingRadius: 80,
      isPlacingClue: false,
    }));
    setNameDraft(STARTER_HUNT.name);
  };

  return (
    <aside className="build-panel">
      <div className="build-panel-section">
        <h2>Hunt</h2>
        <CalciteInput
          scale="s"
          value={nameDraft}
          placeholder="Hunt name"
          onCalciteInputInput={(e) => setNameDraft((e.target as HTMLCalciteInputElement).value)}
          onCalciteInputChange={commitName}
          onBlur={commitName}
        />
      </div>

      <div className="build-panel-section">
        <h2>Clues ({hunt.clues.length})</h2>

        {editorLocation && (editingClue || pendingLocation) ? (
          <ClueEditor
            location={editorLocation}
            existing={editingClue}
            onClose={() => {}}
          />
        ) : isPlacingClue ? (
          <>
            <div className="placement-hint">Click the map to place your clue</div>
            <CalciteButton scale="s" kind="neutral" appearance="outline" width="full" onClick={cancelPlacement}>
              Cancel
            </CalciteButton>
          </>
        ) : (
          <CalciteButton scale="s" kind="brand" iconStart="plus" width="full" onClick={startPlacement}>
            Add clue
          </CalciteButton>
        )}
      </div>

      <div className="build-panel-section" style={{ flex: 1 }}>
        <ClueList clues={hunt.clues} editingClueId={editingClueId} />
      </div>

      <div className="build-panel-section">
        <CalciteButton scale="s" kind="danger" appearance="outline" width="full" onClick={resetToStarter}>
          Reset to starter
        </CalciteButton>
      </div>
    </aside>
  );
}
