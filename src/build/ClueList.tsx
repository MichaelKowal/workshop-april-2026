import { CalciteButton } from "@esri/calcite-components-react";
import type { Clue } from "../hunt/model";
import { store } from "../store";

type Props = {
  clues: Clue[];
  editingClueId: string | null;
};

export function ClueList({ clues, editingClueId }: Props) {
  if (clues.length === 0) {
    return <div className="empty-state">No clues yet. Click "Add clue" to place your first one.</div>;
  }

  const startEdit = (id: string) => {
    store.set((s) => ({ ...s, editingClueId: id, pendingLocation: null, isPlacingClue: false }));
  };

  const remove = (id: string) => {
    store.set((s) => ({
      ...s,
      hunt: { ...s.hunt, clues: s.hunt.clues.filter((c) => c.id !== id) },
      editingClueId: s.editingClueId === id ? null : s.editingClueId,
    }));
  };

  return (
    <div className="clue-list">
      {clues.map((clue, idx) => (
        <div key={clue.id} className="clue-card">
          <div className="clue-card-number">{idx + 1}</div>
          <div className="clue-card-body">
            <p className="clue-card-text">{clue.text || <em style={{ color: "#94a3b8" }}>(no text)</em>}</p>
            <div className="clue-card-meta">
              {clue.radiusMeters} m · zoom {clue.minZoom} · {clue.location.lat.toFixed(4)}, {clue.location.lon.toFixed(4)}
            </div>
          </div>
          <div className="clue-card-actions">
            <CalciteButton
              scale="s"
              kind="neutral"
              appearance="outline"
              iconStart="pencil"
              onClick={() => startEdit(clue.id)}
              disabled={editingClueId === clue.id || undefined}
              label="Edit"
            />
            <CalciteButton
              scale="s"
              kind="danger"
              appearance="outline"
              iconStart="trash"
              onClick={() => remove(clue.id)}
              label="Delete"
            />
          </div>
        </div>
      ))}
    </div>
  );
}
