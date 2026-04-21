import { CalciteButton } from "@esri/calcite-components-react";
import { store, useStore } from "../store";
import { ClueList } from "./ClueList";
import { ClueEditor } from "./ClueEditor";
import { STARTER_HUNT } from "../hunt/starter";

export function BuildPanel() {
  const state = useStore();
  const { hunt, isPlacingClue, pendingLocation, editingClueId } = state;

  const isEditing = pendingLocation !== null || editingClueId !== null;

  const startPlacement = () => {
    store.set((s) => ({
      ...s,
      isPlacingClue: true,
      editingClueId: null,
      pendingLocation: null,
      pendingRadius: 80,
    }));
  };

  const cancelPlacement = () => {
    store.set((s) => ({ ...s, isPlacingClue: false }));
  };

  const setHuntName = (name: string) => {
    store.set((s) => ({ ...s, hunt: { ...s.hunt, name } }));
  };

  const resetToStarter = () => {
    if (!confirm("Replace this hunt with the starter hunt?")) return;
    store.set((s) => ({
      ...s,
      hunt: JSON.parse(JSON.stringify(STARTER_HUNT)),
      editingClueId: null,
      pendingLocation: null,
      isPlacingClue: false,
    }));
  };

  return (
    <aside className="build-panel">
      <div className="build-panel-section">
        <h2>Hunt</h2>
        <input
          type="text"
          value={hunt.name}
          onChange={(e) => setHuntName(e.target.value)}
          placeholder="Hunt name"
          style={{
            width: "100%",
            padding: "8px",
            border: "1px solid #cbd5e1",
            borderRadius: 4,
            font: "inherit",
            boxSizing: "border-box",
          }}
        />
      </div>

      {isEditing ? (
        <div className="build-panel-section">
          <h2>{editingClueId ? "Edit clue" : "New clue"}</h2>
          <ClueEditor />
        </div>
      ) : (
        <div className="build-panel-section">
          <h2>Clues ({hunt.clues.length})</h2>
          {isPlacingClue ? (
            <>
              <div className="placement-hint">Click the map to drop a clue</div>
              <div style={{ display: "flex", justifyContent: "center" }}>
                <CalciteButton scale="s" kind="neutral" appearance="outline" onClick={cancelPlacement}>
                  Cancel
                </CalciteButton>
              </div>
            </>
          ) : (
            <div style={{ marginBottom: 12, display: "flex", justifyContent: "center" }}>
              <CalciteButton scale="s" kind="brand" iconStart="plus" onClick={startPlacement}>
                Add clue
              </CalciteButton>
            </div>
          )}
          <ClueList />
        </div>
      )}

      <div className="build-panel-section" style={{ marginTop: "auto" }}>
        <CalciteButton
          scale="s"
          kind="danger"
          appearance="outline"
          width="full"
          onClick={resetToStarter}
        >
          Reset to starter hunt
        </CalciteButton>
      </div>
    </aside>
  );
}
