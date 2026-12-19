import { useEffect, useState, useCallback } from 'react';
import { Plus, RefreshCw } from 'lucide-react';
import { api } from './api/client.js';
import { useToast } from './hooks/useToast.js';
import { Sidebar } from './components/Layout/Sidebar.jsx';
import { KpiGrid } from './components/Dashboard/KpiGrid.jsx';
import { IncidentList } from './components/Incidents/IncidentList.jsx';
import { IncidentFormModal } from './components/Incidents/IncidentFormModal.jsx';
import { IncidentDetailDrawer } from './components/Incidents/IncidentDetailDrawer.jsx';
import { ServiceGrid } from './components/Services/ServiceGrid.jsx';
import { ServiceFormModal } from './components/Services/ServiceFormModal.jsx';
import { RunbookList } from './components/Runbooks/RunbookList.jsx';
import { RunbookFormModal } from './components/Runbooks/RunbookFormModal.jsx';

export function App() {
  const [activeTab, setActiveTab] = useState('incidents');
  const [apiHealthy, setApiHealthy] = useState(true);
  const [loading, setLoading] = useState(true);

  const [dashboard, setDashboard] = useState(null);
  const [services, setServices] = useState([]);
  const [incidents, setIncidents] = useState([]);
  const [runbooks, setRunbooks] = useState([]);

  // Filters
  const [incidentFilters, setIncidentFilters] = useState({
    status: '',
    severity: '',
    search: '',
  });
  const [serviceSearch, setServiceSearch] = useState('');
  const [runbookSearch, setRunbookSearch] = useState('');

  // Modals / Drawers
  const [showIncidentModal, setShowIncidentModal] = useState(false);
  const [selectedIncident, setSelectedIncident] = useState(null);
  const [serviceModalData, setServiceModalData] = useState(null);
  const [runbookModalData, setRunbookModalData] = useState(null);

  const { toast, showToast } = useToast();

  const loadAllData = useCallback(async () => {
    setLoading(true);
    try {
      const [healthRes, dashRes, svcRes, incRes, rbRes] = await Promise.all([
        api.getHealth().catch(() => null),
        api.getDashboard(),
        api.getServices({ search: serviceSearch }),
        api.getIncidents(incidentFilters),
        api.getRunbooks({ search: runbookSearch }),
      ]);

      setApiHealthy(Boolean(healthRes?.status === 'ok'));
      setDashboard(dashRes);
      setServices(svcRes);
      setIncidents(incRes);
      setRunbooks(rbRes);
    } catch (err) {
      setApiHealthy(false);
      showToast(err.message || 'Failed to load data from server', 'error');
    } finally {
      setLoading(false);
    }
  }, [incidentFilters, serviceSearch, runbookSearch, showToast]);

  useEffect(() => {
    loadAllData();
  }, [loadAllData]);

  // Incident handlers
  const handleCreateIncident = async (payload) => {
    await api.createIncident(payload);
    showToast('Incident created');
    await loadAllData();
  };

  const handleUpdateIncident = async (id, payload) => {
    const updated = await api.updateIncident(id, payload);
    setSelectedIncident(updated);
    showToast('Incident updated');
    await loadAllData();
  };

  const handleAddTimelineNote = async (id, payload) => {
    const updated = await api.addTimelineNote(id, payload);
    setSelectedIncident(updated);
    showToast('Timeline update posted');
    await loadAllData();
  };

  const handleDeleteIncident = async (id) => {
    try {
      await api.deleteIncident(id);
      setSelectedIncident(null);
      showToast('Incident deleted');
      await loadAllData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  // Service handlers
  const handleSaveService = async (payload, id) => {
    if (id) {
      await api.updateService(id, payload);
      showToast('Service updated');
    } else {
      await api.createService(payload);
      showToast('Service registered');
    }
    await loadAllData();
  };

  const handleDeleteService = async (id) => {
    try {
      await api.deleteService(id);
      showToast('Service removed');
      await loadAllData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  // Runbook handlers
  const handleSaveRunbook = async (payload, id) => {
    if (id) {
      await api.updateRunbook(id, payload);
      showToast('Runbook updated');
    } else {
      await api.createRunbook(payload);
      showToast('Runbook created');
    }
    await loadAllData();
  };

  const handleDeleteRunbook = async (id) => {
    try {
      await api.deleteRunbook(id);
      showToast('Runbook deleted');
      await loadAllData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const tabMeta = {
    incidents: {
      title: 'Incident Response Queue',
      subtitle: 'Triage active outages, update workflow states, and follow linked runbooks.',
      cta: 'Report Incident',
      onCta: () => setShowIncidentModal(true),
    },
    services: {
      title: 'Cloud Service Registry',
      subtitle: 'Track microservices, environments, ownership teams, and operational status.',
      cta: 'Register Service',
      onCta: () => setServiceModalData({}),
    },
    runbooks: {
      title: 'Remediation Runbooks',
      subtitle: 'Standard operating procedures for repeatable cloud & DevOps recovery.',
      cta: 'Create Runbook',
      onCta: () => setRunbookModalData({}),
    },
  }[activeTab];

  return (
    <div className="app-shell">
      <Sidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        apiHealthy={apiHealthy}
        counts={{
          activeIncidents: dashboard?.incidents?.active ?? 0,
          services: services.length,
          runbooks: runbooks.length,
        }}
      />

      <main className="main-area">
        <header className="topbar">
          <div>
            <h1>{tabMeta.title}</h1>
            <p>{tabMeta.subtitle}</p>
          </div>
          <div className="topbar-actions">
            <button className="btn" onClick={loadAllData} disabled={loading}>
              <RefreshCw size={15} /> Refresh
            </button>
            <button className="btn btn-primary" onClick={tabMeta.onCta}>
              <Plus size={16} /> {tabMeta.cta}
            </button>
          </div>
        </header>

        <div className="content">
          <KpiGrid dashboard={dashboard} />

          {activeTab === 'incidents' && (
            <>
              <div className="toolbar">
                <div className="filters">
                  <input
                    className="input"
                    placeholder="Search incidents..."
                    value={incidentFilters.search}
                    onChange={(e) =>
                      setIncidentFilters((f) => ({ ...f, search: e.target.value }))
                    }
                  />
                  <select
                    className="select"
                    value={incidentFilters.status}
                    onChange={(e) =>
                      setIncidentFilters((f) => ({ ...f, status: e.target.value }))
                    }
                  >
                    <option value="">All Statuses</option>
                    <option value="open">Open</option>
                    <option value="investigating">Investigating</option>
                    <option value="mitigated">Mitigated</option>
                    <option value="resolved">Resolved</option>
                  </select>
                  <select
                    className="select"
                    value={incidentFilters.severity}
                    onChange={(e) =>
                      setIncidentFilters((f) => ({ ...f, severity: e.target.value }))
                    }
                  >
                    <option value="">All Severities</option>
                    <option value="P1">P1</option>
                    <option value="P2">P2</option>
                    <option value="P3">P3</option>
                    <option value="P4">P4</option>
                  </select>
                </div>
              </div>

              <IncidentList
                incidents={incidents}
                onSelectIncident={setSelectedIncident}
                onCreateClick={() => setShowIncidentModal(true)}
              />
            </>
          )}

          {activeTab === 'services' && (
            <>
              <div className="toolbar">
                <input
                  className="input"
                  placeholder="Filter services by name or team..."
                  value={serviceSearch}
                  onChange={(e) => setServiceSearch(e.target.value)}
                />
              </div>
              <ServiceGrid
                services={services}
                onEdit={(svc) => setServiceModalData(svc)}
                onDelete={handleDeleteService}
                onCreateClick={() => setServiceModalData({})}
              />
            </>
          )}

          {activeTab === 'runbooks' && (
            <>
              <div className="toolbar">
                <input
                  className="input"
                  placeholder="Search runbooks or tags..."
                  value={runbookSearch}
                  onChange={(e) => setRunbookSearch(e.target.value)}
                />
              </div>
              <RunbookList
                runbooks={runbooks}
                onEdit={(rb) => setRunbookModalData(rb)}
                onDelete={handleDeleteRunbook}
                onCreateClick={() => setRunbookModalData({})}
              />
            </>
          )}
        </div>
      </main>

      {showIncidentModal && (
        <IncidentFormModal
          services={services}
          runbooks={runbooks}
          onClose={() => setShowIncidentModal(false)}
          onSubmit={handleCreateIncident}
        />
      )}

      {selectedIncident && (
        <IncidentDetailDrawer
          incident={selectedIncident}
          runbooks={runbooks}
          onClose={() => setSelectedIncident(null)}
          onUpdate={handleUpdateIncident}
          onAddNote={handleAddTimelineNote}
          onDelete={handleDeleteIncident}
        />
      )}

      {serviceModalData !== null && (
        <ServiceFormModal
          initialData={serviceModalData}
          onClose={() => setServiceModalData(null)}
          onSubmit={handleSaveService}
        />
      )}

      {runbookModalData !== null && (
        <RunbookFormModal
          initialData={runbookModalData}
          services={services}
          onClose={() => setRunbookModalData(null)}
          onSubmit={handleSaveRunbook}
        />
      )}

      {toast && <div className={`toast ${toast.type}`}>{toast.message}</div>}
    </div>
  );
}

export default App;
