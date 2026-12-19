export function StatusBadge({ value }) {
  const normalized = String(value || '').toLowerCase();
  const classMap = {
    p1: 'badge-p1',
    p2: 'badge-p2',
    p3: 'badge-p3',
    p4: 'badge-p4',
    open: 'badge-open',
    investigating: 'badge-investigating',
    mitigated: 'badge-mitigated',
    resolved: 'badge-resolved',
    operational: 'badge-operational',
    degraded: 'badge-degraded',
    outage: 'badge-outage',
  };

  return <span className={`badge ${classMap[normalized] || 'badge-neutral'}`}>{value}</span>;
}
