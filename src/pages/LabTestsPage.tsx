import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Download,
  Droplets,
  Eye,
  FileText,
  Filter,
  FlaskConical,
  History,
  Loader2,
  Plus,
  Printer,
  Ruler,
  Scale,
  Search,
  TrendingUp,
  Users,
  X,
} from 'lucide-react';
import type { Patient } from '../types/gastro';
import { getPatientClinicalBundle } from '../data/patientClinicalData';
import type { PatientLabOrder } from '../data/patientClinicalData';
import { PatientAvatar } from '../components/PatientAvatar';

interface LabTestsPageProps {
  patients: Patient[];
  selectedPatientId: string;
  onSelectPatient: (id: string) => void;
}

type LabSubTab =
  | 'Overview'
  | 'Lab Tests'
  | 'Results & Reports'
  | 'Liver Profile (LFT)'
  | 'Stool Tests'
  | 'GI Panel'
  | 'History';

interface LabOrderRow {
  id: string;
  patientId: string;
  testName: string;
  indication: string;
  requestDate: string;
  specimen: string;
  status: 'Completed' | 'In Process' | 'Pending Collection';
  priority: 'High' | 'Normal';
  category: 'LFT' | 'Stool' | 'GI Panel' | 'Hematology';
  parameters?: { name: string; result: string; unit: string; ref: string; flag: 'Normal' | 'High' }[];
}

const KPI_CARDS = [
  { label: 'Total Requests', value: '428', delta: '+12.4%', icon: FlaskConical, iconBg: 'bg-purple-100 text-purple-600' },
  { label: 'Completed', value: '312', icon: CheckCircle2, iconBg: 'bg-emerald-100 text-emerald-600' },
  { label: 'In Process', value: '46', icon: Loader2, iconBg: 'bg-sky-100 text-sky-600' },
  { label: 'Sample Collected', value: '32', icon: Clock, iconBg: 'bg-amber-100 text-amber-600' },
  { label: 'Pending Review', value: '18', icon: AlertCircle, iconBg: 'bg-rose-100 text-rose-600' },
  { label: 'GI Panel (This Month)', value: '146', icon: FileText, iconBg: 'bg-indigo-100 text-indigo-600' },
];

const GI_PANELS = [
  { title: 'Liver Function Panel (LFT)', specimen: 'Blood (Serum)', cat: 'LFT' as const, bg: 'bg-sky-50 border-sky-200 text-sky-800' },
  { title: 'Hepatitis Screening', specimen: 'Blood (Serum)', cat: 'GI Panel' as const, bg: 'bg-indigo-50 border-indigo-200 text-indigo-800' },
  { title: 'Pancreatic Enzymes', specimen: 'Blood (Serum)', cat: 'GI Panel' as const, bg: 'bg-amber-50 border-amber-200 text-amber-800' },
  { title: 'Stool Analysis', specimen: 'Stool', cat: 'Stool' as const, bg: 'bg-emerald-50 border-emerald-200 text-emerald-800' },
  { title: 'H. pylori Testing', specimen: 'Stool', cat: 'Stool' as const, bg: 'bg-rose-50 border-rose-200 text-rose-800' },
  { title: 'IBD Markers (CRP, Calprotectin)', specimen: 'Stool / Blood', cat: 'Stool' as const, bg: 'bg-purple-50 border-purple-200 text-purple-800' },
];

export const LabTestsPage: React.FC<LabTestsPageProps> = ({
  patients,
  selectedPatientId,
  onSelectPatient,
}) => {
  const patient = patients.find((p) => p.id === selectedPatientId) || patients[2] || patients[0];

  const [search, setSearch] = useState('');
  const [listFilter, setListFilter] = useState<'All' | 'Active' | 'In Patient' | 'Follow-up'>('All');
  const [currentPage, setCurrentPage] = useState(1);

  const [activeTab, setActiveTab] = useState<LabSubTab>('Lab Tests');
  const bundle = useMemo(() => getPatientClinicalBundle(patient), [patient]);
  const [orders, setOrders] = useState<LabOrderRow[]>(
    bundle.labOrders.map((o: PatientLabOrder) => ({ ...o, patientId: patient.id }))
  );

  useEffect(() => {
    setOrders(bundle.labOrders.map((o: PatientLabOrder) => ({ ...o, patientId: patient.id })));
    setSelectedOrder(null);
  }, [bundle, patient.id]);
  const [typeFilter, setTypeFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');

  const [selectedOrder, setSelectedOrder] = useState<LabOrderRow | null>(null);
  const [showNewOrder, setShowNewOrder] = useState(false);
  const [showTrendModal, setShowTrendModal] = useState(false);

  const [newTestName, setNewTestName] = useState('Liver Function Test (LFT)');
  const [newIndication, setNewIndication] = useState('Routine GI & hepatic evaluation');
  const [newSpecimen, setNewSpecimen] = useState('Blood (Serum)');
  const [newPriority, setNewPriority] = useState<'High' | 'Normal'>('Normal');

  const getPatientBadge = (p: Patient) => {
    if (p.status === 'Ongoing') return { label: 'In Patient', cls: 'bg-sky-100 text-sky-700' };
    if (p.priority === 'Medium') return { label: 'Follow-up', cls: 'bg-amber-100 text-amber-700' };
    return { label: 'Active', cls: 'bg-emerald-100 text-emerald-700' };
  };

  const filteredPatients = useMemo(() => {
    return patients.filter((p) => {
      const q = search.toLowerCase();
      const matchSearch =
        p.name.toLowerCase().includes(q) ||
        p.uhid.toLowerCase().includes(q) ||
        p.visitReason.toLowerCase().includes(q);
      const badge = getPatientBadge(p).label;
      const matchFilter = listFilter === 'All' || badge === listFilter;
      return matchSearch && matchFilter;
    });
  }, [patients, search, listFilter]);

  const pageSize = 5;
  const totalPages = Math.max(1, Math.ceil(filteredPatients.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const pagedPatients = filteredPatients.slice((safePage - 1) * pageSize, safePage * pageSize);

  const visibleOrders = useMemo(() => {
    return orders.filter((o) => {
      if (activeTab === 'Liver Profile (LFT)' && o.category !== 'LFT') return false;
      if (activeTab === 'Stool Tests' && o.category !== 'Stool') return false;
      if (activeTab === 'GI Panel' && o.category !== 'GI Panel') return false;
      const matchType = typeFilter === 'All' || o.category === typeFilter;
      const matchStatus = statusFilter === 'All' || o.status === statusFilter;
      return matchType && matchStatus;
    });
  }, [orders, activeTab, typeFilter, statusFilter]);

  const handleCreateOrder = (e: React.FormEvent) => {
    e.preventDefault();
    const cat: LabOrderRow['category'] = newTestName.toLowerCase().includes('stool') || newTestName.toLowerCase().includes('pylori') || newTestName.toLowerCase().includes('ibd')
      ? 'Stool'
      : newTestName.toLowerCase().includes('liver') || newTestName.toLowerCase().includes('lft')
      ? 'LFT'
      : 'GI Panel';
    setOrders((prev) => [
      {
        id: `lo-${Date.now()}`,
        patientId: patient.id,
        testName: newTestName,
        indication: newIndication || 'GI Evaluation',
        requestDate: '17 Mar 2026, 10:15 AM',
        specimen: newSpecimen,
        status: 'Pending Collection',
        priority: newPriority,
        category: cat,
      },
      ...prev,
    ]);
    setShowNewOrder(false);
  };

  const prefix = patient.gender === 'Male' ? 'Mr.' : 'Mrs.';

  return (
    <div className="space-y-4">
      {/* Header */}
      <div>
        <h1 className="text-xl font-bold text-slate-900">Lab Tests</h1>
        <p className="text-xs text-slate-500 mt-0.5">
          Order, track and review gastrointestinal and liver related laboratory investigations.
        </p>
      </div>

      {/* 6 KPI Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-3">
        {KPI_CARDS.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div key={kpi.label} className="soft-card px-3.5 py-3 flex items-center gap-3 rounded-2xl">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${kpi.iconBg}`}>
                <Icon className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <p className="text-[11px] text-slate-500 truncate">{kpi.label}</p>
                <div className="flex items-baseline gap-1.5 mt-0.5">
                  <span className="text-lg font-extrabold text-slate-900 leading-none">{kpi.value}</span>
                  {kpi.delta && (
                    <span className="text-[10px] font-bold text-emerald-600">▲ {kpi.delta}</span>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* 2-Column Main Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left Sidebar: Patient List */}
        <aside className="lg:col-span-3 soft-card p-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <FlaskConical className="w-4 h-4 text-sky-600" />
                <h2 className="text-sm font-bold text-slate-800">Patient List (1,248)</h2>
              </div>
              <div className="flex items-center gap-1.5">
                {listFilter !== 'All' && (
                  <span className="px-2 py-0.5 rounded-md bg-sky-50 text-sky-700 text-[10px] font-semibold">
                    {listFilter}
                  </span>
                )}
                <button
                  onClick={() => {
                    setCurrentPage(1);
                    setListFilter((prev) =>
                      prev === 'All'
                        ? 'Active'
                        : prev === 'Active'
                        ? 'In Patient'
                        : prev === 'In Patient'
                        ? 'Follow-up'
                        : 'All'
                    );
                  }}
                  className="p-1.5 rounded-lg border border-slate-200 text-slate-500 hover:text-slate-800 cursor-pointer"
                  title="Filter Patient List"
                >
                  <Filter className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="relative mb-3">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setCurrentPage(1);
                }}
                placeholder="Search by name / UHID / Phone..."
                className="w-full pl-8 pr-3 py-2 rounded-xl bg-slate-50 border border-slate-200/80 text-xs outline-none focus:border-sky-400 focus:bg-white"
              />
            </div>

            <div className="space-y-1.5">
              {pagedPatients.map((p) => {
                const isSelected = p.id === patient.id;
                const badge = getPatientBadge(p);
                return (
                  <button
                    key={p.id}
                    onClick={() => onSelectPatient(p.id)}
                    className={`w-full flex items-center justify-between gap-2 p-2.5 rounded-xl border text-left transition cursor-pointer ${
                      isSelected
                        ? 'bg-sky-50 border-sky-200 shadow-2xs'
                        : 'bg-white border-transparent hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <PatientAvatar name={p.name} bgClass={p.avatarBg} textClass={p.avatarText} size="sm" />
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-slate-800 truncate">{p.name}</p>
                        <p className="text-[11px] text-slate-500 truncate">{p.visitReason}</p>
                      </div>
                    </div>
                    <span className={`px-2 py-0.5 rounded-md text-[10px] font-semibold shrink-0 ${badge.cls}`}>
                      {badge.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex items-center justify-between pt-3 mt-3 border-t border-slate-100 text-[11px] text-slate-500">
            <button
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={safePage === 1}
              className="p-1 hover:text-slate-800 disabled:opacity-40 cursor-pointer"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
            <div className="flex items-center gap-1">
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
                <button
                  key={n}
                  onClick={() => setCurrentPage(n)}
                  className={`w-6 h-6 rounded-md flex items-center justify-center cursor-pointer ${
                    safePage === n ? 'bg-sky-600 text-white font-bold' : 'hover:bg-slate-100 text-slate-600'
                  }`}
                >
                  {n}
                </button>
              ))}
            </div>
            <button
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={safePage === totalPages}
              className="p-1 hover:text-slate-800 disabled:opacity-40 cursor-pointer"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </aside>

        {/* Right Main Panel */}
        <div className="lg:col-span-9 space-y-4">
          {/* Patient Header & Lab Sub-Tabs */}
          <section className="soft-card p-5 space-y-4">
            <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <PatientAvatar
                  name={patient.name}
                  bgClass={patient.avatarBg}
                  textClass={patient.avatarText}
                  size="lg"
                />
                <div>
                  <div className="flex flex-wrap items-baseline gap-2.5">
                    <h2 className="text-lg font-bold text-slate-900">
                      {prefix} {patient.name}
                    </h2>
                    <span className="text-xs text-slate-500 font-mono">UHID: {patient.uhid}</span>
                  </div>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-600 mt-1.5">
                    <span className="inline-flex items-center gap-1">
                      <Users className="w-3.5 h-3.5 text-slate-400" /> {patient.age} Years
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Scale className="w-3.5 h-3.5 text-slate-400" /> {patient.vitals.weightKg} kg
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Ruler className="w-3.5 h-3.5 text-slate-400" /> 170 cm
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Droplets className="w-3.5 h-3.5 text-rose-500" /> {patient.bloodGroup}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200 text-[11px] font-semibold">
                      {patient.diagnosis}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  onClick={() => setShowNewOrder(true)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-semibold shadow-xs cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /> New Lab Order
                </button>
                <button
                  onClick={() => setActiveTab('History')}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold cursor-pointer"
                >
                  <History className="w-3.5 h-3.5" /> Lab History
                </button>
                <button
                  onClick={() => setShowTrendModal(true)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold cursor-pointer"
                >
                  <TrendingUp className="w-3.5 h-3.5" /> Results Trend
                </button>
              </div>
            </div>

            {/* 7 Sub-Tabs */}
            <div className="flex items-center gap-1.5 overflow-x-auto pt-2 border-t border-slate-100">
              {(
                [
                  'Overview',
                  'Lab Tests',
                  'Results & Reports',
                  'Liver Profile (LFT)',
                  'Stool Tests',
                  'GI Panel',
                  'History',
                ] as LabSubTab[]
              ).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition cursor-pointer ${
                    activeTab === tab
                      ? 'bg-sky-100 text-sky-700'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </section>

          {/* 1. OVERVIEW TAB (Extracted from HMS PDF Page 15) */}
          {activeTab === 'Overview' && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                {[
                  { label: 'Hemoglobin', val: '14.5', unit: 'g/dL', cls: 'bg-rose-50 border-rose-200 text-rose-700' },
                  { label: 'ALT (SGPT)', val: '72', unit: 'U/L', cls: 'bg-amber-50 border-amber-200 text-amber-700' },
                  { label: 'Total Bilirubin', val: '1.8', unit: 'mg/dL', cls: 'bg-sky-50 border-sky-200 text-sky-700' },
                  { label: 'Serum Lipase', val: '38', unit: 'U/L', cls: 'bg-emerald-50 border-emerald-200 text-emerald-700' },
                  { label: 'Albumin', val: '3.6', unit: 'g/dL', cls: 'bg-purple-50 border-purple-200 text-purple-700' },
                ].map((m) => (
                  <div key={m.label} className={`p-3 rounded-2xl border ${m.cls}`}>
                    <p className="text-[11px] font-semibold opacity-80">{m.label}</p>
                    <p className="text-lg font-extrabold mt-0.5">
                      {m.val} <span className="text-[10px] font-normal">{m.unit}</span>
                    </p>
                  </div>
                ))}
              </div>

              <section className="soft-card p-5 space-y-3">
                <h3 className="text-sm font-bold text-slate-800">
                  Gastroenterology Lab Summary · {prefix} {patient.name}
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
                    <p className="font-bold text-slate-800">Parameters Checked</p>
                    <p className="text-slate-600">• LFT (ALT, AST, ALP, Bilirubin, Albumin)</p>
                    <p className="text-slate-600">• Pancreatic (Amylase, Lipase)</p>
                    <p className="text-slate-600">• Stool (H. pylori, Calprotectin, Occult Blood)</p>
                  </div>
                  <div className="p-3.5 rounded-xl bg-emerald-50/50 border border-emerald-100 space-y-1">
                    <p className="font-bold text-emerald-900">Preparation Guidelines</p>
                    <p className="text-slate-600">• 8–10 hours fasting for LFT &amp; Lipid Panel</p>
                    <p className="text-slate-600">• Hold PPI 14 days prior to H. pylori stool test</p>
                    <p className="text-slate-600">• Fresh morning stool sample in sterile container</p>
                  </div>
                  <div className="p-3.5 rounded-xl bg-rose-50/50 border border-rose-100 space-y-1">
                    <p className="font-bold text-rose-900">Abnormal Results May Indicate</p>
                    <p className="text-slate-600">• Elevated ALT/AST: MASLD, Hepatitis, Drug injury</p>
                    <p className="text-slate-600">• High Calprotectin (&gt;250): Active IBD flare</p>
                    <p className="text-slate-600">• Positive FIT: Lower GI mucosal bleeding</p>
                  </div>
                </div>
              </section>
            </div>
          )}

          {/* 2. LAB TESTS TAB (Orders Table + Panels + LFT Key Params) */}
          {activeTab === 'Lab Tests' && (
            <>
              <section className="soft-card p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <FlaskConical className="w-4 h-4 text-sky-600" />
                    <h3 className="text-sm font-bold text-slate-800">
                      Lab Test Orders ({visibleOrders.length})
                    </h3>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-600">
                      <Calendar className="w-3.5 h-3.5" /> 01 Mar 2026 – 17 Mar 2026
                    </span>
                    <select
                      value={typeFilter}
                      onChange={(e) => setTypeFilter(e.target.value)}
                      className="px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-700 font-medium outline-none cursor-pointer"
                    >
                      <option value="All">All Test Types</option>
                      <option value="LFT">Liver Profile (LFT)</option>
                      <option value="Stool">Stool Tests</option>
                      <option value="GI Panel">GI Panel</option>
                      <option value="Hematology">Hematology</option>
                    </select>
                    <select
                      value={statusFilter}
                      onChange={(e) => setStatusFilter(e.target.value)}
                      className="px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-700 font-medium outline-none cursor-pointer"
                    >
                      <option value="All">All Status</option>
                      <option value="Completed">Completed</option>
                      <option value="In Process">In Process</option>
                      <option value="Pending Collection">Pending Collection</option>
                    </select>
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs min-w-[780px]">
                    <thead>
                      <tr className="border-b border-slate-200 text-slate-400 text-[10px] uppercase tracking-wider">
                        <th className="py-2.5 px-2">#</th>
                        <th className="py-2.5 px-2">Test / Profile</th>
                        <th className="py-2.5 px-2">Clinical Indication</th>
                        <th className="py-2.5 px-2">Request Date</th>
                        <th className="py-2.5 px-2">Specimen</th>
                        <th className="py-2.5 px-2">Status</th>
                        <th className="py-2.5 px-2">Priority</th>
                        <th className="py-2.5 px-2">Result</th>
                        <th className="py-2.5 px-2 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {visibleOrders.map((row, i) => (
                        <tr key={row.id} className="hover:bg-slate-50/70">
                          <td className="py-3 px-2 font-semibold text-slate-500">{i + 1}</td>
                          <td className="py-3 px-2 font-bold text-slate-800">{row.testName}</td>
                          <td className="py-3 px-2 text-slate-500">{row.indication}</td>
                          <td className="py-3 px-2 text-slate-500">{row.requestDate}</td>
                          <td className="py-3 px-2 text-slate-600">{row.specimen}</td>
                          <td className="py-3 px-2">
                            <span
                              className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-semibold ${
                                row.status === 'Completed'
                                  ? 'bg-emerald-50 text-emerald-700'
                                  : row.status === 'In Process'
                                  ? 'bg-sky-50 text-sky-700'
                                  : 'bg-amber-50 text-amber-700'
                              }`}
                            >
                              {row.status}
                            </span>
                          </td>
                          <td className="py-3 px-2">
                            <span
                              className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold ${
                                row.priority === 'High'
                                  ? 'bg-rose-100 text-rose-700'
                                  : 'bg-sky-50 text-sky-700'
                              }`}
                            >
                              {row.priority}
                            </span>
                          </td>
                          <td className="py-3 px-2">
                            {row.status === 'Completed' ? (
                              <button
                                onClick={() => setSelectedOrder(row)}
                                className="px-2.5 py-1 rounded-lg bg-sky-50 hover:bg-sky-100 text-sky-700 text-[11px] font-semibold cursor-pointer"
                              >
                                View Result
                              </button>
                            ) : (
                              <span className="text-slate-400">—</span>
                            )}
                          </td>
                          <td className="py-3 px-2 text-right">
                            <div className="inline-flex items-center gap-1.5 text-slate-500">
                              <button
                                onClick={() => setSelectedOrder(row)}
                                className="p-1 hover:text-sky-600 cursor-pointer"
                                title="View Report"
                              >
                                <Eye className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => {
                                  const lines = [
                                    `BloomLife Hospital - Gastroenterology Lab Report`,
                                    `Patient: ${prefix} ${patient.name} (${patient.uhid})`,
                                    `Test: ${row.testName}`,
                                    `Date: ${row.requestDate}`,
                                    `Status: ${row.status}`,
                                    ...(row.parameters?.map((p) => `${p.name}: ${p.result} ${p.unit} (Ref: ${p.ref}) [${p.flag}]`) || []),
                                  ].join('\n');
                                  const blob = new Blob([lines], { type: 'text/plain;charset=utf-8' });
                                  const url = URL.createObjectURL(blob);
                                  const a = document.createElement('a');
                                  a.href = url;
                                  a.download = `${row.testName.replace(/\s+/g, '_')}_${patient.name}.txt`;
                                  a.click();
                                  URL.revokeObjectURL(url);
                                }}
                                className="p-1 hover:text-sky-600 cursor-pointer"
                                title="Download Report"
                              >
                                <Download className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>

              {/* Bottom 2-Card Row */}
              <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
                <section className="xl:col-span-6 soft-card p-5">
                  <h3 className="text-sm font-bold text-slate-800 mb-3">
                    GI / Hepatology Test Panels
                  </h3>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                    {GI_PANELS.map((panel) => (
                      <button
                        key={panel.title}
                        onClick={() => {
                          setNewTestName(panel.title);
                          setNewSpecimen(panel.specimen);
                          setShowNewOrder(true);
                        }}
                        className={`p-3 rounded-2xl border text-center transition hover:shadow-xs cursor-pointer ${panel.bg}`}
                      >
                        <FlaskConical className="w-5 h-5 mx-auto mb-1.5" />
                        <p className="text-[11px] font-bold leading-snug">{panel.title}</p>
                      </button>
                    ))}
                  </div>
                </section>

                <section className="xl:col-span-6 soft-card p-5">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-sm font-bold text-slate-800">
                      Recent Results – Key Parameters (LFT)
                    </h3>
                    <button
                      onClick={() => setActiveTab('Results & Reports')}
                      className="text-xs font-semibold text-sky-600 hover:underline cursor-pointer"
                    >
                      View Full Report →
                    </button>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    {bundle.lftSummary.map((p) => (
                      <div
                        key={p.name}
                        className={`p-3 rounded-2xl border ${
                          p.isHigh ? 'bg-rose-50 border-rose-100' : 'bg-emerald-50 border-emerald-100'
                        }`}
                      >
                        <p className="text-[11px] font-semibold text-slate-600 truncate">{p.name}</p>
                        <p className="text-lg font-extrabold text-slate-900 mt-1">
                          {p.val} <span className="text-[10px] font-normal text-slate-500">{p.unit}</span>
                        </p>
                        <span
                          className={`inline-block mt-2 px-2 py-0.5 rounded-md text-[10px] font-bold ${
                            p.isHigh ? 'bg-rose-100 text-rose-700' : 'bg-emerald-100 text-emerald-700'
                          }`}
                        >
                          {p.status}
                        </span>
                      </div>
                    ))}
                  </div>
                </section>
              </div>
            </>
          )}

          {/* 4. LIVER PROFILE (LFT) TAB */}
          {activeTab === 'Liver Profile (LFT)' && (
            <section className="soft-card p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-bold text-slate-800">
                    Liver Function Panel (LFT) · {prefix} {patient.name}
                  </h3>
                  <p className="text-[11px] text-slate-400">
                    Hepatic transaminases, bilirubin fractionation &amp; synthetic function
                  </p>
                </div>
                <span className="px-3 py-1 rounded-full bg-amber-100 text-amber-800 text-[11px] font-bold">
                  Mild Hepatocellular Elevation
                </span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-400 text-[10px] uppercase">
                      <th className="py-2 px-3">LFT Parameter</th>
                      <th className="py-2 px-3">Result</th>
                      <th className="py-2 px-3">Unit</th>
                      <th className="py-2 px-3">Reference Range</th>
                      <th className="py-2 px-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {[
                      { p: 'ALT (SGPT)', v: '72', u: 'U/L', r: '7 – 56', s: 'High' },
                      { p: 'AST (SGOT)', v: '68', u: 'U/L', r: '10 – 40', s: 'High' },
                      { p: 'Total Bilirubin', v: '1.8', u: 'mg/dL', r: '0.2 – 1.2', s: 'High' },
                      { p: 'Direct Bilirubin', v: '0.5', u: 'mg/dL', r: '0.0 – 0.3', s: 'High' },
                      { p: 'Alkaline Phosphatase (ALP)', v: '98', u: 'U/L', r: '44 – 147', s: 'Normal' },
                      { p: 'GGT', v: '46', u: 'U/L', r: '9 – 48', s: 'Normal' },
                      { p: 'Serum Albumin', v: '3.6', u: 'g/dL', r: '3.5 – 5.0', s: 'Normal' },
                      { p: 'Total Protein', v: '7.1', u: 'g/dL', r: '6.0 – 8.3', s: 'Normal' },
                    ].map((row) => (
                      <tr key={row.p} className="hover:bg-slate-50/70">
                        <td className="py-2.5 px-3 font-semibold text-slate-800">{row.p}</td>
                        <td className="py-2.5 px-3 font-bold text-slate-900">{row.v}</td>
                        <td className="py-2.5 px-3 text-slate-500">{row.u}</td>
                        <td className="py-2.5 px-3 text-slate-400">{row.r}</td>
                        <td className="py-2.5 px-3">
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold ${
                              row.s === 'High' ? 'bg-rose-100 text-rose-700' : 'bg-emerald-100 text-emerald-700'
                            }`}
                          >
                            {row.s}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {/* 5. STOOL TESTS TAB (Extracted from HMS PDF Page 15 card style) */}
          {activeTab === 'Stool Tests' && (
            <div className="space-y-4">
              {[
                {
                  name: 'H. pylori Stool Antigen',
                  desc: 'Non-invasive monoclonal enzyme immunoassay for active Helicobacter pylori infection.',
                  params: ['H. pylori Ag: Negative', 'Sensitivity: >94%'],
                  prep: ['Hold PPIs for 14 days prior', 'Avoid bismuth/antibiotics 4 wks'],
                  ind: ['Gastritis & peptic ulcer', 'Persistent epigastric dyspepsia'],
                  badge: 'Negative',
                  cls: 'bg-emerald-100 text-emerald-700',
                },
                {
                  name: 'Fecal Calprotectin',
                  desc: 'Quantitative neutrophil protein marker to differentiate IBD from functional IBS.',
                  params: ['Result: 185 µg/g', 'Normal: < 50 µg/g'],
                  prep: ['First morning stool preferred', 'Avoid NSAIDs 48h prior'],
                  ind: ['Active Crohn’s / UC inflammation', 'Monitor mucosal healing'],
                  badge: 'Moderate Elevation',
                  cls: 'bg-amber-100 text-amber-800',
                },
                {
                  name: 'Stool Routine & Occult Blood (FIT)',
                  desc: 'Microscopic evaluation for ova, cysts, pus cells, and immunochemical occult blood.',
                  params: ['Occult Blood: Negative', 'Ova / Cysts: None seen'],
                  prep: ['Use clean sterile container', 'Deliver within 2 hours'],
                  ind: ['Lower GI bleed screening', 'Infectious diarrhoea workup'],
                  badge: 'Normal',
                  cls: 'bg-emerald-100 text-emerald-700',
                },
              ].map((st) => (
                <section key={st.name} className="soft-card p-5 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <h4 className="text-sm font-bold text-slate-800">{st.name}</h4>
                      <p className="text-xs text-slate-500">{st.desc}</p>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-[11px] font-bold ${st.cls}`}>{st.badge}</span>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                    <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                      <p className="font-bold text-slate-700 mb-1">Parameters</p>
                      {st.params.map((x) => <p key={x} className="text-slate-600">• {x}</p>)}
                    </div>
                    <div className="p-3 rounded-xl bg-sky-50/50 border border-sky-100">
                      <p className="font-bold text-sky-900 mb-1">Sample Collection &amp; Prep</p>
                      {st.prep.map((x) => <p key={x} className="text-slate-600">• {x}</p>)}
                    </div>
                    <div className="p-3 rounded-xl bg-amber-50/50 border border-amber-100">
                      <p className="font-bold text-amber-900 mb-1">Abnormal Results May Indicate</p>
                      {st.ind.map((x) => <p key={x} className="text-slate-600">• {x}</p>)}
                    </div>
                  </div>
                </section>
              ))}
            </div>
          )}

          {/* 6. GI PANEL TAB */}
          {activeTab === 'GI Panel' && (
            <section className="soft-card p-5 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-slate-800">
                    Comprehensive GI, Pancreatic &amp; Viral Serology Panel
                  </h3>
                  <p className="text-[11px] text-slate-400">
                    Pancreatitis enzymes, viral hepatitis markers &amp; celiac serology
                  </p>
                </div>
                <button
                  onClick={() => {
                    setNewTestName('Comprehensive GI Serology Panel');
                    setShowNewOrder(true);
                  }}
                  className="px-3.5 py-1.5 rounded-xl bg-sky-600 text-white text-xs font-semibold cursor-pointer"
                >
                  + Order GI Panel
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                {[
                  { title: 'Pancreatic Enzymes', items: 'Serum Amylase: 62 U/L (28–100) · Serum Lipase: 38 U/L (13–60)', status: 'Normal', cls: 'bg-emerald-50 border-emerald-200 text-emerald-800' },
                  { title: 'Viral Hepatitis Screening', items: 'HBsAg: Non-Reactive · Anti-HCV: Non-Reactive · Anti-HAV IgM: Neg', status: 'Negative', cls: 'bg-sky-50 border-sky-200 text-sky-800' },
                  { title: 'Celiac Disease Serology', items: 'Anti-tTG IgA: 1.8 U/mL (<10) · Total Serum IgA: 210 mg/dL', status: 'Normal', cls: 'bg-purple-50 border-purple-200 text-purple-800' },
                  { title: 'Inflammatory Markers', items: 'hs-CRP: 6.4 mg/L (<5.0) · ESR: 22 mm/hr', status: 'Mildly Elevated', cls: 'bg-amber-50 border-amber-200 text-amber-800' },
                ].map((card) => (
                  <div key={card.title} className={`p-4 rounded-2xl border ${card.cls} space-y-1.5`}>
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-sm">{card.title}</span>
                      <span className="px-2 py-0.5 rounded-md bg-white/80 text-[10px] font-bold">{card.status}</span>
                    </div>
                    <p className="opacity-90">{card.items}</p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* 3. RESULTS & REPORTS TAB (Printable BloomLife Report from PDF Pages 22-23) */}
          {activeTab === 'Results & Reports' && (
            <section className="soft-card p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200">
                <div>
                  <h3 className="text-base font-extrabold text-slate-900">
                    BloomLife Hospital — Gastroenterology Lab Report
                  </h3>
                  <p className="text-xs text-slate-500">
                    Patient: {prefix} {patient.name} · UHID: {patient.uhid} · Blood Group: {patient.bloodGroup}
                  </p>
                </div>
                <button
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" /> Print / Export PDF
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-400 text-[10px] uppercase">
                      <th className="py-2 px-3">Investigation</th>
                      <th className="py-2 px-3">Value</th>
                      <th className="py-2 px-3">Unit</th>
                      <th className="py-2 px-3">Biological Reference</th>
                      <th className="py-2 px-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {orders[0].parameters?.map((p) => (
                      <tr key={p.name}>
                        <td className="py-2.5 px-3 font-semibold text-slate-800">{p.name}</td>
                        <td className="py-2.5 px-3 font-bold text-slate-900">{p.result}</td>
                        <td className="py-2.5 px-3 text-slate-500">{p.unit}</td>
                        <td className="py-2.5 px-3 text-slate-400">{p.ref}</td>
                        <td className="py-2.5 px-3">
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold ${
                              p.flag === 'High' ? 'bg-rose-100 text-rose-700' : 'bg-emerald-100 text-emerald-700'
                            }`}
                          >
                            {p.flag}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {/* HISTORY TAB (Chronological Lab History from PDF Page 20) */}
          {activeTab === 'History' && (
            <section className="soft-card p-5 space-y-3">
              <h3 className="text-sm font-bold text-slate-800">
                Lab Result History · {prefix} {patient.name}
              </h3>
              <div className="space-y-2.5 text-xs">
                {[
                  { date: '17 Mar 2026, 09:20 AM', doctor: 'Dr. Vikram Rao', issue: 'Liver Function Review', notes: 'ALT 72 U/L, AST 68 U/L; continue UDCA 300mg BD.' },
                  { date: '15 Mar 2026, 03:10 PM', doctor: 'Dr. Vikram Rao', issue: 'Stool Microscopy', notes: 'Occult blood negative; no ova or cysts detected.' },
                  { date: '02 Feb 2026, 11:00 AM', doctor: 'Dr. Vikram Rao', issue: 'Baseline GI Panel', notes: 'Amylase & Lipase within normal limits.' },
                ].map((h, i) => (
                  <div key={i} className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <p className="font-bold text-slate-800">
                        Visit {i + 1} · {h.issue}
                      </p>
                      <p className="text-slate-600 mt-0.5">{h.notes}</p>
                    </div>
                    <span className="text-[11px] text-slate-400 shrink-0">{h.date}</span>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      </div>

      {/* View Lab Result Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 bg-slate-900/45 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="soft-card w-full max-w-lg p-6 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <div>
                <h3 className="text-base font-bold text-slate-900">{selectedOrder.testName}</h3>
                <p className="text-[11px] text-slate-500">
                  {prefix} {patient.name} · {selectedOrder.requestDate}
                </p>
              </div>
              <button onClick={() => setSelectedOrder(null)} className="text-slate-400 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            {selectedOrder.parameters ? (
              <div className="divide-y divide-slate-100 text-xs">
                {selectedOrder.parameters.map((p) => (
                  <div key={p.name} className="py-2 flex items-center justify-between">
                    <span className="font-semibold text-slate-700">{p.name}</span>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-900">
                        {p.result} {p.unit}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-md text-[10px] font-semibold ${
                          p.flag === 'High' ? 'bg-rose-100 text-rose-700' : 'bg-emerald-100 text-emerald-700'
                        }`}
                      >
                        {p.flag}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-500 bg-slate-50 p-3 rounded-xl">
                Status: <strong>{selectedOrder.status}</strong>. Results will appear once specimen processing completes.
              </p>
            )}
            <div className="flex justify-end gap-2">
              <button
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-sky-600 text-white text-xs font-semibold cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" /> Print
              </button>
              <button
                onClick={() => setSelectedOrder(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 text-xs font-semibold cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* New Lab Order Modal */}
      {showNewOrder && (
        <div className="fixed inset-0 z-50 bg-slate-900/45 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="soft-card w-full max-w-md p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold text-slate-800">
                New Lab Order · {prefix} {patient.name}
              </h3>
              <button onClick={() => setShowNewOrder(false)} className="text-slate-400 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleCreateOrder} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Test / GI Panel</label>
                <input
                  type="text"
                  required
                  value={newTestName}
                  onChange={(e) => setNewTestName(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-200 bg-slate-50 outline-none"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Clinical Indication</label>
                <input
                  type="text"
                  value={newIndication}
                  onChange={(e) => setNewIndication(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-200 bg-slate-50 outline-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Specimen</label>
                  <select
                    value={newSpecimen}
                    onChange={(e) => setNewSpecimen(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-slate-200 bg-slate-50 outline-none"
                  >
                    <option>Blood (Serum)</option>
                    <option>Blood (EDTA)</option>
                    <option>Stool</option>
                    <option>Breath Sample</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Priority</label>
                  <select
                    value={newPriority}
                    onChange={(e) => setNewPriority(e.target.value as 'High' | 'Normal')}
                    className="w-full p-2.5 rounded-xl border border-slate-200 bg-slate-50 outline-none"
                  >
                    <option value="Normal">Normal</option>
                    <option value="High">High</option>
                  </select>
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowNewOrder(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-semibold cursor-pointer"
                >
                  Place Lab Order
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Results Trend Modal */}
      {showTrendModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/45 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="soft-card w-full max-w-lg p-6 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-800">
                LFT Biomarker Trend · {prefix} {patient.name}
              </h3>
              <button onClick={() => setShowTrendModal(false)} className="text-slate-400 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-100">
              <p className="text-xs font-semibold text-slate-600 mb-2">ALT (SGPT) U/L — Last 5 Visits</p>
              <svg viewBox="0 0 360 110" className="w-full h-28">
                <path d="M20 30 L100 42 L180 48 L260 56 L340 52" fill="none" stroke="#e11d48" strokeWidth="2.5" />
                {[
                  [20, 30],
                  [100, 42],
                  [180, 48],
                  [260, 56],
                  [340, 52],
                ].map(([x, y], i) => (
                  <circle key={i} cx={x} cy={y} r="4" fill="#fff" stroke="#e11d48" strokeWidth="2" />
                ))}
              </svg>
              <div className="flex justify-between text-[10px] text-slate-400 px-2">
                <span>Jan (98)</span>
                <span>Feb (84)</span>
                <span>Mar 01 (78)</span>
                <span>Mar 10 (70)</span>
                <span>Mar 17 (72)</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
