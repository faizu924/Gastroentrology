import React, { useEffect, useMemo, useState } from 'react';
import {
  Calendar,
  CalendarClock,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Droplets,
  Eye,
  FileText,
  Filter,
  History,
  MapPin,
  RefreshCw,
  Ruler,
  Save,
  Scale,
  Search,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import type { Patient } from '../types/gastro';
import { DOCTOR_PROFILE } from '../data/gastroData';
import { getPatientClinicalBundle } from '../data/patientClinicalData';
import { PatientAvatar } from '../components/PatientAvatar';

interface FollowUpsPageProps {
  patients: Patient[];
  selectedPatientId: string;
  onSelectPatient: (id: string) => void;
}

interface FollowUpHistoryRow {
  id: string;
  date: string;
  reason: string;
  type: string;
  status: 'Completed';
  notes: string;
}

interface PendingReviewRow {
  id: string;
  title: string;
  dueDate: string;
  status: 'Pending Review' | 'Missed' | 'Reviewed';
}

export const FollowUpsPage: React.FC<FollowUpsPageProps> = ({
  patients,
  selectedPatientId,
  onSelectPatient,
}) => {
  const patient = patients.find((p) => p.id === selectedPatientId) || patients[2] || patients[0];

  const [search, setSearch] = useState('');
  const [listFilter, setListFilter] = useState<'All' | 'Active' | 'In Patient' | 'Follow-up'>('All');
  const [currentPage, setCurrentPage] = useState(1);

  const bundle = useMemo(() => getPatientClinicalBundle(patient), [patient]);

  const [upcomingDate, setUpcomingDate] = useState(bundle.upcomingFollowUp.date);
  const [upcomingReason, setUpcomingReason] = useState(bundle.upcomingFollowUp.reason);

  const [history, setHistory] = useState<FollowUpHistoryRow[]>(bundle.followUpHistory);
  const [reviews, setReviews] = useState<PendingReviewRow[]>(bundle.pendingReviews);

  const [schedDate, setSchedDate] = useState('05 Apr 2026');
  const [schedTime, setSchedTime] = useState('10:30 AM');
  const [schedType, setSchedType] = useState('OPD Follow-up');
  const [schedReason, setSchedReason] = useState(bundle.upcomingFollowUp.reason);
  const [schedNotes, setSchedNotes] = useState('Review LFT, assess symptoms and medication response.');
  const [schedBanner, setSchedBanner] = useState<string | null>(null);

  const [consultNotes, setConsultNotes] = useState(bundle.defaultConsultNote);

  useEffect(() => {
    setUpcomingDate(bundle.upcomingFollowUp.date);
    setUpcomingReason(bundle.upcomingFollowUp.reason);
    setHistory(bundle.followUpHistory);
    setReviews(bundle.pendingReviews);
    setSchedReason(bundle.upcomingFollowUp.reason);
    setConsultNotes(bundle.defaultConsultNote);
  }, [bundle]);
  const [draftSaved, setDraftSaved] = useState(false);

  const [viewHistoryItem, setViewHistoryItem] = useState<FollowUpHistoryRow | null>(null);
  const [showRescheduleModal, setShowRescheduleModal] = useState(false);
  const [showAllReviewsModal, setShowAllReviewsModal] = useState(false);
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

  const handleScheduleFollowUp = (e: React.FormEvent) => {
    e.preventDefault();
    setUpcomingDate(`${schedDate}, ${schedTime}`);
    setUpcomingReason(schedReason);
    setSchedBanner(`Scheduled ${schedType} (${schedReason}) for ${schedDate} at ${schedTime}.`);
    setTimeout(() => setSchedBanner(null), 4000);
  };

  const handleSaveDraft = () => {
    setDraftSaved(true);
    setHistory((prev) => [
      {
        id: `fh-${Date.now()}`,
        date: '16 Mar 2026',
        reason: upcomingReason,
        type: 'OPD',
        status: 'Completed',
        notes: consultNotes,
      },
      ...prev,
    ]);
    setTimeout(() => setDraftSaved(false), 3000);
  };

  const prefix = patient.gender === 'Male' ? 'Mr.' : 'Mrs.';
  const allergyText =
    patient.badges.find((b) => b.label.toLowerCase().includes('allergy'))?.label ||
    'No Known Allergies';

  return (
    <div className="space-y-4">
      {/* Page Header */}
      <div>
        <h1 className="text-xl font-bold text-slate-900">Follow-ups</h1>
        <p className="text-xs text-slate-500 mt-0.5">
          Schedule, track and manage patient follow-ups, previous visits and pending reviews for gastroenterology care.
        </p>
      </div>

      {/* 2-Column Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left Sidebar: Patient List */}
        <aside className="lg:col-span-3 soft-card p-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <CalendarClock className="w-4 h-4 text-sky-600" />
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

        {/* Right Main Follow-up Workspace */}
        <div className="lg:col-span-9 space-y-4">
          {/* Patient Header */}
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

          {/* Row 1: Upcoming Follow-up + Follow-up History */}
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
            <section className="xl:col-span-5 soft-card p-5 flex flex-col justify-between space-y-4">
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <Calendar className="w-4 h-4 text-sky-600" />
                  <h3 className="text-sm font-bold text-slate-800">Upcoming Follow-up</h3>
                </div>

                <div className="p-3.5 rounded-2xl bg-sky-50/80 border border-sky-200 flex items-center gap-3">
                  <span className="w-10 h-10 rounded-xl bg-white text-sky-600 flex items-center justify-center shadow-2xs shrink-0">
                    <Calendar className="w-5 h-5" />
                  </span>
                  <div>
                    <p className="text-sm font-bold text-slate-900">{upcomingDate}</p>
                    <p className="text-xs text-slate-600">{upcomingReason}</p>
                  </div>
                </div>
              </div>

              <div className="flex items-end justify-between gap-2 text-xs pt-1">
                <div className="space-y-1.5 text-slate-600">
                  <p className="flex items-center gap-2">
                    <UserCheck className="w-3.5 h-3.5 text-slate-400" />
                    <span>Consultant : <strong className="text-slate-800">{DOCTOR_PROFILE.name}</strong></span>
                  </p>
                  <p className="flex items-center gap-2">
                    <MapPin className="w-3.5 h-3.5 text-slate-400" />
                    <span>Location : <strong className="text-slate-800">Gastroenterology OPD</strong></span>
                  </p>
                </div>
                <button
                  onClick={() => setShowRescheduleModal(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold cursor-pointer shrink-0"
                >
                  <RefreshCw className="w-3.5 h-3.5" /> Reschedule
                </button>
              </div>
            </section>

            <section className="xl:col-span-7 soft-card p-5">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <FileText className="w-4 h-4 text-sky-600" />
                  <h3 className="text-sm font-bold text-slate-800">
                    Follow-up History <span className="text-xs font-normal text-slate-400">(Last 5 Visits)</span>
                  </h3>
                </div>
                <button
                  onClick={() => setShowVisitsModal(true)}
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
                      <th className="py-2 px-2">Visit Date</th>
                      <th className="py-2 px-2">Follow-up Reason</th>
                      <th className="py-2 px-2">Type</th>
                      <th className="py-2 px-2">Status</th>
                      <th className="py-2 px-2 text-right">Details</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {history.slice(0, 5).map((h, i) => (
                      <tr key={h.id} className="hover:bg-slate-50/70">
                        <td className="py-2 px-2 text-slate-500 font-semibold">{i + 1}</td>
                        <td className="py-2 px-2 text-slate-700 font-medium">{h.date}</td>
                        <td className="py-2 px-2 font-semibold text-slate-800">{h.reason}</td>
                        <td className="py-2 px-2 text-slate-500">{h.type}</td>
                        <td className="py-2 px-2">
                          <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-700 text-[10px] font-semibold">
                            {h.status}
                          </span>
                        </td>
                        <td className="py-2 px-2 text-right">
                          <button
                            onClick={() => setViewHistoryItem(h)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-sky-100 text-slate-700 hover:text-sky-700 text-[11px] font-semibold cursor-pointer"
                          >
                            <Eye className="w-3 h-3" /> View
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </div>

          {/* Row 2: Schedule Follow-up Form + Missed & Pending Reviews */}
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
            <section className="xl:col-span-5 soft-card p-5">
              <div className="flex items-center gap-2 mb-3">
                <CalendarClock className="w-4 h-4 text-sky-600" />
                <h3 className="text-sm font-bold text-slate-800">Schedule Follow-up</h3>
              </div>

              {schedBanner && (
                <div className="mb-3 p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>{schedBanner}</span>
                </div>
              )}

              <form onSubmit={handleScheduleFollowUp} className="space-y-3 text-xs">
                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="block font-semibold text-slate-600 mb-1">Follow-up Date *</label>
                    <div className="relative">
                      <Calendar className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        required
                        value={schedDate}
                        onChange={(e) => setSchedDate(e.target.value)}
                        className="w-full pl-8 pr-2 py-2 rounded-xl border border-slate-200 bg-slate-50 outline-none"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-600 mb-1">Time *</label>
                    <div className="relative">
                      <Clock className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                      <select
                        value={schedTime}
                        onChange={(e) => setSchedTime(e.target.value)}
                        className="w-full pl-8 pr-2 py-2 rounded-xl border border-slate-200 bg-slate-50 outline-none"
                      >
                        <option>09:30 AM</option>
                        <option>10:30 AM</option>
                        <option>11:30 AM</option>
                        <option>02:30 PM</option>
                        <option>04:00 PM</option>
                      </select>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="block font-semibold text-slate-600 mb-1">Follow-up Type *</label>
                    <select
                      value={schedType}
                      onChange={(e) => setSchedType(e.target.value)}
                      className="w-full p-2 rounded-xl border border-slate-200 bg-slate-50 outline-none"
                    >
                      <option>OPD Follow-up</option>
                      <option>Tele-GI Consultation</option>
                      <option>Daycare Infusion</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-600 mb-1">Reason *</label>
                    <select
                      value={schedReason}
                      onChange={(e) => setSchedReason(e.target.value)}
                      className="w-full p-2 rounded-xl border border-slate-200 bg-slate-50 outline-none"
                    >
                      <option>Liver Function Review</option>
                      <option>Post Endoscopy Review</option>
                      <option>Biopsy Review</option>
                      <option>IBD Flare Check</option>
                      <option>H. pylori Eradication Check</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-slate-600 mb-1">Notes</label>
                  <textarea
                    rows={2}
                    value={schedNotes}
                    onChange={(e) => setSchedNotes(e.target.value)}
                    className="w-full p-2 rounded-xl border border-slate-200 bg-slate-50 outline-none"
                  />
                </div>

                <div className="flex justify-end">
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-semibold cursor-pointer"
                  >
                    <Calendar className="w-3.5 h-3.5" /> Schedule Follow-up
                  </button>
                </div>
              </form>
            </section>

            <section className="xl:col-span-7 soft-card p-5">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-bold text-slate-800">
                  Missed &amp; Pending Reviews ({reviews.length})
                </h3>
                <button
                  onClick={() => setShowAllReviewsModal(true)}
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
                      <th className="py-2 px-2">Review / Follow-up</th>
                      <th className="py-2 px-2">Due Date</th>
                      <th className="py-2 px-2">Status</th>
                      <th className="py-2 px-2 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {reviews.map((rev, idx) => (
                      <tr key={rev.id} className="hover:bg-slate-50/70">
                        <td className="py-2.5 px-2 text-slate-500 font-semibold">{idx + 1}</td>
                        <td className="py-2.5 px-2 font-bold text-slate-800">{rev.title}</td>
                        <td className="py-2.5 px-2 text-slate-500">{rev.dueDate}</td>
                        <td className="py-2.5 px-2">
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold ${
                              rev.status === 'Missed'
                                ? 'bg-rose-100 text-rose-700'
                                : rev.status === 'Reviewed'
                                ? 'bg-emerald-100 text-emerald-700'
                                : 'bg-amber-100 text-amber-800'
                            }`}
                          >
                            {rev.status}
                          </span>
                        </td>
                        <td className="py-2.5 px-2 text-right">
                          {rev.status === 'Missed' ? (
                            <button
                              onClick={() => {
                                setSchedReason(rev.title);
                                setShowRescheduleModal(true);
                              }}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-sky-100 text-slate-700 hover:text-sky-700 text-[11px] font-semibold cursor-pointer"
                            >
                              <Calendar className="w-3 h-3" /> Reschedule
                            </button>
                          ) : (
                            <button
                              onClick={() =>
                                setReviews((prev) =>
                                  prev.map((r) =>
                                    r.id === rev.id ? { ...r, status: 'Reviewed' } : r
                                  )
                                )
                              }
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-emerald-100 text-slate-700 hover:text-emerald-700 text-[11px] font-semibold cursor-pointer"
                            >
                              <FileText className="w-3 h-3" />
                              {rev.status === 'Reviewed' ? 'Reviewed ✓' : 'Review'}
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </div>

          {/* Bottom Full-Width: Consultation Notes (Follow-up Visit) */}
          <section className="soft-card p-5">
            <div className="flex items-center justify-between mb-2.5">
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-sky-600" />
                <h3 className="text-sm font-bold text-slate-800">
                  Consultation Notes <span className="text-xs font-normal text-slate-400">(Follow-up Visit)</span>
                </h3>
              </div>
              {draftSaved && (
                <span className="text-xs font-semibold text-emerald-600">
                  Saved to Follow-up History ✓
                </span>
              )}
            </div>
            <div className="flex flex-col sm:flex-row gap-3 items-end">
              <textarea
                rows={3}
                value={consultNotes}
                onChange={(e) => setConsultNotes(e.target.value)}
                className="flex-1 w-full p-3 rounded-xl border border-slate-200 bg-slate-50/70 text-xs text-slate-700 outline-none focus:border-sky-400 focus:bg-white"
              />
              <button
                onClick={handleSaveDraft}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white border border-slate-200 hover:bg-sky-50 hover:border-sky-300 text-slate-700 hover:text-sky-700 text-xs font-semibold cursor-pointer shrink-0"
              >
                <Save className="w-3.5 h-3.5" /> Save Draft
              </button>
            </div>
          </section>
        </div>
      </div>

      {/* View History Detail Modal */}
      {viewHistoryItem && (
        <div className="fixed inset-0 z-50 bg-slate-900/45 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="soft-card w-full max-w-md p-6 space-y-3 text-xs">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <h3 className="text-sm font-bold text-slate-900">{viewHistoryItem.reason}</h3>
              <button onClick={() => setViewHistoryItem(null)} className="text-slate-400 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-slate-500">
              <strong>Visit Date:</strong> {viewHistoryItem.date} · <strong>Type:</strong> {viewHistoryItem.type}
            </p>
            <p className="p-3 rounded-xl bg-slate-50 border border-slate-100 text-slate-700 leading-relaxed">
              {viewHistoryItem.notes}
            </p>
          </div>
        </div>
      )}

      {/* Reschedule Modal */}
      {showRescheduleModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/45 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="soft-card w-full max-w-sm p-6 space-y-3 text-xs">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900">Reschedule Follow-up</h3>
              <button onClick={() => setShowRescheduleModal(false)} className="text-slate-400 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div>
              <label className="block font-semibold text-slate-600 mb-1">New Date</label>
              <input
                type="text"
                value={schedDate}
                onChange={(e) => setSchedDate(e.target.value)}
                className="w-full p-2 rounded-xl border border-slate-200 bg-slate-50 outline-none"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-600 mb-1">New Time</label>
              <input
                type="text"
                value={schedTime}
                onChange={(e) => setSchedTime(e.target.value)}
                className="w-full p-2 rounded-xl border border-slate-200 bg-slate-50 outline-none"
              />
            </div>
            <div className="flex justify-end gap-2 pt-1">
              <button
                onClick={() => setShowRescheduleModal(false)}
                className="px-3.5 py-1.5 rounded-xl border border-slate-200 text-slate-600 font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  setUpcomingDate(`${schedDate}, ${schedTime}`);
                  setUpcomingReason(schedReason);
                  setShowRescheduleModal(false);
                }}
                className="px-3.5 py-1.5 rounded-xl bg-sky-600 text-white font-semibold cursor-pointer"
              >
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}

      {/* All Reviews Modal */}
      {showAllReviewsModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/45 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="soft-card w-full max-w-lg p-6 space-y-3 text-xs">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <h3 className="text-sm font-bold text-slate-900">All Missed &amp; Pending Reviews</h3>
              <button onClick={() => setShowAllReviewsModal(false)} className="text-slate-400 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            {reviews.map((r) => (
              <div key={r.id} className="p-3 rounded-xl bg-slate-50 border border-slate-100 flex justify-between">
                <div>
                  <p className="font-bold text-slate-800">{r.title}</p>
                  <p className="text-slate-500">Due: {r.dueDate}</p>
                </div>
                <span className="font-semibold text-slate-700">{r.status}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* EMR & Visits Modals */}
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
            <p><strong>Upcoming Follow-up:</strong> {upcomingDate} ({upcomingReason})</p>
            <p><strong>Latest Notes:</strong> {consultNotes}</p>
          </div>
        </div>
      )}

      {showVisitsModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/45 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="soft-card w-full max-w-lg p-6 space-y-3 text-xs">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <h3 className="text-sm font-bold text-slate-900">
                All Follow-up Visits · {prefix} {patient.name}
              </h3>
              <button onClick={() => setShowVisitsModal(false)} className="text-slate-400 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-2 max-h-72 overflow-y-auto">
              {history.map((h) => (
                <div key={h.id} className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                  <p className="font-bold text-slate-800">{h.date} · {h.reason}</p>
                  <p className="text-slate-600 mt-0.5">{h.notes}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
