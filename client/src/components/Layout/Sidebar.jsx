import { Activity, AlertTriangle, BookOpen, Server } from 'lucide-react';

export function Sidebar({ activeTab, onSelectTab, counts, apiHealthy }) {
  const navItems = [
    { id: 'incidents', label: 'Incidents', icon: AlertTriangle, count: counts.activeIncidents },
    { id: 'services', label: 'Services', icon: Server, count: counts.services },
    { id: 'runbooks', label: 'Runbooks', icon: BookOpen, count: counts.runbooks },
  ];

  return (
    <aside className="sidebar">
      <div className="brand">
        <div className="brand-icon">
          <Activity size={20} />
        </div>
        <div>
          <div className="brand-title">OpsPulse</div>
          <div className="brand-sub">Incident & Runbook Hub</div>
        </div>
      </div>

      <nav className="nav-list">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              className={`nav-item ${activeTab === item.id ? 'active' : ''}`}
              onClick={() => onSelectTab(item.id)}
            >
              <span className="nav-item-left">
                <Icon size={17} />
                {item.label}
              </span>
              <span className="nav-count">{item.count}</span>
            </button>
          );
        })}
      </nav>

      <div className="sidebar-footer">
        <div>
          <span className={`health-dot ${apiHealthy ? 'ok' : 'down'}`} />
          <strong>API & MongoDB:</strong> {apiHealthy ? 'Connected' : 'Unavailable'}
        </div>
        <span>MERN Stack • Containerized</span>
      </div>
    </aside>
  );
}
