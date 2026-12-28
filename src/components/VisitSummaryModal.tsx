import React from 'react';
import { Calendar, ClipboardList, HeartPulse, Printer, Stethoscope, X } from 'lucide-react';
import { DOCTOR_PROFILE } from '../data/gastroData';
import type { PatientFollowUpHistory } from '../data/patientClinicalData';
import type { Patient } from '../types/gastro';

interface VisitSummaryModalProps {
  patient: Patient;
  visits: PatientFollowUpHistory[];
  onClose: () => void;
}

export const VisitSummaryModal: React.FC<VisitSummaryModalProps> = ({
  patient,
  visits,
  onClose,
}) => {
  return (
    <div className="fixed inset-0 z-50 bg-slate-900/45 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-3xl max-h-[90vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="w-10 h-10 rounded-2xl bg-sky-50 text-sky-600 flex items-center justify-center">
              <ClipboardList className="w-5 h-5" />
            </span>
            <div>
              <h3 className="text-lg font-bold text-slate-900">Visit Summary</h3>
              <p className="text-xs text-slate-400">Patient consultation overview</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full hover:bg-slate-100 text-slate-500 flex items-center justify-center cursor-pointer"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Meta Strip */}
        <div className="px-6 py-3.5 bg-sky-50/40 border-b border-slate-100 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-sky-600 shrink-0" />
            <div>
              <p className="text-[10px] text-slate-400">Visit Date</p>
              <p className="font-bold text-slate-800">{patient.appointmentDate}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <ClipboardList className="w-4 h-4 text-sky-600 shrink-0" />
            <div>
              <p className="text-[10px] text-slate-400">Visit Type</p>
              <p className="font-bold text-slate-800 truncate">{patient.visitReason}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Stethoscope className="w-4 h-4 text-sky-600 shrink-0" />
            <div>
              <p className="text-[10px] text-slate-400">Attending Doctor</p>
              <p className="font-bold text-slate-800">{DOCTOR_PROFILE.name}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <HeartPulse className="w-4 h-4 text-teal-600 shrink-0" />
            <div>
              <p className="text-[10px] text-slate-400">Department</p>
              <p className="font-bold text-slate-800">Gastroenterology</p>
            </div>
          </div>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto space-y-4 bg-[#f8fafc] flex-1">
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 space-y-3">
            <div className="flex items-center gap-2 mb-1">
              <ClipboardList className="w-4 h-4 text-sky-600" />
              <h4 className="text-sm font-bold text-slate-900">Visit Summary</h4>
            </div>
            <div className="divide-y divide-slate-100">
              {visits.map((v) => (
                <div key={v.id} className="py-3 flex items-start gap-3">
                  <span className="w-8 h-8 rounded-full bg-sky-50 text-sky-600 flex items-center justify-center shrink-0 mt-0.5">
                    <Stethoscope className="w-4 h-4" />
                  </span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-bold text-slate-900">{v.reason}</p>
                      <span className="text-[11px] text-slate-400 shrink-0">{v.date}</span>
                    </div>
                    <p className="text-xs text-slate-600 mt-1 leading-relaxed">{v.notes}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Clinical Context */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 space-y-2 text-xs">
            <div className="flex items-center gap-2">
              <HeartPulse className="w-4 h-4 text-teal-600" />
              <h4 className="text-sm font-bold text-slate-900">Clinical Context</h4>
            </div>
            <p className="text-slate-600 leading-relaxed">
              <strong>Primary GI Diagnosis:</strong> {patient.diagnosis} ·{' '}
              <strong>Vitals:</strong> BP {patient.vitals.bloodPressure} mmHg, HR{' '}
              {patient.vitals.heartRate} bpm, Pain {patient.vitals.painScore}, Stools{' '}
              {patient.vitals.stoolFreq}. Next scheduled review on{' '}
              <strong>{patient.nextProcedureDate}</strong>.
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 border-t border-slate-100 bg-white flex items-center justify-end gap-2.5 text-xs">
          <button
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-200 text-slate-700 font-semibold hover:bg-slate-50 cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" /> Print Summary
          </button>
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-semibold cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
