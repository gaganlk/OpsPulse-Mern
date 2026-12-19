import { useState } from 'react';
import { Trash2, X } from 'lucide-react';
import { StatusBadge } from '../Common/StatusBadge.jsx';

export function IncidentDetailDrawer({
  incident,
  runbooks,
  onClose,
  onUpdate,
  onAddNote,
  onDelete,
}) {
  const [status, setStatus] = useState(incident.status);
  const [rootCause, setRootCause] = useState(incident.rootCause || '');
  const [runbookId, setRunbookId] = useState(incident.runbookId?._id || '');
  const [noteMessage, setNoteMessage] = useState('');
  const [author, setAuthor] = useState(incident.assignee || 'On-Call Engineer');
  const [saving, setSaving] = useState(false);

  const handleSaveChanges = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onUpdate(incident._id, {
        status,
        rootCause,
        runbookId: runbookId || null,
        author,
      });
    } finally {
      setSaving(false);
    }
  };

  const handleAddTimelineNote = async (e) => {
    e.preventDefault();
    if (!noteMessage.trim()) return;
    setSaving(true);
    try {
      await onAddNote(incident._id, { message: noteMessage.trim(), author });
      setNoteMessage('');
    } finally {
      setSaving(false);
    }
  };

  const linkedRunbook =
    runbooks.find((r) => r._id === (incident.runbookId?._id || runbookId)) ||
    incident.runbookId;

  return (
    <div className="drawer-backdrop" onClick={onClose}>
      <div className="drawer" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header" style={{ marginBottom: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <StatusBadge value={incident.severity} />
            <StatusBadge value={incident.status} />
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button
              className="btn btn-sm btn-danger"
              onClick={() => onDelete(incident._id)}
              title="Delete incident"
            >
              <Trash2 size={15} />
            </button>
            <button className="btn btn-sm" onClick={onClose} aria-label="Close drawer">
              <X size={16} />
            </button>
          </div>
        </div>

        <div>
          <h2 style={{ fontSize: '1.15rem', marginBottom: 6 }}>{incident.title}</h2>
          <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>{incident.description}</p>
          <div className="meta-row" style={{ marginTop: 10 }}>
            <span>Service: {incident.serviceId?.name || 'Unknown'}</span>
            <span>•</span>
            <span>Assignee: {incident.assignee}</span>
          </div>
        </div>

        <form className="card" onSubmit={handleSaveChanges}>
          <strong style={{ fontSize: '0.9rem' }}>Response Workflow & Root Cause</strong>
          <div className="form-row-2">
            <div className="field">
              <label>Status</label>
              <select
                className="select"
                value={status}
                onChange={(e) => setStatus(e.target.value)}
              >
                <option value="open">Open</option>
                <option value="investigating">Investigating</option>
                <option value="mitigated">Mitigated</option>
                <option value="resolved">Resolved</option>
              </select>
            </div>
            <div className="field">
              <label>Linked Runbook</label>
              <select
                className="select"
                value={runbookId}
                onChange={(e) => setRunbookId(e.target.value)}
              >
                <option value="">None</option>
                {runbooks.map((rb) => (
                  <option key={rb._id} value={rb._id}>
                    {rb.title}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="field">
            <label>Root Cause Summary</label>
            <textarea
              className="textarea"
              placeholder="Document the root cause or mitigation details..."
              value={rootCause}
              onChange={(e) => setRootCause(e.target.value)}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button type="submit" className="btn btn-primary btn-sm" disabled={saving}>
              {saving ? 'Saving...' : 'Save Workflow Update'}
            </button>
          </div>
        </form>

        {linkedRunbook?.steps?.length > 0 && (
          <div className="card">
            <strong style={{ fontSize: '0.9rem', color: 'var(--accent)' }}>
              Runbook Checklist: {linkedRunbook.title}
            </strong>
            <ol className="steps-list">
              {linkedRunbook.steps.map((step, idx) => (
                <li key={idx}>{step}</li>
              ))}
            </ol>
          </div>
        )}

        <div className="card">
          <strong style={{ fontSize: '0.9rem' }}>Incident Timeline</strong>
          <div className="timeline">
            {(incident.timeline || [])
              .slice()
              .reverse()
              .map((entry, idx) => (
                <div key={entry._id || idx} className="timeline-item">
                  <div style={{ fontSize: '0.86rem' }}>{entry.message}</div>
                  <div className="meta-row">
                    <span>{entry.author}</span>
                    <span>•</span>
                    <span>{entry.statusAtTime}</span>
                    <span>•</span>
                    <span>{new Date(entry.createdAt).toLocaleString()}</span>
                  </div>
                </div>
              ))}
          </div>

          <form className="form-grid" onSubmit={handleAddTimelineNote}>
            <div className="form-row-2">
              <input
                className="input"
                placeholder="Author"
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
              />
              <input
                className="input"
                placeholder="Add investigation update..."
                value={noteMessage}
                onChange={(e) => setNoteMessage(e.target.value)}
              />
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button
                type="submit"
                className="btn btn-sm"
                disabled={saving || noteMessage.trim().length < 2}
              >
                Post Timeline Update
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
