import { StatusBadge } from '../Common/StatusBadge.jsx';
import { EmptyState } from '../Common/EmptyState.jsx';

function formatRelative(dateStr) {
  const diffMins = Math.max(0, Math.round((Date.now() - new Date(dateStr).getTime()) / 60000));
  if (diffMins < 60) return `${diffMins}m ago`;
  const diffHours = Math.round(diffMins / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  return `${Math.round(diffHours / 24)}d ago`;
}

export function IncidentList({ incidents, onSelectIncident, onCreateClick }) {
  if (incidents.length === 0) {
    return (
      <EmptyState
        title="No matching incidents"
        description="No incidents match the current filters, or all systems are running smoothly."
        action={
          <button className="btn btn-primary" onClick={onCreateClick}>
            Report Incident
          </button>
        }
      />
    );
  }

  return (
    <div className="panel">
      {incidents.map((incident) => (
        <div
          key={incident._id}
          className="list-row"
          onClick={() => onSelectIncident(incident)}
        >
          <div style={{ minWidth: 0, flex: 1 }}>
            <div className="list-title">{incident.title}</div>
            <div className="list-desc">{incident.description}</div>
            <div className="meta-row">
              <span>Service: {incident.serviceId?.name || 'Unknown'}</span>
              <span>•</span>
              <span>Owner: {incident.assignee || 'Unassigned'}</span>
              <span>•</span>
              <span>Updated {formatRelative(incident.updatedAt)}</span>
              {incident.runbookId && (
                <>
                  <span>•</span>
                  <span style={{ color: 'var(--accent)' }}>
                    Runbook: {incident.runbookId.title}
                  </span>
                </>
              )}
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
            <StatusBadge value={incident.severity} />
            <StatusBadge value={incident.status} />
          </div>
        </div>
      ))}
    </div>
  );
}
