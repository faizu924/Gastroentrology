import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpCircle,
  CheckCircle2,
  ClipboardList,
  Plus,
  Printer,
  ShieldAlert,
  Trash2,
  User,
  X,
} from 'lucide-react';
import type { ClinicalAlert, Patient } from '../types/gastro';

interface HigherAlertsModalProps {
  patient: Patient;
  onClose: () => void;
  onOpenAddAlert: () => void;
  onUpdateAlerts: (patientId: string, alerts: ClinicalAlert[]) => void;
}

type AlertFilter = 'all' | 'critical' | 'warning' | 'info';

export const HigherAlertsModal: React.FC<HigherAlertsModalProps> = ({
  patient,
  onClose,
  onOpenAddAlert,
  onUpdateAlerts,
}) => {
  const [filter, setFilter] = useState<AlertFilter>('all');

  const counts = useMemo(() => {
    const critical = patient.alerts.filter((a) => a.severity === 'critical').length;
    const warning = patient.alerts.filter((a) => a.severity === 'warning').length;
    const info = patient.alerts.filter((a) => a.severity === 'info').length;
    const acknowledged = patient.alerts.filter((a) => a.acknowledged).length;
    return {
      all: patient.alerts.length,
      critical,
      warning,
      info,
      acknowledged,
    };
  }, [patient.alerts]);

  const filteredAlerts = useMemo(() => {
    if (filter === 'all') return patient.alerts;
    return patient.alerts.filter((a) => a.severity === filter);
  }, [patient.alerts, filter]);

  const handleToggleAcknowledge = (alertId: string) => {
    const updated = patient.alerts.map((a) =>
      a.id === alertId ? { ...a, acknowledged: !a.acknowledged } : a
    );
    onUpdateAlerts(patient.id, updated);
  };

  const handleEscalate = (alertId: string) => {
    const updated = patient.alerts.map((a) =>
      a.id === alertId ? { ...a, severity: 'critical' as const, acknowledged: false } : a
    );
    onUpdateAlerts(patient.id, updated);
  };

  const handleResolve = (alertId: string) => {
    const updated = patient.alerts.filter((a) => a.id !== alertId);
    onUpdateAlerts(patient.id, updated);
  };

  const severityStyles = (severity: ClinicalAlert['severity']) => {
    if (severity === 'critical') {
      return {
        card: 'bg-rose-50/70 border-rose-200',
        badge: 'bg-rose-600 text-white',
        icon: 'bg-rose-100 text-rose-600',
        label: 'Critical Red Flag',
      };
    }
    if (severity === 'warning') {
      return {
        card: 'bg-amber-50/70 border-amber-200',
        badge: 'bg-amber-500 text-white',
        icon: 'bg-amber-100 text-amber-700',
        label: 'Warning Monitor',
      };
    }
    return {
      card: 'bg-teal-50/70 border-teal-200',
      badge: 'bg-teal-600 text-white',
      icon: 'bg-teal-100 text-teal-700',
      label: 'Clinical Precaution',
    };
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/45 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-3xl max-h-[90vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="w-10 h-10 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center">
              <ShieldAlert className="w-5 h-5" />
            </span>
            <div>
              <h3 className="text-lg font-bold text-slate-900">Higher Alerts</h3>
              <p className="text-xs text-slate-400">
                GI red-flag warnings, precautions &amp; active clinical escalations
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onOpenAddAlert}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-sky-500 hover:bg-sky-600 text-white text-xs font-semibold cursor-pointer transition"
            >
              <Plus className="w-3.5 h-3.5" /> Add Alert
            </button>
            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-full hover:bg-slate-100 text-slate-500 flex items-center justify-center cursor-pointer"
              aria-label="Close"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Meta Strip */}
        <div className="px-6 py-3.5 bg-sky-50/40 border-b border-slate-100 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
          <div className="flex items-center gap-2">
            <User className="w-4 h-4 text-sky-600 shrink-0" />
            <div className="min-w-0">
              <p className="text-[10px] text-slate-400">Patient</p>
              <p className="font-bold text-slate-800 truncate">{patient.name}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <ClipboardList className="w-4 h-4 text-sky-600 shrink-0" />
            <div className="min-w-0">
              <p className="text-[10px] text-slate-400">Primary GI Diagnosis</p>
              <p className="font-bold text-slate-800 truncate">{patient.diagnosis}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
            <div>
              <p className="text-[10px] text-slate-400">Critical Flags</p>
              <p className="font-bold text-rose-700">{counts.critical} Critical</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0" />
            <div>
              <p className="text-[10px] text-slate-400">Reviewed</p>
              <p className="font-bold text-slate-800">
                {counts.acknowledged} / {counts.all} Acknowledged
              </p>
            </div>
          </div>
        </div>

        {/* Filter Bar */}
        <div className="px-6 py-3 border-b border-slate-100 bg-white flex flex-wrap items-center gap-2 text-xs">
          {(
            [
              { key: 'all', label: `All (${counts.all})` },
              { key: 'critical', label: `Critical (${counts.critical})` },
              { key: 'warning', label: `Warning (${counts.warning})` },
              { key: 'info', label: `Info (${counts.info})` },
            ] as { key: AlertFilter; label: string }[]
          ).map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setFilter(tab.key)}
              className={`px-3 py-1 rounded-full font-semibold transition cursor-pointer ${
                filter === tab.key
                  ? 'bg-sky-600 text-white shadow-2xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto space-y-3 bg-[#f8fafc] flex-1">
          {filteredAlerts.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200/80 p-8 text-center space-y-2">
              <p className="text-sm font-bold text-slate-700">No alerts in this category</p>
              <p className="text-xs text-slate-400">
                Use &ldquo;+ Add Alert&rdquo; to record a new GI red-flag or clinical precaution.
              </p>
            </div>
          ) : (
            filteredAlerts.map((alert) => {
              const style = severityStyles(alert.severity);
              return (
                <div
                  key={alert.id}
                  className={`rounded-2xl border p-4 space-y-3 transition ${style.card} ${
                    alert.acknowledged ? 'opacity-80' : ''
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3 min-w-0">
                      <span
                        className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 mt-0.5 ${style.icon}`}
                      >
                        <AlertTriangle className="w-4 h-4" />
                      </span>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h4 className="text-sm font-bold text-slate-900">{alert.title}</h4>
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wide ${style.badge}`}
                          >
                            {style.label}
                          </span>
                          {alert.acknowledged && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-100 text-emerald-700">
                              <CheckCircle2 className="w-3 h-3" /> Acknowledged
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-slate-700 mt-1.5 leading-relaxed">
                          {alert.description}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex flex-wrap items-center justify-end gap-2 pt-2 border-t border-slate-200/60 text-xs">
                    <button
                      type="button"
                      onClick={() => handleToggleAcknowledge(alert.id)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-semibold transition cursor-pointer ${
                        alert.acknowledged
                          ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                          : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      {alert.acknowledged ? 'Acknowledged' : 'Acknowledge'}
                    </button>

                    {alert.severity !== 'critical' && (
                      <button
                        type="button"
                        onClick={() => handleEscalate(alert.id)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-rose-200 text-rose-700 font-semibold hover:bg-rose-50 transition cursor-pointer"
                      >
                        <ArrowUpCircle className="w-3.5 h-3.5" />
                        Escalate to Critical
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => handleResolve(alert.id)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-slate-600 font-semibold hover:bg-rose-50 hover:text-rose-700 hover:border-rose-200 transition cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Resolve &amp; Dismiss
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 border-t border-slate-100 bg-white flex items-center justify-end gap-2.5 text-xs">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-200 text-slate-700 font-semibold hover:bg-slate-50 cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" /> Print Alerts
          </button>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-semibold cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
