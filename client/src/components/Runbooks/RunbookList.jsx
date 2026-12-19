import { Trash2, Edit3 } from 'lucide-react';
import { EmptyState } from '../Common/EmptyState.jsx';

export function RunbookList({ runbooks, onEdit, onDelete, onCreateClick }) {
  if (runbooks.length === 0) {
    return (
      <EmptyState
        title="No runbooks found"
        description="Document repeatable remediation steps so on-call engineers can resolve incidents faster."
        action={
          <button className="btn btn-primary" onClick={onCreateClick}>
            Create Runbook
          </button>
        }
      />
    );
  }

  return (
    <div className="card-grid">
      {runbooks.map((rb) => (
        <div key={rb._id} className="card">
          <div className="card-header">
            <div>
              <h3 style={{ fontSize: '1rem', fontWeight: 600 }}>{rb.title}</h3>
              <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                {rb.category}
                {rb.serviceId?.name ? ` • ${rb.serviceId.name}` : ''}
              </span>
            </div>
            <span className="badge badge-neutral">{rb.steps.length} steps</span>
          </div>

          <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>{rb.summary}</p>

          <ol className="steps-list">
            {rb.steps.slice(0, 3).map((step, i) => (
              <li key={i}>{step}</li>
            ))}
            {rb.steps.length > 3 && (
              <li style={{ color: 'var(--text-muted)' }}>
                +{rb.steps.length - 3} more step(s)
              </li>
            )}
          </ol>

          <div className="card-actions">
            <button className="btn btn-sm" onClick={() => onEdit(rb)}>
              <Edit3 size={14} /> Edit
            </button>
            <button className="btn btn-sm btn-danger" onClick={() => onDelete(rb._id)}>
              <Trash2 size={14} /> Delete
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
