import React, { useEffect, useMemo, useState } from 'react';
import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  Download,
  Droplets,
  Eye,
  FileText,
  Filter,
  History,
  Image as ImageIcon,
  Printer,
  Ruler,
  Scale,
  ScanLine,
  Search,
  Send,
  Users,
  X,
} from 'lucide-react';
import type { Patient } from '../types/gastro';
import { getPatientClinicalBundle } from '../data/patientClinicalData';
import { PatientAvatar } from '../components/PatientAvatar';

interface ImagingPageProps {
  patients: Patient[];
  selectedPatientId: string;
  onSelectPatient: (id: string) => void;
}

interface OrderedImagingItem {
  id: string;
  test: string;
  region: string;
  orderDate: string;
  reportDate: string;
  radiologist: string;
  status: 'Completed' | 'Scheduled' | 'Report Pending';
  findings: string;
  impression: string;
  scanType: 'usg' | 'ct' | 'mrcp';
}

export const ImagingPage: React.FC<ImagingPageProps> = ({
  patients,
  selectedPatientId,
  onSelectPatient,
}) => {
  const patient = patients.find((p) => p.id === selectedPatientId) || patients[2] || patients[0];

  const [search, setSearch] = useState('');
  const [listFilter, setListFilter] = useState<'All' | 'Active' | 'In Patient' | 'Follow-up'>('All');
  const [currentPage, setCurrentPage] = useState(1);

  const bundle = useMemo(() => getPatientClinicalBundle(patient), [patient]);
  const [orders, setOrders] = useState<OrderedImagingItem[]>(bundle.imagingOrders);
  const [activeOrder, setActiveOrder] = useState<OrderedImagingItem>(bundle.imagingOrders[0]);

  useEffect(() => {
    setOrders(bundle.imagingOrders);
    setActiveOrder(bundle.imagingOrders[0]);
  }, [bundle]);

  const [studyInput, setStudyInput] = useState('Liver Elastography (FibroScan)');
  const [regionInput, setRegionInput] = useState('Liver');
  const [indicationInput, setIndicationInput] = useState(
    'Assessment of liver fibrosis in known chronic liver disease.'
  );
  const [priorityInput, setPriorityInput] = useState('Routine');
  const [dateInput, setDateInput] = useState('05 Apr 2026');

  const [viewerScan, setViewerScan] = useState<{ title: string; date: string; badge: string; type: 'usg' | 'ct' | 'mrcp' } | null>(null);
  const [showAllImagesModal, setShowAllImagesModal] = useState(false);
  const [showEmrModal, setShowEmrModal] = useState(false);
  const [showVisitsModal, setShowVisitsModal] = useState(false);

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

  const handleRequestImaging = (e: React.FormEvent) => {
    e.preventDefault();
    const newItem: OrderedImagingItem = {
      id: `ord-${Date.now()}`,
      test: studyInput,
      region: regionInput,
      orderDate: dateInput || '18 Mar 2026',
      reportDate: `Scheduled (${dateInput || '18 Mar 2026'})`,
      radiologist: 'Dr. Helen James (Radiology)',
      status: 'Scheduled',
      findings: `Indication (${priorityInput}): ${indicationInput}`,
      impression: 'Imaging request submitted to GI Radiology Suite.',
      scanType: studyInput.includes('MRCP') ? 'mrcp' : studyInput.includes('CT') ? 'ct' : 'usg',
    };
    setOrders((prev) => [newItem, ...prev]);
    setActiveOrder(newItem);
  };

  const handleDownloadReport = () => {
    const text = [
      'BloomLife Hospital - Gastroenterology Imaging Report',
      `Patient: ${prefix} ${patient.name} (UHID: ${patient.uhid})`,
      `Imaging Test: ${activeOrder.test}`,
      `Report Date: ${activeOrder.reportDate}`,
      `Radiologist: ${activeOrder.radiologist}`,
      `Findings: ${activeOrder.findings}`,
      `Impression: ${activeOrder.impression}`,
    ].join('\n');
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${activeOrder.test.replace(/\s+/g, '_')}_${patient.name}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const renderScanSvg = (type: 'usg' | 'ct' | 'mrcp', large = false) => {
    const cls = large ? 'w-full h-56 rounded-2xl bg-slate-950' : 'w-full h-24 rounded-xl bg-slate-950';
    if (type === 'usg') {
      return (
        <svg viewBox="0 0 240 130" className={cls}>
          <path d="M120 8 L225 118 Q120 128 15 118 Z" fill="#1e293b" stroke="#475569" />
          <ellipse cx="122" cy="70" rx="44" ry="24" fill="#334155" />
          <path d="M90 66 Q120 52 150 72" stroke="#94a3b8" strokeWidth="2" fill="none" />
          <circle cx="138" cy="74" r="5" fill="#e2e8f0" />
          <text x="10" y="16" fill="#94a3b8" fontSize="8" fontFamily="monospace">USG · LIVER</text>
        </svg>
      );
    }
    if (type === 'ct') {
      return (
        <svg viewBox="0 0 240 130" className={cls}>
          <rect width="240" height="130" fill="#090d16" />
          <ellipse cx="120" cy="65" rx="74" ry="50" fill="#1e293b" stroke="#475569" />
          <ellipse cx="96" cy="62" rx="34" ry="26" fill="#475569" />
          <ellipse cx="150" cy="68" rx="18" ry="14" fill="#334155" />
          <circle cx="120" cy="96" r="10" fill="#cbd5e1" opacity="0.7" />
          <text x="10" y="16" fill="#38bdf8" fontSize="8" fontFamily="monospace">CT ABDOMEN · C+</text>
        </svg>
      );
    }
    return (
      <svg viewBox="0 0 240 130" className={cls}>
        <rect width="240" height="130" fill="#020617" />
        <path d="M115 20 L115 105 M115 48 L82 28 M115 48 L148 26 M115 72 L156 84" stroke="#f8fafc" strokeWidth="3.5" strokeLinecap="round" fill="none" />
        <ellipse cx="82" cy="74" rx="16" ry="24" transform="rotate(-25 82 74)" fill="#e2e8f0" opacity="0.85" />
        <text x="10" y="16" fill="#fbbf24" fontSize="8" fontFamily="monospace">MRCP · BILIARY</text>
      </svg>
    );
  };

  const prefix = patient.gender === 'Male' ? 'Mr.' : 'Mrs.';
  const allergyText =
    patient.badges.find((b) => b.label.toLowerCase().includes('allergy'))?.label ||
    'No Known Allergies';

  return (
    <div className="space-y-4">
      {/* Page Title */}
      <div>
        <h1 className="text-xl font-bold text-slate-900">Imaging</h1>
        <p className="text-xs text-slate-500 mt-0.5">
          Request, track and review imaging investigations (scan reports) for gastroenterology patients.
        </p>
      </div>

      {/* 2-Column Main Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left Sidebar: Patient List */}
        <aside className="lg:col-span-3 soft-card p-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <ScanLine className="w-4 h-4 text-sky-600" />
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

        {/* Right Main Clinical Imaging Workspace */}
        <div className="lg:col-span-9 space-y-4">
          {/* Patient Header Card */}
          <section className="soft-card p-5 flex flex-col xl:flex-row xl:items-center justify-between gap-4">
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
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-semibold">
                    {allergyText}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                onClick={() => setShowEmrModal(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold cursor-pointer"
              >
                <FileText className="w-3.5 h-3.5" /> View EMR
              </button>
              <button
                onClick={() => setShowVisitsModal(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold cursor-pointer"
              >
                <History className="w-3.5 h-3.5" /> Previous Visits
              </button>
            </div>
          </section>

          {/* Row 1: Recent Scan Images + Imaging Summary */}
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
            <section className="xl:col-span-7 soft-card p-5">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <ImageIcon className="w-4 h-4 text-sky-600" />
                  <h3 className="text-sm font-bold text-slate-800">
                    Recent Scan Images <span className="text-xs font-normal text-slate-400">(Latest Studies)</span>
                  </h3>
                </div>
                <button
                  onClick={() => setShowAllImagesModal(true)}
                  className="text-xs font-semibold text-sky-600 hover:underline cursor-pointer"
                >
                  View All Images →
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {[
                  { title: 'Ultrasound – Abdomen', date: '14 Mar 2026', badge: 'Normal', cls: 'bg-emerald-100 text-emerald-700', type: 'usg' as const },
                  { title: 'CT Abdomen (Contrast)', date: '28 Feb 2026', badge: 'Findings', cls: 'bg-amber-100 text-amber-800', type: 'ct' as const },
                  { title: 'MRCP', date: '10 Jan 2026', badge: 'Abnormal', cls: 'bg-rose-100 text-rose-700', type: 'mrcp' as const },
                ].map((scan) => (
                  <button
                    key={scan.title}
                    onClick={() => setViewerScan(scan)}
                    className="text-left p-2.5 rounded-2xl border border-slate-200/80 bg-slate-50/70 hover:border-sky-300 transition cursor-pointer"
                  >
                    {renderScanSvg(scan.type)}
                    <p className="text-xs font-bold text-slate-800 mt-2 truncate">{scan.title}</p>
                    <div className="flex items-center justify-between mt-1">
                      <span className="text-[10px] text-slate-400">{scan.date}</span>
                      <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${scan.cls}`}>
                        {scan.badge}
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </section>

            <section className="xl:col-span-5 soft-card p-5 space-y-2.5">
              <div className="flex items-center gap-2 mb-1">
                <FileText className="w-4 h-4 text-sky-600" />
                <h3 className="text-sm font-bold text-slate-800">Imaging Summary</h3>
              </div>
              <div className="space-y-2 text-xs">
                <div className="grid grid-cols-12 gap-2">
                  <span className="col-span-5 text-slate-500">Last Imaging</span>
                  <span className="col-span-7 font-semibold text-slate-800">{bundle.imagingSummary.lastImaging}</span>
                </div>
                <div className="grid grid-cols-12 gap-2">
                  <span className="col-span-5 text-slate-500">Key Finding</span>
                  <span className="col-span-7 font-medium text-slate-700">{bundle.imagingSummary.keyFinding}</span>
                </div>
                <div className="grid grid-cols-12 gap-2">
                  <span className="col-span-5 text-slate-500">Clinical Impression</span>
                  <span className="col-span-7 font-medium text-slate-700">{bundle.imagingSummary.impression}</span>
                </div>
                <div className="grid grid-cols-12 gap-2">
                  <span className="col-span-5 text-slate-500">Recommendation</span>
                  <span className="col-span-7 text-slate-600">
                    {bundle.imagingSummary.recommendation}
                  </span>
                </div>
              </div>
            </section>
          </div>

          {/* Row 2: Imaging Request Form + Ordered Imaging Tests Table */}
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
            <section className="xl:col-span-5 soft-card p-5">
              <h3 className="text-sm font-bold text-slate-800 mb-3">Imaging Request</h3>
              <form onSubmit={handleRequestImaging} className="space-y-3 text-xs">
                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="block font-semibold text-slate-600 mb-1">Imaging Study *</label>
                    <select
                      value={studyInput}
                      onChange={(e) => setStudyInput(e.target.value)}
                      className="w-full p-2 rounded-xl border border-slate-200 bg-slate-50 outline-none"
                    >
                      <option>Liver Elastography (FibroScan)</option>
                      <option>Ultrasound – Abdomen (Whole)</option>
                      <option>CT Abdomen (Contrast)</option>
                      <option>MRCP</option>
                      <option>MRI Abdomen</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-600 mb-1">Body Region *</label>
                    <select
                      value={regionInput}
                      onChange={(e) => setRegionInput(e.target.value)}
                      className="w-full p-2 rounded-xl border border-slate-200 bg-slate-50 outline-none"
                    >
                      <option>Liver</option>
                      <option>Whole Abdomen</option>
                      <option>Biliary Tree &amp; Pancreas</option>
                      <option>Upper GI / Pelvis</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block font-semibold text-slate-600 mb-1">Clinical Indication *</label>
                  <textarea
                    rows={2}
                    required
                    value={indicationInput}
                    onChange={(e) => setIndicationInput(e.target.value)}
                    className="w-full p-2 rounded-xl border border-slate-200 bg-slate-50 outline-none"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="block font-semibold text-slate-600 mb-1">Priority</label>
                    <select
                      value={priorityInput}
                      onChange={(e) => setPriorityInput(e.target.value)}
                      className="w-full p-2 rounded-xl border border-slate-200 bg-slate-50 outline-none"
                    >
                      <option>Routine</option>
                      <option>Urgent</option>
                      <option>STAT</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-600 mb-1">Requested Date</label>
                    <div className="relative">
                      <Calendar className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={dateInput}
                        onChange={(e) => setDateInput(e.target.value)}
                        className="w-full pl-8 pr-2 py-2 rounded-xl border border-slate-200 bg-slate-50 outline-none"
                      />
                    </div>
                  </div>
                </div>
                <div className="flex justify-end pt-1">
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-semibold cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" /> Request Imaging
                  </button>
                </div>
              </form>
            </section>

            <section className="xl:col-span-7 soft-card p-5">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-bold text-slate-800">
                  Ordered Imaging Tests ({orders.length})
                </h3>
                <button
                  onClick={() => setShowAllImagesModal(true)}
                  className="text-xs font-semibold text-sky-600 hover:underline cursor-pointer"
                >
                  View All →
                </button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-400 text-[10px] uppercase">
                      <th className="py-2 px-2">#</th>
                      <th className="py-2 px-2">Imaging Test</th>
                      <th className="py-2 px-2">Order Date</th>
                      <th className="py-2 px-2">Status</th>
                      <th className="py-2 px-2 text-right">Report</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {orders.map((ord, idx) => (
                      <tr
                        key={ord.id}
                        className={`hover:bg-slate-50/70 ${activeOrder.id === ord.id ? 'bg-sky-50/50' : ''}`}
                      >
                        <td className="py-2.5 px-2 text-slate-500 font-semibold">{idx + 1}</td>
                        <td className="py-2.5 px-2 font-bold text-slate-800">{ord.test}</td>
                        <td className="py-2.5 px-2 text-slate-500">{ord.orderDate}</td>
                        <td className="py-2.5 px-2">
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold ${
                              ord.status === 'Completed'
                                ? 'bg-emerald-100 text-emerald-700'
                                : ord.status === 'Scheduled'
                                ? 'bg-purple-100 text-purple-700'
                                : 'bg-sky-100 text-sky-700'
                            }`}
                          >
                            {ord.status}
                          </span>
                        </td>
                        <td className="py-2.5 px-2 text-right">
                          <button
                            onClick={() => setActiveOrder(ord)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-sky-100 text-slate-700 hover:text-sky-700 text-[11px] font-semibold cursor-pointer"
                          >
                            <Eye className="w-3 h-3" />
                            {ord.status === 'Completed' ? 'View Report' : 'View'}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </div>

          {/* Bottom Full-Width: Scan Details & Report Review */}
          <section className="soft-card p-5">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3 mb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-sky-600" />
                <h3 className="text-sm font-bold text-slate-800">Scan Details &amp; Report Review</h3>
              </div>
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <button
                  onClick={() =>
                    setViewerScan({
                      title: activeOrder.test,
                      date: activeOrder.orderDate,
                      badge: activeOrder.status,
                      type: activeOrder.scanType,
                    })
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold cursor-pointer"
                >
                  <ImageIcon className="w-3.5 h-3.5" /> View Images
                </button>
                <button
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" /> Print Report
                </button>
                <button
                  onClick={handleDownloadReport}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" /> Download Report
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-4 text-xs">
              <div className="md:col-span-5 space-y-2">
                <div className="grid grid-cols-12 gap-2">
                  <span className="col-span-4 text-slate-500">Imaging Test</span>
                  <span className="col-span-8 font-bold text-slate-900">{activeOrder.test}</span>
                </div>
                <div className="grid grid-cols-12 gap-2">
                  <span className="col-span-4 text-slate-500">Report Date</span>
                  <span className="col-span-8 text-slate-700">{activeOrder.reportDate}</span>
                </div>
                <div className="grid grid-cols-12 gap-2">
                  <span className="col-span-4 text-slate-500">Radiologist</span>
                  <span className="col-span-8 text-slate-700">{activeOrder.radiologist}</span>
                </div>
              </div>

              <div className="md:col-span-7 space-y-2.5">
                <div>
                  <p className="font-bold text-slate-800 mb-1">Findings</p>
                  <p className="text-slate-600 leading-relaxed">{activeOrder.findings}</p>
                </div>
                <div className="px-3.5 py-2.5 rounded-xl bg-sky-50 border border-sky-200 text-sky-900">
                  <strong>Impression :</strong> {activeOrder.impression}
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>

      {/* Scan Image Viewer Modal */}
      {viewerScan && (
        <div className="fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="soft-card w-full max-w-lg p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-900">{viewerScan.title}</h3>
                <p className="text-xs text-slate-400">
                  {prefix} {patient.name} · {viewerScan.date}
                </p>
              </div>
              <button onClick={() => setViewerScan(null)} className="text-slate-400 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            {renderScanSvg(viewerScan.type, true)}
            <div className="flex justify-end">
              <button
                onClick={() => setViewerScan(null)}
                className="px-4 py-1.5 rounded-xl bg-sky-600 text-white text-xs font-semibold cursor-pointer"
              >
                Close Viewer
              </button>
            </div>
          </div>
        </div>
      )}

      {/* All Scan Images Modal */}
      {showAllImagesModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="soft-card w-full max-w-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">
                All GI Imaging Studies · {prefix} {patient.name}
              </h3>
              <button onClick={() => setShowAllImagesModal(false)} className="text-slate-400 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {orders.slice(0, 3).map((o) => (
                <div key={o.id} className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                  {renderScanSvg(o.scanType)}
                  <p className="text-xs font-bold text-slate-800">{o.test}</p>
                  <p className="text-[11px] text-slate-500">{o.orderDate}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* View EMR Modal */}
      {showEmrModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/45 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="soft-card w-full max-w-lg p-6 space-y-3 text-xs">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <h3 className="text-sm font-bold text-slate-900">
                GI EMR Summary · {prefix} {patient.name}
              </h3>
              <button onClick={() => setShowEmrModal(false)} className="text-slate-400 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <p><strong>UHID:</strong> {patient.uhid} · <strong>Diagnosis:</strong> {patient.diagnosis}</p>
            <p><strong>Vitals:</strong> BP {patient.vitals.bloodPressure} mmHg · HR {patient.vitals.heartRate} bpm · BMI {patient.vitals.bmi}</p>
            <p><strong>Latest Imaging:</strong> {activeOrder.test} — {activeOrder.impression}</p>
          </div>
        </div>
      )}

      {/* Previous Visits Modal */}
      {showVisitsModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/45 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="soft-card w-full max-w-lg p-6 space-y-3 text-xs">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <h3 className="text-sm font-bold text-slate-900">
                Previous Visits · {prefix} {patient.name}
              </h3>
              <button onClick={() => setShowVisitsModal(false)} className="text-slate-400 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            {patient.consultationHistory.length === 0 ? (
              <p className="text-slate-400">No prior visits recorded.</p>
            ) : (
              patient.consultationHistory.map((v) => (
                <div key={v.id} className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                  <p className="font-bold text-slate-800">{v.date} · {v.type}</p>
                  <p className="text-slate-600 mt-0.5">{v.summary}</p>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};
