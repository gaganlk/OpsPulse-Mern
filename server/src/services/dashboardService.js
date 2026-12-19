import { Service } from '../models/Service.js';
import { Incident } from '../models/Incident.js';
import { Runbook } from '../models/Runbook.js';

/**
 * Pure helper to calculate Mean Time To Resolution (minutes) from resolved incidents.
 */
export function calculateMttrMinutes(resolvedIncidents) {
  const durations = resolvedIncidents
    .filter((item) => item.resolvedAt && item.createdAt)
    .map((item) => (new Date(item.resolvedAt) - new Date(item.createdAt)) / 60000)
    .filter((mins) => Number.isFinite(mins) && mins >= 0);

  if (durations.length === 0) return 0;
  const total = durations.reduce((acc, mins) => acc + mins, 0);
  return Math.round(total / durations.length);
}

export async function getDashboardSummary() {
  const [services, incidents, runbookCount] = await Promise.all([
    Service.find().lean(),
    Incident.find().populate('serviceId', 'name environment').sort({ createdAt: -1 }).lean(),
    Runbook.countDocuments(),
  ]);

  const serviceHealth = {
    total: services.length,
    operational: services.filter((s) => s.status === 'operational').length,
    degraded: services.filter((s) => s.status === 'degraded').length,
    outage: services.filter((s) => s.status === 'outage').length,
  };

  const activeIncidents = incidents.filter((i) => i.status !== 'resolved');
  const resolvedIncidents = incidents.filter((i) => i.status === 'resolved');

  const activeBySeverity = {
    P1: activeIncidents.filter((i) => i.severity === 'P1').length,
    P2: activeIncidents.filter((i) => i.severity === 'P2').length,
    P3: activeIncidents.filter((i) => i.severity === 'P3').length,
    P4: activeIncidents.filter((i) => i.severity === 'P4').length,
  };

  return {
    serviceHealth,
    incidents: {
      total: incidents.length,
      active: activeIncidents.length,
      resolved: resolvedIncidents.length,
      activeBySeverity,
      mttrMinutes: calculateMttrMinutes(resolvedIncidents),
    },
    runbookCount,
    recentIncidents: incidents.slice(0, 5),
  };
}
