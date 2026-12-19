import { useState } from 'react';
import { Modal } from '../Common/Modal.jsx';

export function ServiceFormModal({ initialData, onClose, onSubmit }) {
  const isEditing = Boolean(initialData?._id);
  const [form, setForm] = useState({
    name: initialData?.name || '',
    environment: initialData?.environment || 'production',
    ownerTeam: initialData?.ownerTeam || '',
    status: initialData?.status || 'operational',
    endpointUrl: initialData?.endpointUrl || '',
    description: initialData?.description || '',
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await onSubmit(form, initialData?._id);
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal title={isEditing ? 'Update Service' : 'Register Cloud Service'} onClose={onClose}>
      <form className="form-grid" onSubmit={handleSubmit}>
        {error && <div className="form-error">{error}</div>}

        <div className="field">
          <label>Service Name</label>
          <input
            className="input"
            required
            minLength={2}
            placeholder="e.g., Payment API"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
        </div>

        <div className="form-row-2">
          <div className="field">
            <label>Environment</label>
            <select
              className="select"
              value={form.environment}
              onChange={(e) => setForm({ ...form, environment: e.target.value })}
            >
              <option value="production">Production</option>
              <option value="staging">Staging</option>
              <option value="development">Development</option>
            </select>
          </div>

          <div className="field">
            <label>Health Status</label>
            <select
              className="select"
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
            >
              <option value="operational">Operational</option>
              <option value="degraded">Degraded</option>
              <option value="outage">Outage</option>
            </select>
          </div>
        </div>

        <div className="form-row-2">
          <div className="field">
            <label>Owner Team</label>
            <input
              className="input"
              required
              minLength={2}
              placeholder="e.g., Platform Core"
              value={form.ownerTeam}
              onChange={(e) => setForm({ ...form, ownerTeam: e.target.value })}
            />
          </div>

          <div className="field">
            <label>Healthcheck URL (Optional)</label>
            <input
              className="input"
              placeholder="https://api.example.com/health"
              value={form.endpointUrl}
              onChange={(e) => setForm({ ...form, endpointUrl: e.target.value })}
            />
          </div>
        </div>

        <div className="field">
          <label>Description</label>
          <textarea
            className="textarea"
            placeholder="Responsibilities and dependencies..."
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
          <button type="button" className="btn" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting ? 'Saving...' : isEditing ? 'Save Changes' : 'Register Service'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
