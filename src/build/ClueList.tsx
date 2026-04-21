import { CalciteButton } from "@esri/calcite-components-react";
import { store, useStore } from "../store";
import type { Clue } from "../hunt/model";

export function ClueList() {
  const state = useStore();
  const { clues } = state.hunt;

  if (clues.length === 0) {
    return <div className="empty-state">No clues yet. Click “Add clue” to start.</div>;
  }

  const editClue = (clue: Clue) => {
    store.set((s) => ({
      ...s,
      editingClueId: clue.id,
      pendingLocation: null,
      pendingRadius: clue.radiusMeters,
      isPlacingClue: false,
    }));
  };

  const deleteClue = (clue: Clue) => {
    if (!confirm(`Delete clue ${clue.text ? `“${clue.text}”` : ""}?`)) return;
    store.set((s) => ({
      ...s,
      hunt: { ...s.hunt, clues: s.hunt.clues.filter((c) => c.id !== clue.id) },
    }));
  };

  return (
    <ol className="clue-list" style={{ listStyle: "none", padding: 0, margin: 0 }}>
      {clues.map((clue, idx) => (
        <li key={clue.id} className="clue-card">
          <div className="clue-card-number">{idx + 1}</div>
          <div className="clue-card-body">
            <p className="clue-card-text">
              {clue.text || <em style={{ color: "#94a3b8" }}>(no text)</em>}
            </p>
            <div className="clue-card-meta">
              radius {clue.radiusMeters} m · zoom ≥ {clue.minZoom}
            </div>
          </div>
          <div className="clue-card-actions">
            <CalciteButton
              scale="s"
              kind="neutral"
              appearance="transparent"
              iconStart="pencil"
              label="Edit"
              onClick={() => editClue(clue)}
            />
            <CalciteButton
              scale="s"
              kind="danger"
              appearance="transparent"
              iconStart="trash"
              label="Delete"
              onClick={() => deleteClue(clue)}
            />
          </div>
        </li>
      ))}
    </ol>
  );
}
