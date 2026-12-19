import { useState } from 'react';
import { Modal } from '../Common/Modal.jsx';

export function RunbookFormModal({ initialData, services, onClose, onSubmit }) {
  const isEditing = Boolean(initialData?._id);
  const [form, setForm] = useState({
    title: initialData?.title || '',
    category: initialData?.category || 'deployment',
    summary: initialData?.summary || '',
    stepsText: (initialData?.steps || []).join('\n'),
    tagsText: (initialData?.tags || []).join(', '),
    serviceId: initialData?.serviceId?._id || '',
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    const steps = form.stepsText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);

    const tags = form.tagsText
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    try {
      await onSubmit(
        {
          title: form.title,
          category: form.category,
          summary: form.summary,
          steps,
          tags,
          serviceId: form.serviceId || null,
        },
        initialData?._id
      );
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal title={isEditing ? 'Update Runbook' : 'Create Remediation Runbook'} onClose={onClose}>
      <form className="form-grid" onSubmit={handleSubmit}>
        {error && <div className="form-error">{error}</div>}

        <div className="field">
          <label>Runbook Title</label>
          <input
            className="input"
            required
            minLength={3}
            placeholder="e.g., Mitigate Redis Connection Exhaustion"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
          />
        </div>

        <div className="form-row-2">
          <div className="field">
            <label>Category</label>
            <select
              className="select"
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
            >
              <option value="deployment">Deployment</option>
              <option value="compute">Compute</option>
              <option value="database">Database</option>
              <option value="networking">Networking</option>
              <option value="security">Security</option>
            </select>
          </div>

          <div className="field">
            <label>Primary Service (Optional)</label>
            <select
              className="select"
              value={form.serviceId}
              onChange={(e) => setForm({ ...form, serviceId: e.target.value })}
            >
              <option value="">General / All Services</option>
              {services.map((s) => (
                <option key={s._id} value={s._id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="field">
          <label>Summary</label>
          <input
            className="input"
            required
            minLength={5}
            placeholder="When and why to execute this runbook..."
            value={form.summary}
            onChange={(e) => setForm({ ...form, summary: e.target.value })}
          />
        </div>

        <div className="field">
          <label>Remediation Steps (one per line)</label>
          <textarea
            className="textarea"
            required
            rows={5}
            placeholder={'Check pod memory usage\nScale replicas to 4\nVerify error rate < 1%'}
            value={form.stepsText}
            onChange={(e) => setForm({ ...form, stepsText: e.target.value })}
          />
        </div>

        <div className="field">
          <label>Tags (comma-separated)</label>
          <input
            className="input"
            placeholder="kubernetes, rollback, latency"
            value={form.tagsText}
            onChange={(e) => setForm({ ...form, tagsText: e.target.value })}
          />
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
          <button type="button" className="btn" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting ? 'Saving...' : isEditing ? 'Save Changes' : 'Create Runbook'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
