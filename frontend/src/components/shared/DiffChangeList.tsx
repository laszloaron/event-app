import "./shared.css";

export interface DiffItem {
  field: string;
  old: string;
  new: string;
}

/** Shared old -> new change diff block reused by Inbox (US-22) and Audit Log (US-17). */
export function DiffChangeList({ changes }: { changes: DiffItem[] }) {
  if (changes.length === 0) return null;
  return (
    <div className="em-diff-box">
      {changes.map((change, idx) => (
        <div key={`${change.field}-${idx}`} className="em-diff-row">
          <span className="em-diff-field">{change.field}:</span>
          <span className="em-diff-old">{change.old}</span>
          <span aria-hidden="true">→</span>
          <span className="em-diff-new">{change.new}</span>
        </div>
      ))}
    </div>
  );
}
