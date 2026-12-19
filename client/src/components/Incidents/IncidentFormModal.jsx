import { useState } from 'react';
import { Modal } from '../Common/Modal.jsx';

export function IncidentFormModal({ services, runbooks, onClose, onSubmit }) {
  const [form, setForm] = useState({
    title: '',
    description: '',
    severity: 'P2',
    serviceId: services[0]?._id || '',
    runbookId: '',
    assignee: 'Gagan L K',
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await onSubmit(form);
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal title="Report New Incident" onClose={onClose}>
      <form className="form-grid" onSubmit={handleSubmit}>
        {error && <div className="form-error">{error}</div>}

        <div className="field">
          <label>Incident Title</label>
          <input
            className="input"
            required
            minLength={3}
            placeholder="e.g., High 5xx error rate on API Gateway"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
          />
        </div>

        <div className="form-row-2">
          <div className="field">
            <label>Affected Service</label>
            <select
              className="select"
              required
              value={form.serviceId}
              onChange={(e) => setForm({ ...form, serviceId: e.target.value })}
            >
              {services.length === 0 && <option value="">Create a service first</option>}
              {services.map((s) => (
                <option key={s._id} value={s._id}>
                  {s.name} ({s.environment})
                </option>
              ))}
            </select>
          </div>

          <div className="field">
            <label>Severity</label>
            <select
              className="select"
              value={form.severity}
              onChange={(e) => setForm({ ...form, severity: e.target.value })}
            >
              <option value="P1">P1 — Critical Outage</option>
              <option value="P2">P2 — Major Degradation</option>
              <option value="P3">P3 — Minor Impact</option>
              <option value="P4">P4 — Low / Informational</option>
            </select>
          </div>
        </div>

        <div className="form-row-2">
          <div className="field">
            <label>Assignee</label>
            <input
              className="input"
              required
              minLength={2}
              value={form.assignee}
              onChange={(e) => setForm({ ...form, assignee: e.target.value })}
            />
          </div>

          <div className="field">
            <label>Linked Runbook (Optional)</label>
            <select
              className="select"
              value={form.runbookId}
              onChange={(e) => setForm({ ...form, runbookId: e.target.value })}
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
          <label>Description & Symptoms</label>
          <textarea
            className="textarea"
            required
            minLength={5}
            placeholder="Describe observed impact, error codes, and affected region..."
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
          <button type="button" className="btn" onClick={onClose}>
            Cancel
          </button>
          <button
            type="submit"
            className="btn btn-primary"
            disabled={submitting || services.length === 0}
          >
            {submitting ? 'Creating...' : 'Create Incident'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
