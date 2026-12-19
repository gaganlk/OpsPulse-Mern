import { Trash2, Edit3 } from 'lucide-react';
import { StatusBadge } from '../Common/StatusBadge.jsx';
import { EmptyState } from '../Common/EmptyState.jsx';

export function ServiceGrid({ services, onEdit, onDelete, onCreateClick }) {
  if (services.length === 0) {
    return (
      <EmptyState
        title="No services registered"
        description="Register your cloud microservices and infrastructure endpoints to track health and incidents."
        action={
          <button className="btn btn-primary" onClick={onCreateClick}>
            Register Service
          </button>
        }
      />
    );
  }

  return (
    <div className="card-grid">
      {services.map((service) => (
        <div key={service._id} className="card">
          <div className="card-header">
            <div>
              <h3 style={{ fontSize: '1rem', fontWeight: 600 }}>{service.name}</h3>
              <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                {service.environment} • {service.ownerTeam}
              </span>
            </div>
            <StatusBadge value={service.status} />
          </div>

          <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
            {service.description || 'No service description provided.'}
          </p>

          {service.endpointUrl && (
            <code
              style={{
                fontSize: '0.76rem',
                padding: '6px 8px',
                borderRadius: 6,
                background: 'var(--bg-elevated)',
                border: '1px solid var(--border)',
                color: 'var(--accent)',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}
            >
              {service.endpointUrl}
            </code>
          )}

          <div className="card-actions">
            <button className="btn btn-sm" onClick={() => onEdit(service)}>
              <Edit3 size={14} /> Edit
            </button>
            <button
              className="btn btn-sm btn-danger"
              onClick={() => onDelete(service._id)}
            >
              <Trash2 size={14} /> Delete
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
