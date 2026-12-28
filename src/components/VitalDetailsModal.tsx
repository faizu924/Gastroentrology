import React, { useState } from 'react';
import {
  Activity,
  ArrowLeft,
  Calendar,
  Heart,
  HeartPulse,
  Scale,
  ShieldCheck,
  Thermometer,
  Wind,
  X,
} from 'lucide-react';
import type { Patient } from '../types/gastro';

interface VitalDetailsModalProps {
  patient: Patient;
  onClose: () => void;
}

type VitalMode = 'previous' | 'present' | 'compare';

export const VitalDetailsModal: React.FC<VitalDetailsModalProps> = ({ patient, onClose }) => {
  const [mode, setMode] = useState<VitalMode>('present');

  const [sysStr, diaStr] = patient.vitals.bloodPressure.split('/');
  const sysLatest = Number(sysStr) || 120;
  const diaLatest = Number(diaStr) || 80;
  const sysPrev = sysLatest - 4;
  const diaPrev = diaLatest - 2;

  const hrLatest = patient.vitals.heartRate;
  const hrPrev = hrLatest - 3;

  const wtLatest = patient.vitals.weightKg;
  const wtPrev = Number((wtLatest + 0.6).toFixed(1));

  const tempLatest = 98.6;
  const tempPrev = 99.2;

  const bmiLatest = patient.vitals.bmi;
  const bmiPrev = Number((bmiLatest + 0.2).toFixed(1));

  const spo2Latest = 99;
  const spo2Prev = 98;

  const vitalCards = [
    {
      key: 'bp',
      title: 'Blood Pressure (BP)',
      sub: 'Recorded blood pressure measurement.',
      icon: Heart,
      iconCls: 'bg-rose-50 text-rose-500',
      latest: `${sysLatest}/${diaLatest}`,
      prev: `${sysPrev}/${diaPrev}`,
      unit: 'mmHg',
      delta: `+4/+2 mmHg`,
      status: sysLatest > 130 ? 'Elevated' : 'Normal',
      chartA: [sysPrev, sysLatest],
      chartB: [diaPrev, diaLatest],
      min: 60,
      max: 150,
    },
    {
      key: 'hr',
      title: 'Heart Rate (Pulse)',
      sub: 'Recorded heart rate measurement.',
      icon: HeartPulse,
      iconCls: 'bg-sky-50 text-sky-500',
      latest: `${hrLatest}`,
      prev: `${hrPrev}`,
      unit: 'bpm',
      delta: `+3 bpm`,
      status: hrLatest > 100 ? 'Elevated' : 'Normal',
      chartA: [hrPrev, hrLatest],
      min: 50,
      max: 110,
    },
    {
      key: 'wt',
      title: 'Weight',
      sub: 'Recorded body weight measurement.',
      icon: Scale,
      iconCls: 'bg-emerald-50 text-emerald-600',
      latest: `${wtLatest}`,
      prev: `${wtPrev}`,
      unit: 'kg',
      delta: `-0.6 kg`,
      status: 'Normal',
      chartA: [wtPrev, wtLatest],
      min: Math.floor(wtLatest - 5),
      max: Math.ceil(wtLatest + 5),
    },
    {
      key: 'temp',
      title: 'Temperature',
      sub: 'Recorded body temperature measurement.',
      icon: Thermometer,
      iconCls: 'bg-amber-50 text-amber-600',
      latest: `${tempLatest}`,
      prev: `${tempPrev}`,
      unit: '°F',
      delta: `-0.6 °F`,
      status: 'Normal',
      chartA: [tempPrev, tempLatest],
      min: 96,
      max: 101,
    },
    {
      key: 'bmi',
      title: 'BMI',
      sub: 'Body Mass Index calculated from recorded measurements.',
      icon: Activity,
      iconCls: 'bg-pink-50 text-pink-600',
      latest: `${bmiLatest}`,
      prev: `${bmiPrev}`,
      unit: 'kg/m²',
      delta: `-0.2 kg/m²`,
      status: bmiLatest > 25 ? 'Elevated' : 'Normal',
      chartA: [bmiPrev, bmiLatest],
      min: 15,
      max: 35,
    },
    {
      key: 'spo2',
      title: 'SpO2',
      sub: 'Peripheral capillary oxygen saturation.',
      icon: Wind,
      iconCls: 'bg-teal-50 text-teal-600',
      latest: `${spo2Latest}`,
      prev: `${spo2Prev}`,
      unit: '%',
      delta: `+1 %`,
      status: 'Normal',
      chartA: [spo2Prev, spo2Latest],
      min: 92,
      max: 100,
    },
  ];

  const renderTrendChart = (a: number[], min: number, max: number, b?: number[]) => {
    const mapY = (v: number) => 78 - ((v - min) / (max - min || 1)) * 56;
    const y1 = mapY(a[0]);
    const y2 = mapY(a[1]);
    return (
      <div className="p-3 rounded-xl bg-slate-50/80 border border-slate-100">
        <svg viewBox="0 0 280 96" className="w-full h-24">
          {[22, 50, 78].map((y) => (
            <line key={y} x1="28" x2="256" y1={y} y2={y} stroke="#e2e8f0" strokeDasharray="3 3" />
          ))}
          <line x1="36" y1={y1} x2="248" y2={y2} stroke="#0284c7" strokeWidth="2.5" />
          <circle cx="36" cy={y1} r="4.5" fill="#fff" stroke="#0284c7" strokeWidth="2.5" />
          <circle cx="248" cy={y2} r="4.5" fill="#fff" stroke="#7c3aed" strokeWidth="2.5" />
          {b && (
            <>
              <line x1="36" y1={mapY(b[0])} x2="248" y2={mapY(b[1])} stroke="#e11d48" strokeWidth="2.5" />
              <circle cx="36" cy={mapY(b[0])} r="4.5" fill="#fff" stroke="#e11d48" strokeWidth="2.5" />
              <circle cx="248" cy={mapY(b[1])} r="4.5" fill="#fff" stroke="#e11d48" strokeWidth="2.5" />
            </>
          )}
        </svg>
        <div className="flex justify-between text-[10px] text-slate-400 px-4">
          <span>05 Feb 2026</span>
          <span>{patient.appointmentDate}</span>
        </div>
      </div>
    );
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/45 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden">
        {/* Top Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="w-10 h-10 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <HeartPulse className="w-5 h-5" />
            </span>
            <div>
              <h3 className="text-lg font-bold text-slate-900">Vital Details</h3>
              <p className="text-xs text-slate-400">Track and monitor all vital signs for this patient.</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setMode('previous')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold border transition cursor-pointer ${
                mode === 'previous'
                  ? 'bg-sky-50 border-sky-200 text-sky-700'
                  : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Previous
            </button>
            <button
              onClick={() => setMode('present')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold border transition cursor-pointer ${
                mode === 'present'
                  ? 'bg-sky-50 border-sky-200 text-sky-700'
                  : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              <Activity className="w-3.5 h-3.5" /> Present
            </button>
            <button
              onClick={() => setMode('compare')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold border transition cursor-pointer ${
                mode === 'compare'
                  ? 'bg-purple-100 border-purple-300 text-purple-800'
                  : 'bg-purple-50/70 border-purple-200 text-purple-700 hover:bg-purple-100'
              }`}
            >
              <Activity className="w-3.5 h-3.5" /> Compare
            </button>
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-full hover:bg-slate-100 text-slate-500 flex items-center justify-center cursor-pointer ml-1"
              aria-label="Close"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="p-6 overflow-y-auto space-y-4 bg-[#f8fafc] flex-1">
          {/* Patient Summary Strip */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-3.5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-sky-50 text-sky-700 font-bold text-sm flex items-center justify-center">
                {patient.name.charAt(0)}
              </div>
              <div>
                <p className="text-sm font-bold text-slate-900">{patient.name}</p>
                <p className="text-[11px] text-slate-500">
                  UHID: {patient.uhid} | Age: {patient.age} Y | Gender: {patient.gender}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-slate-50 border border-slate-200 text-[11px] font-medium text-slate-600">
                <Calendar className="w-3.5 h-3.5 text-slate-400" />
                Latest: {patient.appointmentDate}
              </span>
              <span className="px-3 py-1 rounded-xl bg-emerald-100 text-emerald-700 text-[11px] font-bold">
                6 readings
              </span>
            </div>
          </div>

          {/* Mode Subtitle Banner */}
          <div className="bg-white rounded-xl border border-slate-200/80 px-4 py-2.5 flex items-center justify-between text-xs">
            <span className="font-semibold text-sky-700">
              {mode === 'present'
                ? 'Present visit – Current vital readings and latest trend.'
                : mode === 'previous'
                ? 'Previous visit (05 Feb 2026) – Historical vital readings.'
                : 'Comparing previous record with latest record'}
            </span>
            {mode === 'compare' && (
              <div className="flex items-center gap-3 text-[11px] font-semibold">
                <span className="text-sky-600">— Previous</span>
                <span className="text-purple-600">— Latest</span>
              </div>
            )}
          </div>

          {/* Vital Cards */}
          {vitalCards.map((vc) => {
            const Icon = vc.icon;
            const readingVal = mode === 'previous' ? vc.prev : vc.latest;
            const readingDate = mode === 'previous' ? '05 Feb 2026' : patient.appointmentDate;

            return (
              <div key={vc.key} className="bg-white rounded-2xl border border-slate-200/80 p-4 space-y-3">
                <div className="flex items-center gap-2.5">
                  <span className={`w-9 h-9 rounded-full flex items-center justify-center ${vc.iconCls}`}>
                    <Icon className="w-4 h-4" />
                  </span>
                  <div>
                    <h4 className="text-sm font-bold text-slate-900">{vc.title}</h4>
                    <p className="text-[11px] text-slate-400">{vc.sub}</p>
                  </div>
                </div>

                {mode !== 'compare' ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="p-3.5 rounded-xl bg-slate-50/70 border border-slate-100 text-center">
                      <p className="text-[11px] text-slate-400">
                        {mode === 'previous' ? 'Previous reading' : 'Latest reading'}
                      </p>
                      <p className="text-2xl font-extrabold text-rose-600 mt-1">
                        {readingVal}{' '}
                        <span className="text-xs font-normal text-slate-500">{vc.unit}</span>
                      </p>
                      <p className="text-[10px] text-slate-400 mt-1">{readingDate}</p>
                    </div>
                    <div className="p-3.5 rounded-xl bg-slate-50/70 border border-slate-100 text-center flex flex-col items-center justify-center">
                      <p className="text-[11px] text-slate-400">Clinical status</p>
                      <span
                        className={`mt-1.5 px-3 py-0.5 rounded-full text-xs font-bold ${
                          vc.status === 'Elevated'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-sky-100 text-sky-700'
                        }`}
                      >
                        {vc.status}
                      </span>
                      <p className="text-[10px] text-slate-400 mt-1.5">{readingDate}</p>
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-center">
                    <div className="lg:col-span-6 space-y-2.5">
                      <div className="grid grid-cols-2 gap-2.5 text-center">
                        <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                          <p className="text-[10px] text-slate-400">Latest reading</p>
                          <p className="text-lg font-extrabold text-rose-600 mt-0.5">
                            {vc.latest} <span className="text-[10px] font-normal text-slate-500">{vc.unit}</span>
                          </p>
                          <p className="text-[10px] text-slate-400">{patient.appointmentDate}</p>
                        </div>
                        <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                          <p className="text-[10px] text-slate-400">Previous reading</p>
                          <p className="text-lg font-extrabold text-sky-700 mt-0.5">
                            {vc.prev} <span className="text-[10px] font-normal text-slate-500">{vc.unit}</span>
                          </p>
                          <p className="text-[10px] text-slate-400">05 Feb 2026</p>
                        </div>
                      </div>
                      <div className="p-2.5 rounded-xl bg-emerald-50/70 border border-emerald-100 text-center">
                        <p className="text-[10px] text-slate-500">Change</p>
                        <p className="text-sm font-extrabold text-emerald-700">{vc.delta}</p>
                        <p className="text-[10px] text-slate-400">Latest vs previous</p>
                      </div>
                    </div>
                    <div className="lg:col-span-6">
                      <p className="text-xs font-bold text-slate-700 mb-1.5">
                        {vc.title} Trend ({vc.unit})
                      </p>
                      {renderTrendChart(vc.chartA, vc.min, vc.max, vc.chartB)}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Footer */}
        <div className="px-6 py-3 border-t border-slate-100 bg-white flex items-center justify-between text-xs">
          <span className="inline-flex items-center gap-1.5 text-slate-500">
            <ShieldCheck className="w-4 h-4 text-slate-400" />
            {mode === 'compare' ? 'Blue: previous | Purple: latest' : 'Present visit | Normal / Critical status'}
          </span>
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold cursor-pointer"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
