import React, { useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';
import type { AppointmentStatus, ClinicalAlert, Patient } from '../types/gastro';
import { PatientAvatar } from '../components/PatientAvatar';
import { AppointmentEmrView } from '../components/AppointmentEmrView';

interface AppointmentsPageProps {
  patients: Patient[];
  selectedPatientId: string;
  emrPatientId: string | null;
  onSetEmrPatientId: (id: string | null) => void;
  onSelectPatient: (id: string) => void;
  onUpdateStatus: (id: string, status: AppointmentStatus) => void;
  onAddAlert: (patientId: string, alert: ClinicalAlert) => void;
  onUpdateAlerts: (patientId: string, alerts: ClinicalAlert[]) => void;
  onAddConsultationNote: (patientId: string, summary: string) => void;
}

export const AppointmentsPage: React.FC<AppointmentsPageProps> = ({
  patients,
  selectedPatientId,
  emrPatientId,
  onSetEmrPatientId,
  onSelectPatient,
  onUpdateStatus,
  onAddAlert,
  onUpdateAlerts,
  onAddConsultationNote,
}) => {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const matches = patients.filter((p) => {
      const matchesSearch =
        p.name.toLowerCase().includes(search.toLowerCase()) ||
        p.visitReason.toLowerCase().includes(search.toLowerCase()) ||
        p.uhid.toLowerCase().includes(search.toLowerCase());
      const matchesStatus =
        statusFilter === 'All' ||
        p.status === statusFilter ||
        p.priority === statusFilter;
      return matchesSearch && matchesStatus;
    });
    // Move Completed patients down to the bottom of the list
    return [...matches].sort((a, b) => {
      const aDone = a.status === 'Completed' ? 1 : 0;
      const bDone = b.status === 'Completed' ? 1 : 0;
      return aDone - bDone;
    });
  }, [patients, search, statusFilter]);

  const orderedSidebarPatients = useMemo(() => {
    return [...patients].sort((a, b) => {
      const aDone = a.status === 'Completed' ? 1 : 0;
      const bDone = b.status === 'Completed' ? 1 : 0;
      return aDone - bDone;
    });
  }, [patients]);

  const priorityBadge = (priority?: string) => {
    if (!priority) return null;
    const styles =
      priority === 'High'
        ? 'bg-rose-600 text-white'
        : priority === 'Medium'
        ? 'bg-amber-400 text-slate-900'
        : 'bg-emerald-500 text-white';
    const emrPatient = emrPatientId ? patients.find((p) => p.id === emrPatientId) : null;

  if (emrPatient) {
    return (
      <AppointmentEmrView
        patient={emrPatient}
        onBack={() => onSetEmrPatientId(null)}
        onAddAlert={onAddAlert}
        onUpdateAlerts={onUpdateAlerts}
        onAddConsultationNote={onAddConsultationNote}
      />
    );
  }

  return (
      <span className={`px-3 py-0.5 rounded-full text-[11px] font-semibold shadow-xs ${styles}`}>
        {priority}
      </span>
    );
  };

  const emrPatient = emrPatientId ? patients.find((p) => p.id === emrPatientId) : null;

  if (emrPatient) {
    return (
      <AppointmentEmrView
        patient={emrPatient}
        onBack={() => onSetEmrPatientId(null)}
        onAddAlert={onAddAlert}
        onUpdateAlerts={onUpdateAlerts}
        onAddConsultationNote={onAddConsultationNote}
      />
    );
  }

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold text-slate-800">Appointments List</h1>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left Sidebar: Numbered Patient List */}
        <aside className="lg:col-span-3 soft-card p-4">
          <h2 className="text-sm font-bold text-slate-800 mb-3 px-1">Patient List</h2>
          <div className="space-y-2 max-h-[600px] overflow-y-auto pr-1">
            {orderedSidebarPatients.map((p, idx) => {
              const active = p.id === selectedPatientId;
              const isDone = p.status === 'Completed';
              return (
                <button
                  key={p.id}
                  onClick={() => {
                    onSelectPatient(p.id);
                    setExpandedId(p.id);
                  }}
                  className={`w-full flex items-center gap-3 p-2.5 rounded-2xl border text-left transition cursor-pointer ${
                    active
                      ? 'bg-emerald-50 border-emerald-200 shadow-2xs'
                      : isDone
                      ? 'bg-slate-100/90 border-slate-200/80 opacity-75'
                      : 'bg-slate-50/70 border-slate-100 hover:bg-slate-100/70'
                  }`}
                >
                  <span
                    className={`w-6 h-6 rounded-full text-xs font-bold flex items-center justify-center shrink-0 ${
                      active ? 'bg-emerald-500 text-white' : 'bg-slate-200 text-slate-600'
                    }`}
                  >
                    {idx + 1}
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-slate-800 truncate">{p.name}</p>
                    <p className="text-[11px] text-slate-500 truncate">{p.visitReason}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </aside>

        {/* Right Main Panel: Search + Filter + Patient Cards */}
        <section className="lg:col-span-9 soft-card p-5 space-y-5">
          {/* Search & Status Filter */}
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="flex-1 relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search GI patient, symptom, or UHID..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200/80 text-sm outline-none focus:border-sky-400 focus:bg-white transition"
              />
            </div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200/80 text-sm font-medium text-slate-700 outline-none cursor-pointer"
            >
              <option value="All">All Status</option>
              <option value="Ongoing">Ongoing</option>
              <option value="Scheduled">Scheduled</option>
              <option value="Completed">Completed</option>
              <option value="Not came">Not came</option>
              <option value="High">High Priority</option>
              <option value="Medium">Medium Priority</option>
              <option value="Low">Low Priority</option>
            </select>
          </div>

          {/* Patient Grid with Inline Detail Popover */}
          <div className="flex flex-wrap gap-4 items-start">
            {filtered.map((patient) => {
              const isExpanded = expandedId === patient.id;
              const isCompleted = patient.status === 'Completed';
              return (
                <React.Fragment key={patient.id}>
                  <div className="w-[156px] flex flex-col items-center transition-all duration-300">
                    <div className="h-5 flex items-center justify-center mb-1.5">
                      {priorityBadge(patient.priority)}
                    </div>
                    <button
                      onClick={() => {
                        onSelectPatient(patient.id);
                        setExpandedId(isExpanded ? null : patient.id);
                      }}
                      className={`w-full rounded-2xl p-3.5 text-center border transition cursor-pointer flex flex-col items-center ${
                        isCompleted
                          ? 'bg-[#e5e7eb]/85 border-slate-300/80 text-slate-500 opacity-85'
                          : isExpanded
                          ? 'bg-sky-50/70 border-sky-300 shadow-sm'
                          : 'bg-white border-slate-100 hover:border-sky-200 shadow-2xs'
                      }`}
                    >
                      <PatientAvatar
                        name={patient.name}
                        bgClass={isCompleted ? 'bg-slate-300' : patient.avatarBg}
                        textClass={isCompleted ? 'text-slate-600' : patient.avatarText}
                        size="lg"
                      />
                      <p className={`text-sm font-bold mt-3 truncate w-full ${isCompleted ? 'text-slate-600' : 'text-slate-800'}`}>
                        {patient.name}
                      </p>
                      <p className="text-[11px] text-slate-500 truncate w-full mt-0.5">
                        {patient.visitReason}
                      </p>
                      <p className="text-[10px] text-slate-400 mt-1">
                        Age : {patient.age}/ {patient.gender}
                      </p>
                      <p className="text-[9px] text-slate-400 mt-0.5 font-mono">{patient.uhid}</p>

                      {isCompleted ? (
                        <span className="mt-2 px-2.5 py-0.5 rounded-full bg-slate-200 text-slate-600 text-[10px] font-semibold">
                          Completed
                        </span>
                      ) : (
                        patient.checkedIn && (
                          <span className="mt-2 px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-700 text-[10px] font-semibold">
                            Check in
                          </span>
                        )
                      )}
                    </button>
                    <span className="text-xs font-medium text-slate-600 mt-2">
                      {patient.status === 'Ongoing' ? 'Ongoing' : patient.appointmentTime}
                    </span>
                  </div>

                  {/* Expanded Inline Detail Card (matching Emila popover in video) */}
                  {isExpanded && (
                    <div className="w-full sm:w-[330px] soft-card p-4 border border-slate-200 animate-fadeIn">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-bold text-slate-800">{patient.name}</span>
                          <span
                            className={`text-xs font-semibold ${
                              patient.status === 'Ongoing'
                                ? 'text-rose-500'
                                : patient.status === 'Completed'
                                ? 'text-emerald-600'
                                : 'text-sky-600'
                            }`}
                          >
                            {patient.status}
                          </span>
                        </div>
                        <button
                          onClick={() => setExpandedId(null)}
                          className="w-6 h-6 rounded-full bg-slate-900 text-white flex items-center justify-center hover:bg-slate-700 cursor-pointer"
                          aria-label="Close details"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="divide-y divide-slate-100 text-xs">
                        <div className="py-1.5 flex justify-between">
                          <span className="text-slate-400">1. Name</span>
                          <span className="font-semibold text-slate-800">{patient.name}</span>
                        </div>
                        <div className="py-1.5 flex justify-between">
                          <span className="text-slate-400">2. Appointment date</span>
                          <span className="font-semibold text-slate-800">{patient.appointmentDate}</span>
                        </div>
                        <div className="py-1.5 flex justify-between">
                          <span className="text-slate-400">3. Age</span>
                          <span className="font-semibold text-slate-800">{patient.age}</span>
                        </div>
                        <div className="py-1.5 flex justify-between">
                          <span className="text-slate-400">4. Patient visit</span>
                          <span className="font-semibold text-slate-800">{patient.visitReason}</span>
                        </div>
                        <div className="py-1.5 flex justify-between">
                          <span className="text-slate-400">5. Status</span>
                          <span className="font-semibold text-slate-800">{patient.status}</span>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2.5 mt-4">
                        <button
                          onClick={() => {
                            onSelectPatient(patient.id);
                            onSetEmrPatientId(patient.id);
                          }}
                          className="px-4 py-1.5 rounded-full bg-sky-500 hover:bg-sky-600 text-white text-xs font-semibold transition cursor-pointer"
                        >
                          Start Consultation
                        </button>
                        <button
                          onClick={() => {
                            onUpdateStatus(patient.id, 'Completed');
                            setExpandedId(null);
                          }}
                          className="px-4 py-1.5 rounded-full bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-semibold transition cursor-pointer"
                        >
                          Complete
                        </button>
                        <button
                          onClick={() => onUpdateStatus(patient.id, 'Not came')}
                          className="px-4 py-1.5 rounded-full bg-rose-100 hover:bg-rose-200 text-rose-700 text-xs font-semibold transition cursor-pointer"
                        >
                          Not came
                        </button>
                      </div>
                    </div>
                  )}
                </React.Fragment>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
};
