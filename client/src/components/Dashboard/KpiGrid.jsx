import { AlertCircle, CheckCircle2, Clock, Server } from 'lucide-react';

export function KpiGrid({ dashboard }) {
  if (!dashboard) return null;

  const { serviceHealth, incidents, runbookCount } = dashboard;
  const criticalCount = (incidents.activeBySeverity?.P1 || 0) + (incidents.activeBySeverity?.P2 || 0);

  return (
    <section className="kpi-grid">
      <div className="kpi-card">
        <div className="kpi-label">
          <span>Active Incidents</span>
          <AlertCircle size={16} color="var(--warning)" />
        </div>
        <div className="kpi-value">{incidents.active}</div>
        <div className="kpi-meta">
          {criticalCount} P1/P2 high-priority • {incidents.total} total logged
        </div>
      </div>

      <div className="kpi-card">
        <div className="kpi-label">
          <span>Service Health</span>
          <Server size={16} color="var(--accent)" />
        </div>
        <div className="kpi-value">
          {serviceHealth.operational}/{serviceHealth.total}
        </div>
        <div className="kpi-meta">
          {serviceHealth.degraded} degraded • {serviceHealth.outage} outage
        </div>
      </div>

      <div className="kpi-card">
        <div className="kpi-label">
          <span>Mean Time To Resolve</span>
          <Clock size={16} color="var(--purple)" />
        </div>
        <div className="kpi-value">{incidents.mttrMinutes}m</div>
        <div className="kpi-meta">{incidents.resolved} resolved incident(s)</div>
      </div>

      <div className="kpi-card">
        <div className="kpi-label">
          <span>Remediation Runbooks</span>
          <CheckCircle2 size={16} color="var(--success)" />
        </div>
        <div className="kpi-value">{runbookCount}</div>
        <div className="kpi-meta">Standardized response playbooks</div>
      </div>
    </section>
  );
}
