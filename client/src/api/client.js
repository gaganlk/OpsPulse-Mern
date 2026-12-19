const API_BASE = import.meta.env.VITE_API_URL || '/api';

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });

  const payload = await response.json().catch(() => null);

  if (!response.ok) {
    const baseMsg = payload?.error?.message || `Request failed (${response.status})`;
    const details = payload?.error?.details
      ?.map((d) => `${d.field}: ${d.message}`)
      .join(' | ');
    throw new Error(details ? `${baseMsg} — ${details}` : baseMsg);
  }

  return payload?.data;
}

const buildQuery = (params = {}) => {
  const search = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      search.set(key, value);
    }
  });
  const qs = search.toString();
  return qs ? `?${qs}` : '';
};

export const api = {
  getHealth: () => request('/health'),
  getDashboard: () => request('/dashboard'),

  // Services
  getServices: (params) => request(`/services${buildQuery(params)}`),
  createService: (body) =>
    request('/services', { method: 'POST', body: JSON.stringify(body) }),
  updateService: (id, body) =>
    request(`/services/${id}`, { method: 'PATCH', body: JSON.stringify(body) }),
  deleteService: (id) => request(`/services/${id}`, { method: 'DELETE' }),

  // Incidents
  getIncidents: (params) => request(`/incidents${buildQuery(params)}`),
  getIncident: (id) => request(`/incidents/${id}`),
  createIncident: (body) =>
    request('/incidents', { method: 'POST', body: JSON.stringify(body) }),
  updateIncident: (id, body) =>
    request(`/incidents/${id}`, { method: 'PATCH', body: JSON.stringify(body) }),
  addTimelineNote: (id, body) =>
    request(`/incidents/${id}/timeline`, { method: 'POST', body: JSON.stringify(body) }),
  deleteIncident: (id) => request(`/incidents/${id}`, { method: 'DELETE' }),

  // Runbooks
  getRunbooks: (params) => request(`/runbooks${buildQuery(params)}`),
  createRunbook: (body) =>
    request('/runbooks', { method: 'POST', body: JSON.stringify(body) }),
  updateRunbook: (id, body) =>
    request(`/runbooks/${id}`, { method: 'PATCH', body: JSON.stringify(body) }),
  deleteRunbook: (id) => request(`/runbooks/${id}`, { method: 'DELETE' }),
};
