import React, { useMemo, useState } from 'react';
import {
  Activity,
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Bell,
  Calendar,
  CheckCircle2,
  FileText,
  FlaskConical,
  Printer,
  Search,
  ShieldCheck,
  User,
  X,
} from 'lucide-react';
import type { PatientLabOrder } from '../data/patientClinicalData';
import type { Patient } from '../types/gastro';

interface LaboratoryTestModalProps {
  patient: Patient;
  initialLab: PatientLabOrder;
  onClose: () => void;
}

interface LabParamCard {
  name: string;
  presentVal: string;
  prevVal: string;
  unit: string;
  ref: string;
  status: 'Normal' | 'High' | 'Low';
  pctChange: string;
}

export const LaboratoryTestModal: React.FC<LaboratoryTestModalProps> = ({
  patient,
  initialLab,
  onClose,
}) => {
  const [mode, setMode] = useState<'present' | 'previous' | 'compare'>('present');
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState<'all' | 'abnormal' | 'normal'>('all');
  const [showReportNotice, setShowReportNotice] = useState(false);

  const allParams: LabParamCard[] = useMemo(() => {
    const base = (initialLab.parameters || []).map((p) => {
      const num = parseFloat(p.result);
      const prev = Number.isNaN(num)
        ? p.result
        : (num * 1.06).toFixed(p.result.includes('.') ? 1 : 0);
      const pct = Number.isNaN(num) || num === 0
        ? '0.0%'
        : `${(((num - parseFloat(prev)) / parseFloat(prev)) * 100).toFixed(1)}%`;
      return {
        name: p.name,
        presentVal: p.result,
        prevVal: prev,
        unit: p.unit,
        ref: p.ref,
        status: (p.flag === 'High' ? 'High' : 'Normal') as 'Normal' | 'High' | 'Low',
        pctChange: pct,
      };
    });

    // Supplement with standard GI & CBC parameters so the grid is rich like the video
    const giExtras: LabParamCard[] = [
      { name: 'Hemoglobin (Hb)', presentVal: '13.6', prevVal: '13.2', unit: 'g/dL', ref: '12.0 – 16.0', status: 'Normal', pctChange: '+3.0%' },
      { name: 'ALP (Alkaline Phos.)', presentVal: '94', prevVal: '98', unit: 'U/L', ref: '44 – 147', status: 'Normal', pctChange: '-4.1%' },
      { name: 'GGT', presentVal: '42', prevVal: '48', unit: 'U/L', ref: '9 – 48', status: 'Normal', pctChange: '-12.5%' },
      { name: 'Serum Lipase', presentVal: '38', prevVal: '41', unit: 'U/L', ref: '13 – 60', status: 'Normal', pctChange: '-7.3%' },
      { name: 'Serum Amylase', presentVal: '62', prevVal: '65', unit: 'U/L', ref: '28 – 100', status: 'Normal', pctChange: '-4.6%' },
      { name: 'WBC Count', presentVal: '7.1', prevVal: '7.4', unit: '10^3/µL', ref: '4.5 – 11.0', status: 'Normal', pctChange: '-4.1%' },
      { name: 'Platelet Count', presentVal: '215', prevVal: '210', unit: '10^3/µL', ref: '150 – 400', status: 'Normal', pctChange: '+2.4%' },
      { name: 'INR', presentVal: '1.08', prevVal: '1.10', unit: 'ratio', ref: '0.8 – 1.2', status: 'Normal', pctChange: '-1.8%' },
    ];

    const existingNames = new Set(base.map((b) => b.name.toLowerCase()));
    return [...base, ...giExtras.filter((e) => !existingNames.has(e.name.toLowerCase()))];
  }, [initialLab]);

  const abnormalCount = allParams.filter((p) => p.status !== 'Normal').length;
  const normalCount = allParams.length - abnormalCount;

  const filteredParams = useMemo(() => {
    return allParams.filter((p) => {
      const matchSearch = p.name.toLowerCase().includes(search.toLowerCase());
      const matchFilter =
        filterStatus === 'all' ||
        (filterStatus === 'abnormal' && p.status !== 'Normal') ||
        (filterStatus === 'normal' && p.status === 'Normal');
      return matchSearch && matchFilter;
    });
  }, [allParams, search, filterStatus]);

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/45 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-5xl max-h-[90vh] flex flex-col overflow-hidden">
        {/* Top Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between gap-3">
          {mode === 'compare' ? (
            <>
              <button
                onClick={() => setMode('present')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" /> Back
              </button>
              <h3 className="text-base font-bold text-slate-900">Laboratory Comparison</h3>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" /> Print
                </button>
                <button
                  onClick={onClose}
                  className="w-8 h-8 rounded-full hover:bg-slate-100 text-slate-500 flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </>
          ) : (
            <>
              <div className="flex items-center gap-2.5">
                <span className="w-2.5 h-2.5 rounded-full bg-sky-500" />
                <h3 className="text-base font-bold text-slate-900">Laboratory Test</h3>
              </div>
              <div className="flex items-center gap-2.5">
                <span className="w-8 h-8 rounded-full bg-slate-50 border border-slate-200 text-slate-500 flex items-center justify-center">
                  <Bell className="w-4 h-4" />
                </span>
                <span className="w-8 h-8 rounded-full bg-teal-600 text-white font-bold text-xs flex items-center justify-center">
                  {patient.name.charAt(0)}
                </span>
                <button
                  onClick={onClose}
                  className="w-8 h-8 rounded-full hover:bg-slate-100 text-slate-500 flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </>
          )}
        </div>

        {/* Scrollable Content */}
        <div className="p-6 overflow-y-auto space-y-4 bg-[#f8fafc] flex-1">
          {/* Patient + Test Meta Strip */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-3.5 flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-3">
              <span className="w-9 h-9 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                <User className="w-4 h-4" />
              </span>
              <div>
                <p className="font-bold text-slate-900">{patient.name}</p>
                <p className="text-[11px] text-slate-500">
                  UHID: {patient.uhid} | {patient.gender} | {patient.age} Years
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center shrink-0">
                <FlaskConical className="w-4 h-4" />
              </span>
              <div>
                <p className="font-bold text-slate-900">{initialLab.testName}</p>
                <p className="text-[11px] text-slate-500">{initialLab.specimen}</p>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center shrink-0">
                <Calendar className="w-4 h-4" />
              </span>
              <div>
                <p className="text-[10px] text-slate-400">
                  {mode === 'compare' ? 'Comparison Period' : 'Report Date'}
                </p>
                <p className="font-bold text-slate-800">
                  {mode === 'compare'
                    ? `02 Feb 2026 vs ${patient.appointmentDate}`
                    : mode === 'previous'
                    ? '02 Feb 2026, 10:30 AM'
                    : initialLab.requestDate}
                </p>
              </div>
            </div>

            {mode !== 'compare' && (
              <div className="flex items-center gap-2">
                <div className="inline-flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200/80">
                  <button
                    onClick={() => setMode('previous')}
                    className={`px-3 py-1 rounded-lg font-semibold cursor-pointer ${
                      mode === 'previous' ? 'bg-[#3898c6] text-white' : 'text-slate-600'
                    }`}
                  >
                    Previous
                  </button>
                  <button
                    onClick={() => setMode('present')}
                    className={`px-3 py-1 rounded-lg font-semibold cursor-pointer ${
                      mode === 'present' ? 'bg-[#3898c6] text-white' : 'text-slate-600'
                    }`}
                  >
                    Present
                  </button>
                </div>
                <button
                  onClick={() => setMode('compare')}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-sky-50 text-slate-700 font-semibold cursor-pointer"
                >
                  <Activity className="w-3.5 h-3.5 text-sky-600" /> Compare
                </button>
              </div>
            )}
          </div>

          {/* Controls Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <FlaskConical className="w-4 h-4 text-sky-600" />
              <h4 className="text-sm font-bold text-slate-900">
                {mode === 'compare' ? 'Test Parameters — Comparison' : 'Test Parameters'}
              </h4>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs">
              <button
                onClick={() => {
                  setShowReportNotice(true);
                  setTimeout(() => setShowReportNotice(false), 2500);
                  window.print();
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#3898c6] hover:bg-[#2d83ad] text-white font-semibold cursor-pointer"
              >
                <FileText className="w-3.5 h-3.5" />
                {mode === 'compare'
                  ? 'Compare Report'
                  : mode === 'previous'
                  ? 'Previous Report'
                  : 'Present Report'}
              </button>

              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search parameters..."
                  className="pl-8 pr-3 py-2 rounded-xl bg-white border border-slate-200 text-xs outline-none w-44"
                />
              </div>

              <button
                onClick={() => setFilterStatus('all')}
                className={`px-3 py-1.5 rounded-xl font-semibold border cursor-pointer ${
                  filterStatus === 'all'
                    ? 'bg-[#3898c6] border-[#3898c6] text-white'
                    : 'bg-white border-slate-200 text-slate-600'
                }`}
              >
                All ({allParams.length})
              </button>
              <button
                onClick={() => setFilterStatus('abnormal')}
                className={`px-3 py-1.5 rounded-xl font-semibold border cursor-pointer ${
                  filterStatus === 'abnormal'
                    ? 'bg-rose-600 border-rose-600 text-white'
                    : 'bg-white border-slate-200 text-slate-600'
                }`}
              >
                Abnormal ({abnormalCount})
              </button>
              <button
                onClick={() => setFilterStatus('normal')}
                className={`px-3 py-1.5 rounded-xl font-semibold border cursor-pointer ${
                  filterStatus === 'normal'
                    ? 'bg-[#3898c6] border-[#3898c6] text-white'
                    : 'bg-white border-slate-200 text-slate-600'
                }`}
              >
                Normal ({normalCount})
              </button>
            </div>
          </div>

          {showReportNotice && (
            <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800">
              Preparing BloomLife Hospital Laboratory Report for {patient.name}...
            </div>
          )}

          {/* Parameter Grid */}
          {mode !== 'compare' ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
              {filteredParams.map((p) => {
                const isAbn = p.status !== 'Normal';
                const val = mode === 'previous' ? p.prevVal : p.presentVal;
                return (
                  <div
                    key={p.name}
                    className={`p-3.5 rounded-2xl border transition ${
                      isAbn
                        ? 'bg-rose-50/70 border-rose-200'
                        : 'bg-white border-slate-200/80'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-1">
                      <p className="text-[11px] font-bold text-slate-800 leading-tight">{p.name}</p>
                      <span
                        className={`inline-flex items-center gap-0.5 text-[10px] font-bold shrink-0 ${
                          isAbn ? 'text-rose-600' : 'text-emerald-600'
                        }`}
                      >
                        {isAbn ? (
                          <AlertCircle className="w-3 h-3" />
                        ) : (
                          <CheckCircle2 className="w-3 h-3" />
                        )}
                        {p.status}
                      </span>
                    </div>
                    <p
                      className={`text-xl font-extrabold mt-2 ${
                        isAbn ? 'text-rose-600' : 'text-slate-900'
                      }`}
                    >
                      {val}
                    </p>
                    <p className="text-[10px] text-slate-500">{p.unit}</p>
                    <p className="text-[10px] text-slate-400 mt-1">Ref: {p.ref}</p>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {filteredParams.map((p) => {
                const isAbn = p.status !== 'Normal';
                return (
                  <div
                    key={p.name}
                    className={`p-4 rounded-2xl border ${
                      isAbn ? 'bg-rose-50/60 border-rose-200' : 'bg-white border-slate-200/80'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-3">
                      <p className="text-xs font-bold text-slate-900">{p.name}</p>
                      <span
                        className={`text-[10px] font-bold ${
                          isAbn ? 'text-rose-600' : 'text-emerald-600'
                        }`}
                      >
                        {p.pctChange}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-lg font-extrabold text-sky-700">{p.prevVal}</p>
                        <p className="text-[10px] text-slate-400">{p.unit}</p>
                        <p className="text-[10px] text-slate-400 mt-1">02 Feb 2026</p>
                      </div>
                      <ArrowRight className="w-4 h-4 text-slate-400" />
                      <div className="text-right">
                        <p
                          className={`text-lg font-extrabold ${
                            isAbn ? 'text-rose-600' : 'text-sky-700'
                          }`}
                        >
                          {p.presentVal}
                        </p>
                        <p className="text-[10px] text-slate-400">{p.unit}</p>
                        <p className="text-[10px] text-slate-400 mt-1">{patient.appointmentDate}</p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-3 border-t border-slate-100 bg-white flex items-center justify-between text-xs">
          <span className="inline-flex items-center gap-1.5 text-slate-500">
            <ShieldCheck className="w-4 h-4 text-slate-400" />
            Laboratory test parameters
          </span>
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-[#3898c6] hover:bg-[#2d83ad] text-white font-semibold cursor-pointer"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
