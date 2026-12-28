import { useEffect, useState } from 'react';
import { AppShell } from './components/AppShell';
import { INITIAL_PATIENTS } from './data/gastroData';
import { AppointmentsPage } from './pages/AppointmentsPage';
import { DashboardPage } from './pages/DashboardPage';
import { DietPlanningPage } from './pages/DietPlanningPage';
import { FollowUpsPage } from './pages/FollowUpsPage';
import { ImagingPage } from './pages/ImagingPage';
import { LabTestsPage } from './pages/LabTestsPage';
import type { AppointmentStatus, ClinicalAlert, NavTab, Patient } from './types/gastro';

const VALID_TABS: NavTab[] = [
  'dashboard',
  'appointments',
  'lab-tests',
  'imaging',
  'follow-ups',
  'diet-planning',
];

function getTabFromPath(pathname: string): NavTab {
  const slug = pathname.replace(/^\/+|\/+$/g, '').toLowerCase() as NavTab;
  return VALID_TABS.includes(slug) ? slug : 'dashboard';
}

export function App() {
  const [activeTab, setActiveTab] = useState<NavTab>(() => getTabFromPath(window.location.pathname));
  const [patients, setPatients] = useState<Patient[]>(INITIAL_PATIENTS);
  const [selectedPatientId, setSelectedPatientId] = useState<string>('p-3');
  const [emrPatientId, setEmrPatientId] = useState<string | null>(null);

  useEffect(() => {
    if (window.location.pathname === '/' || !VALID_TABS.includes(window.location.pathname.replace(/^\/+|\/+$/g, '') as NavTab)) {
      window.history.replaceState(null, '', `/${activeTab}`);
    }
    const onPopState = () => {
      setActiveTab(getTabFromPath(window.location.pathname));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const handleNavigate = (tab: NavTab) => {
    setEmrPatientId(null);
    setActiveTab(tab);
    const targetPath = `/${tab}`;
    if (window.location.pathname !== targetPath) {
      window.history.pushState(null, '', targetPath);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenPatientEmr = (id: string) => {
    setSelectedPatientId(id);
    setEmrPatientId(id);
    setActiveTab('appointments');
    const targetPath = '/appointments';
    if (window.location.pathname !== targetPath) {
      window.history.pushState(null, '', targetPath);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleUpdateStatus = (id: string, status: AppointmentStatus) => {
    setPatients((prev) =>
      prev.map((p) => (p.id === id ? { ...p, status } : p))
    );
  };

  const handleAddAlert = (patientId: string, alert: ClinicalAlert) => {
    setPatients((prev) =>
      prev.map((p) =>
        p.id === patientId ? { ...p, alerts: [alert, ...p.alerts] } : p
      )
    );
  };

  const handleUpdateAlerts = (patientId: string, alerts: ClinicalAlert[]) => {
    setPatients((prev) =>
      prev.map((p) => (p.id === patientId ? { ...p, alerts } : p))
    );
  };

  const handleAddConsultationNote = (patientId: string, summary: string) => {
    setPatients((prev) =>
      prev.map((p) =>
        p.id === patientId
          ? {
              ...p,
              consultationHistory: [
                {
                  id: `c-${Date.now()}`,
                  date: '16 Mar 2026',
                  type: 'GI Pre-Consultation',
                  summary,
                  color: 'border-sky-400 text-sky-700',
                },
                ...p.consultationHistory,
              ],
            }
          : p
      )
    );
  };

  return (
    <AppShell activeTab={activeTab} onSelectTab={handleNavigate}>
      {activeTab === 'dashboard' && (
        <DashboardPage
          patients={patients}
          selectedPatientId={selectedPatientId}
          onSelectPatient={setSelectedPatientId}
          onOpenPatientEmr={handleOpenPatientEmr}
          onNavigate={handleNavigate}
        />
      )}
      {activeTab === 'appointments' && (
        <AppointmentsPage
          patients={patients}
          selectedPatientId={selectedPatientId}
          emrPatientId={emrPatientId}
          onSetEmrPatientId={setEmrPatientId}
          onSelectPatient={setSelectedPatientId}
          onUpdateStatus={handleUpdateStatus}
          onAddAlert={handleAddAlert}
          onUpdateAlerts={handleUpdateAlerts}
          onAddConsultationNote={handleAddConsultationNote}
        />
      )}
      {activeTab === 'lab-tests' && (
        <LabTestsPage
          patients={patients}
          selectedPatientId={selectedPatientId}
          onSelectPatient={setSelectedPatientId}
        />
      )}
      {activeTab === 'imaging' && (
        <ImagingPage
          patients={patients}
          selectedPatientId={selectedPatientId}
          onSelectPatient={setSelectedPatientId}
        />
      )}
      {activeTab === 'follow-ups' && (
        <FollowUpsPage
          patients={patients}
          selectedPatientId={selectedPatientId}
          onSelectPatient={setSelectedPatientId}
        />
      )}
      {activeTab === 'diet-planning' && (
        <DietPlanningPage
          patients={patients}
          selectedPatientId={selectedPatientId}
          onSelectPatient={setSelectedPatientId}
        />
      )}
    </AppShell>
  );
}

export default App;
