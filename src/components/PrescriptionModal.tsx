import React, { useState } from 'react';
import { Calendar, ClipboardList, FileText, Pill, Printer, User, X } from 'lucide-react';
import { DOCTOR_PROFILE } from '../data/gastroData';
import type { PatientMedItem } from '../data/patientClinicalData';
import type { Patient } from '../types/gastro';

interface PrescriptionModalProps {
  patient: Patient;
  medications: PatientMedItem[];
  onClose: () => void;
}

export const PrescriptionModal: React.FC<PrescriptionModalProps> = ({
  patient,
  medications,
  onClose,
}) => {
  const [mode, setMode] = useState<'present' | 'previous'>('present');

  const presentRows = medications.map((m, idx) => ({
    sno: idx + 1,
    name: m.name,
    desc: `Gastroenterology targeted therapy for ${patient.diagnosis}.`,
    dosage: m.name.toLowerCase().includes('ml') ? '15 ml' : '1 Tablet',
    freqCode: m.freq.includes('BD') ? '1 – 0 – 1' : m.freq.includes('HS') ? '0 – 0 – 1' : '1 – 0 – 0',
    freqLabel: m.freq,
    duration: '30 Days',
    instructions: m.freq.toLowerCase().includes('before')
      ? 'Take 30 mins before breakfast.'
      : m.freq.includes('HS')
      ? 'Take at bedtime with water.'
      : 'Take after food.',
  }));

  const previousRows = [
    {
      sno: 1,
      name: 'Pantoprazole 40 mg',
      desc: 'Proton pump inhibitor for gastric acid suppression.',
      dosage: '1 Tablet',
      freqCode: '1 – 0 – 0',
      freqLabel: '(Morning)',
      duration: '14 Days',
      instructions: 'Take before breakfast.',
    },
    {
      sno: 2,
      name: 'Domperidone 10 mg',
      desc: 'Prokinetic agent for reflux and early satiety.',
      dosage: '1 Tablet',
      freqCode: '1 – 0 – 1',
      freqLabel: '(Morning – Evening)',
      duration: '14 Days',
      instructions: 'Take 20 mins before meals.',
    },
  ];

  const rows = mode === 'present' ? presentRows : previousRows;
  const rxDate = mode === 'present' ? patient.appointmentDate : '02 Feb 2026';
  const rxId = mode === 'present' ? 'RX-0520' : 'RX-0418';

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/45 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="w-10 h-10 rounded-2xl bg-sky-50 text-sky-600 flex items-center justify-center">
              <Pill className="w-5 h-5" />
            </span>
            <div>
              <h3 className="text-lg font-bold text-slate-900">BloomLife Hospital</h3>
              <p className="text-xs font-semibold text-sky-600">Prescription</p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <div className="inline-flex items-center bg-slate-100 p-1 rounded-full border border-slate-200/80">
              <button
                onClick={() => setMode('previous')}
                className={`px-3.5 py-1 rounded-full text-xs font-semibold transition cursor-pointer ${
                  mode === 'previous'
                    ? 'bg-[#6bb6d6] text-white shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Previous
              </button>
              <button
                onClick={() => setMode('present')}
                className={`px-3.5 py-1 rounded-full text-xs font-semibold transition cursor-pointer ${
                  mode === 'present'
                    ? 'bg-[#6bb6d6] text-white shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Present
              </button>
            </div>
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-full hover:bg-slate-100 text-slate-500 flex items-center justify-center cursor-pointer"
              aria-label="Close"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto space-y-4 bg-[#f8fafc] flex-1">
          {/* Meta Strip */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-3.5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
            <div className="flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-full bg-sky-50 text-sky-600 flex items-center justify-center shrink-0">
                <User className="w-4 h-4" />
              </span>
              <div className="min-w-0">
                <p className="font-bold text-slate-900 truncate">{patient.name}</p>
                <p className="text-[10px] text-slate-500 truncate">
                  UHID: {patient.uhid} | {patient.gender} | {patient.age} Years
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-full bg-slate-50 text-slate-500 flex items-center justify-center shrink-0">
                <Calendar className="w-4 h-4" />
              </span>
              <div>
                <p className="text-[10px] text-slate-400">Prescription Date</p>
                <p className="font-bold text-slate-800">{rxDate}</p>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-full bg-slate-50 text-slate-500 flex items-center justify-center shrink-0">
                <User className="w-4 h-4" />
              </span>
              <div>
                <p className="text-[10px] text-slate-400">Prescribed By</p>
                <p className="font-bold text-slate-800">{DOCTOR_PROFILE.name}</p>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-full bg-teal-50 text-teal-600 flex items-center justify-center shrink-0">
                <ClipboardList className="w-4 h-4" />
              </span>
              <div>
                <p className="text-[10px] text-slate-400">Prescription ID</p>
                <p className="font-bold text-slate-800">{rxId}</p>
              </div>
            </div>
          </div>

          {/* Prescription Table */}
          <div className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs min-w-[660px]">
                <thead>
                  <tr className="bg-[#6bb6d6] text-white text-[11px] font-semibold">
                    <th className="py-2.5 px-4 w-14">S.No</th>
                    <th className="py-2.5 px-4">Medicine / Supplement</th>
                    <th className="py-2.5 px-4">Dosage</th>
                    <th className="py-2.5 px-4">Frequency</th>
                    <th className="py-2.5 px-4">Duration</th>
                    <th className="py-2.5 px-4">Instructions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {rows.map((r) => (
                    <tr key={r.sno} className="hover:bg-slate-50/60">
                      <td className="py-3.5 px-4 font-semibold text-slate-600">{r.sno}</td>
                      <td className="py-3.5 px-4">
                        <p className="font-bold text-slate-900">{r.name}</p>
                        <p className="text-[11px] text-slate-400 mt-0.5">{r.desc}</p>
                      </td>
                      <td className="py-3.5 px-4 font-medium text-slate-700">{r.dosage}</td>
                      <td className="py-3.5 px-4">
                        <p className="font-bold text-slate-800">{r.freqCode}</p>
                        <p className="text-[10px] text-slate-400">{r.freqLabel}</p>
                      </td>
                      <td className="py-3.5 px-4 font-medium text-slate-700">{r.duration}</td>
                      <td className="py-3.5 px-4 text-slate-600">{r.instructions}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Advice / Notes */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-4 flex flex-col sm:flex-row sm:items-center gap-4 text-xs">
            <div className="flex items-center gap-2 font-bold text-slate-800 shrink-0">
              <FileText className="w-4 h-4 text-sky-600" />
              <span>Advice / Notes</span>
            </div>
            <ul className="space-y-1 text-slate-600">
              <li>• Follow the dosage and timing written above.</li>
              <li>• Avoid NSAIDs, alcohol, and unprescribed herbal supplements.</li>
              <li>• Take medicines as instructed by {DOCTOR_PROFILE.name}.</li>
            </ul>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 border-t border-slate-100 bg-white flex items-center justify-end gap-2.5 text-xs">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 font-semibold hover:bg-slate-50 cursor-pointer"
          >
            Close
          </button>
          <button
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#6bb6d6] hover:bg-[#57a5c7] text-white font-semibold cursor-pointer shadow-xs"
          >
            <Printer className="w-3.5 h-3.5" /> Print Prescription
          </button>
        </div>
      </div>
    </div>
  );
};
