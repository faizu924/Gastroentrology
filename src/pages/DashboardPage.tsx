import React, { useState } from 'react';
import { Activity, Check, ChevronLeft, ChevronRight, Clock, FileText, X } from 'lucide-react';
import {
  DOCTOR_PROFILE,
  getCalendarDayDetails,
  MARCH_CALENDAR_EVENTS,
  ONLINE_APPOINTMENTS,
  PATIENTS_OVERVIEW_BARS,
} from '../data/gastroData';
import type { CalendarCategoryKey } from '../data/gastroData';
import type { NavTab, Patient } from '../types/gastro';
import { PatientAvatar } from '../components/PatientAvatar';
import { WelcomePopup } from '../components/WelcomePopup';

interface DashboardPageProps {
  patients: Patient[];
  selectedPatientId: string;
  onSelectPatient: (id: string) => void;
  onOpenPatientEmr: (id: string) => void;
  onNavigate: (tab: NavTab) => void;
}

const STAT_PILLS = [
  { label: 'New Patients', value: '07', barColor: 'bg-blue-600', fill: 'w-2/5' },
  { label: 'Follow ups', value: '15', barColor: 'bg-teal-500', fill: 'w-3/5' },
  { label: 'Referred', value: '11', barColor: 'bg-amber-500', fill: 'w-1/2' },
  { label: 'Online / Onsite', value: '07/14', barColor: 'bg-emerald-500', fill: 'w-1/2' },
  { label: 'IP Patients', value: '12', barColor: 'bg-pink-500', fill: 'w-3/5' },
];

const CALENDAR_RING: Record<string, string> = {
  consultation: 'border-2 border-cyan-400 text-slate-800',
  endoscopy: 'border-2 border-rose-500 text-slate-800',
  administration: 'border-2 border-amber-500 text-slate-800',
  advance: 'border-2 border-emerald-500 text-slate-800',
};

const SCHEDULE_BAR_DATA: Record<
  'Daily' | 'Weekly' | 'Monthly' | 'Yearly',
  {
    subtitle: string;
    rows: {
      rowLabel: string;
      title: string;
      metric: string;
      tag: string;
      widthPct: number;
      barClass: string;
      stripeClass: string;
    }[];
  }
> = {
  Daily: {
    subtitle: 'Take a look to your schedule for today',
    rows: [
      { rowLabel: '09 - 11 AM', title: 'GI OPD Clinic', metric: '18 visits', tag: 'Morning OPD', widthPct: 82, barClass: 'bg-emerald-600/65', stripeClass: 'border-l-emerald-500' },
      { rowLabel: '11 - 01 PM', title: 'Upper GI EGD', metric: '06 procedures', tag: 'Endoscopy Suite', widthPct: 68, barClass: 'bg-sky-600/75', stripeClass: 'border-l-sky-500' },
      { rowLabel: '02 - 04 PM', title: 'IBD & Liver', metric: '14 visits', tag: 'Afternoon OPD', widthPct: 90, barClass: 'bg-indigo-500/75', stripeClass: 'border-l-indigo-600' },
      { rowLabel: '04 - 06 PM', title: 'Tele-GI & MDT', metric: '09 visits', tag: 'Board Review', widthPct: 62, barClass: 'bg-rose-500/70', stripeClass: 'border-l-rose-600' },
    ],
  },
  Weekly: {
    subtitle: 'Take a look to your schedule for this week',
    rows: [
      { rowLabel: 'Mon - Tue', title: 'OPD & EGD', metric: '64 visits', tag: 'Early Week', widthPct: 76, barClass: 'bg-emerald-600/65', stripeClass: 'border-l-emerald-500' },
      { rowLabel: 'Wed - Thu', title: 'Colonoscopy', metric: '52 visits', tag: 'Mid Week', widthPct: 84, barClass: 'bg-sky-600/75', stripeClass: 'border-l-sky-500' },
      { rowLabel: 'Friday', title: 'FibroScan OPD', metric: '48 visits', tag: 'Liver Clinic', widthPct: 72, barClass: 'bg-indigo-500/75', stripeClass: 'border-l-indigo-600' },
      { rowLabel: 'Saturday', title: 'Ward Rounds', metric: '28 visits', tag: 'IP Review', widthPct: 58, barClass: 'bg-rose-500/70', stripeClass: 'border-l-rose-600' },
    ],
  },
  Monthly: {
    subtitle: 'Take a look to your schedule for this month',
    rows: [
      { rowLabel: 'Week 1', title: 'W1 GI Patients', metric: '214 visits', tag: 'Mar 01 – 07', widthPct: 70, barClass: 'bg-emerald-600/65', stripeClass: 'border-l-emerald-500' },
      { rowLabel: 'Week 2', title: 'W2 GI Patients', metric: '248 visits', tag: 'Mar 08 – 14', widthPct: 82, barClass: 'bg-sky-600/75', stripeClass: 'border-l-sky-500' },
      { rowLabel: 'Week 3', title: 'W3 GI Patients', metric: '276 visits', tag: 'Mar 15 – 21', widthPct: 92, barClass: 'bg-indigo-500/75', stripeClass: 'border-l-indigo-600' },
      { rowLabel: 'Week 4', title: 'W4 GI Patients', metric: '230 visits', tag: 'Mar 22 – 31', widthPct: 76, barClass: 'bg-rose-500/70', stripeClass: 'border-l-rose-600' },
    ],
  },
  Yearly: {
    subtitle: 'Take a look to your schedule for this year',
    rows: [
      { rowLabel: 'Jan - Mar', title: 'Q1 patients', metric: '812 visits', tag: 'Quarter 1', widthPct: 70, barClass: 'bg-emerald-600/65', stripeClass: 'border-l-emerald-500' },
      { rowLabel: 'Apr - Jun', title: 'Q2 patients', metric: '934 visits', tag: 'Quarter 2', widthPct: 82, barClass: 'bg-sky-600/75', stripeClass: 'border-l-sky-500' },
      { rowLabel: 'Jul - Sep', title: 'Q3 patients', metric: '1,046 visits', tag: 'Quarter 3', widthPct: 94, barClass: 'bg-indigo-500/75', stripeClass: 'border-l-indigo-600' },
      { rowLabel: 'Oct - Dec', title: 'Q4 patients', metric: '875 visits', tag: 'Quarter 4', widthPct: 76, barClass: 'bg-rose-500/70', stripeClass: 'border-l-rose-600' },
    ],
  },
};

export const DashboardPage: React.FC<DashboardPageProps> = ({
  patients,
  selectedPatientId: _selectedPatientId,
  onSelectPatient: _onSelectPatient,
  onOpenPatientEmr,
  onNavigate,
}) => {
  const [scheduleMode, setScheduleMode] = useState<'Daily' | 'Weekly' | 'Monthly' | 'Yearly'>('Yearly');
  const [overviewRange, setOverviewRange] = useState<'Today' | 'This Week' | 'This Month'>('Today');
  const [overviewCategory, setOverviewCategory] = useState<'Consultation' | 'Endoscopy' | 'Administration' | 'Advance'>('Consultation');
  const [selectedDay, setSelectedDay] = useState<number>(26);
  const [calendarMonthIdx, setCalendarMonthIdx] = useState<number>(2); // 0=Jan, 1=Feb, 2=Mar, 3=Apr
  const MONTHS = ['January', 'February', 'March', 'April', 'May'];
  const [calendarModalDay, setCalendarModalDay] = useState<number | null>(null);
  const [activeCategory, setActiveCategory] = useState<CalendarCategoryKey>('consultation');

  const currentPatient = patients.find((p) => p.status === 'Ongoing') || patients[1] || patients[0];
  const nextPatient = patients.find((p) => p.status === 'Scheduled' && p.id !== currentPatient?.id) || patients[2];
  const topFive = patients.slice(0, 5);

  const eventMap = new Map(MARCH_CALENDAR_EVENTS.map((e) => [e.day, e.type]));
  const barData = PATIENTS_OVERVIEW_BARS[overviewRange];

  const priorityBadge = (priority?: string) => {
    if (!priority) return null;
    const styles =
      priority === 'High'
        ? 'bg-rose-600 text-white'
        : priority === 'Medium'
        ? 'bg-amber-400 text-slate-900'
        : 'bg-emerald-500 text-white';
    return (
      <span className={`px-3 py-0.5 rounded-full text-[11px] font-semibold shadow-xs ${styles}`}>
        {priority}
      </span>
    );
  };

  return (
    <div className="space-y-5">
      <WelcomePopup />
      {/* Greeting & Quick Status Strip */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <p className="text-[15px] font-semibold text-rose-400">
            Monday, March 16, 2026 <span className="text-slate-400 font-normal text-xs ml-1.5">10:05 am</span>
          </p>
          <h1 className="text-xl font-bold text-slate-800 mt-0.5">
            Good Morning, {DOCTOR_PROFILE.name}
          </h1>
        </div>

        {/* Center Current / Next / Waiting Pill */}
        <div className="soft-card px-5 py-3 flex flex-wrap items-center gap-6 rounded-2xl">
          <div className="flex items-center gap-2.5">
            <span className="text-xs font-semibold text-cyan-600">Current patient :</span>
            <div>
              <p className="text-sm font-bold text-slate-800 leading-tight">{currentPatient?.name}</p>
              <p className="text-[11px] text-slate-400">{currentPatient?.visitReason}</p>
            </div>
          </div>

          <div className="h-7 w-px bg-slate-200 hidden sm:block" />

          <div className="flex items-center gap-2.5">
            <span className="text-xs font-semibold text-pink-500">Next patient :</span>
            <div>
              <p className="text-sm font-bold text-slate-800 leading-tight">{nextPatient?.name}</p>
              <p className="text-[11px] text-slate-400">{nextPatient?.visitReason}</p>
            </div>
          </div>

          <div className="h-7 w-px bg-slate-200 hidden sm:block" />

          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-slate-500">Waiting Patients :</span>
            <span className="text-sm font-bold text-slate-800">20+</span>
          </div>
        </div>

        {/* Right Doctor Badge */}
        <div className="soft-card px-4 py-2.5 flex items-center gap-3 rounded-2xl self-start lg:self-auto">
          <div className="w-9 h-9 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center">
            <Activity className="w-5 h-5" />
          </div>
          <div>
            <p className="text-sm font-bold text-slate-800 leading-tight">{DOCTOR_PROFILE.name}</p>
            <p className="text-[11px] text-slate-500">{DOCTOR_PROFILE.specialty}</p>
          </div>
        </div>
      </div>

      {/* Top Grid: Today's Appointments (Left) + Calendar (Right) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* Today's Appointments */}
        <section className="xl:col-span-7 soft-card p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-slate-800">Today’s Appointments</h2>
            <button
              onClick={() => onNavigate('appointments')}
              className="text-xs font-semibold text-slate-600 hover:text-sky-600 flex items-center gap-0.5 cursor-pointer"
            >
              View all <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* 5 Mini Stat Pills */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 mb-5">
            {STAT_PILLS.map((stat) => (
              <div
                key={stat.label}
                className="bg-white border border-slate-100 rounded-xl px-3 py-2 shadow-xs"
              >
                <div className="flex items-center justify-between gap-1 text-[11px]">
                  <span className="text-slate-500 truncate">{stat.label}</span>
                  <span className="font-bold text-slate-800">{stat.value}</span>
                </div>
                <div className="h-1 w-full bg-slate-100 rounded-full mt-2 overflow-hidden">
                  <div className={`h-full rounded-full ${stat.barColor} ${stat.fill}`} />
                </div>
              </div>
            ))}
          </div>

          {/* 5 Patient Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3 pt-2">
            {topFive.map((patient) => {
              return (
                <div key={patient.id} className="flex flex-col items-center">
                  <div className="h-5 flex items-center justify-center mb-1.5">
                    {priorityBadge(patient.priority)}
                  </div>
                  <button
                    onClick={() => onOpenPatientEmr(patient.id)}
                    className="w-full rounded-2xl p-3 text-center transition-all border cursor-pointer flex flex-col items-center bg-white border-slate-100 hover:border-slate-200 hover:bg-slate-50/70"
                  >
                    <PatientAvatar
                      name={patient.name}
                      bgClass={patient.avatarBg}
                      textClass={patient.avatarText}
                      size="md"
                    />
                    <p className="text-xs font-bold text-slate-800 mt-2.5 truncate w-full">
                      {patient.name}
                    </p>
                    <p className="text-[11px] text-slate-500 truncate w-full mt-0.5">
                      {patient.visitReason}
                    </p>
                    <p className="text-[10px] text-slate-400 mt-1">
                      Age : {patient.age}/ {patient.gender}
                    </p>
                    <p className="text-[9px] text-slate-400 mt-0.5 font-mono">{patient.uhid}</p>
                  </button>
                  <span className="text-[11px] font-medium text-slate-600 mt-2">
                    {patient.appointmentTime}
                  </span>
                </div>
              );
            })}
          </div>
        </section>

        {/* Calendar Card */}
        <section className="xl:col-span-5 soft-card p-5 flex flex-col justify-between relative">
          <div>
            <div className="flex items-center justify-between mb-4">
              <button
                onClick={() => {
                  setCalendarMonthIdx((m) => Math.max(0, m - 1));
                  setCalendarModalDay(null);
                }}
                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-600 cursor-pointer"
                aria-label="Previous Month"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <h2 className="text-sm font-bold text-slate-800">{MONTHS[calendarMonthIdx]} 2026</h2>
              <button
                onClick={() => {
                  setCalendarMonthIdx((m) => Math.min(MONTHS.length - 1, m + 1));
                  setCalendarModalDay(null);
                }}
                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-600 cursor-pointer"
                aria-label="Next Month"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-7 text-center text-[11px] font-semibold text-slate-500 mb-2">
              {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => (
                <div key={i} className="py-1">
                  {d}
                </div>
              ))}
            </div>

            <div className="relative">
              <div className="grid grid-cols-7 gap-y-2 text-center">
                {Array.from({ length: 31 }, (_, i) => i + 1).map((day) => {
                  const eventType = eventMap.get(day);
                  const isSelected = selectedDay === day;
                  const ringStyle = eventType
                    ? CALENDAR_RING[eventType]
                    : 'border border-slate-200 text-slate-600';
                  return (
                    <div key={day} className="flex justify-center">
                      <button
                        onClick={() => {
                          setSelectedDay(day);
                          setCalendarModalDay(day);
                          setActiveCategory('consultation');
                        }}
                        className={`w-8 h-8 rounded-full text-xs font-medium flex items-center justify-center transition cursor-pointer ${ringStyle} ${
                          isSelected ? 'bg-sky-50 ring-2 ring-sky-200 font-bold' : 'hover:bg-slate-50'
                        }`}
                      >
                        {day}
                      </button>
                    </div>
                  );
                })}
              </div>

              {/* In-Calendar Date Detail Overlay (matching screenshot) */}
              {calendarModalDay !== null && (() => {
                const breakdown = getCalendarDayDetails(calendarModalDay + calendarMonthIdx * 3);
                const totalAll = breakdown.reduce((s, b) => s + b.total, 0);
                const completedAll = breakdown.reduce((s, b) => s + b.completed, 0);
                const pendingAll = breakdown.reduce((s, b) => s + b.pending, 0);
                const activeDetail =
                  breakdown.find((b) => b.key === activeCategory) || breakdown[0];
                const pad = (n: number) => (n > 0 && n < 10 ? `0${n}` : `${n}`);

                return (
                  <>
                    {/* Floating Left Category Details Popover */}
                    <div className="hidden md:block absolute right-[calc(100%+18px)] top-4 w-[315px] rounded-2xl bg-[#e3e3e3]/95 backdrop-blur-md shadow-xl border border-slate-300/80 p-4 z-30 text-slate-800">
                      {/* Right-pointing speech arrow */}
                      <div className="w-3.5 h-3.5 bg-[#e3e3e3] border-r border-t border-slate-300/80 rotate-45 absolute -right-2 top-1/2 -translate-y-1/2" />
                      <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-slate-300/80">
                        <span className="text-xs font-bold text-slate-800">
                          {calendarModalDay} March 2026
                        </span>
                        <div className="flex items-center gap-1.5">
                          <span className={`w-2.5 h-2.5 rounded-full ${activeDetail.dotColor}`} />
                          <span className="text-xs font-semibold text-slate-800">
                            {activeDetail.label} Details
                          </span>
                        </div>
                        <button
                          onClick={() => setCalendarModalDay(null)}
                          className="w-5 h-5 rounded-full bg-slate-900 text-white flex items-center justify-center hover:bg-slate-700 cursor-pointer"
                          aria-label="Close details popover"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>

                      <div className="mt-3 space-y-2.5">
                        <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
                          <span className="w-2.5 h-2.5 rounded-full bg-slate-800" />
                          <span>
                            {pad(activeDetail.total)} {activeDetail.label}
                          </span>
                        </div>
                        <ul className="space-y-1.5 pl-1 text-[11px] text-slate-700 font-medium">
                          <li className="flex items-center gap-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-slate-500" />
                            Completed Patients : {pad(activeDetail.completed)}
                          </li>
                          <li className="flex items-center gap-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-slate-500" />
                            Pending Patients : {pad(activeDetail.pending)}
                          </li>
                          <li className="flex items-center gap-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-slate-500" />
                            Total Patients : {pad(activeDetail.total)}
                          </li>
                        </ul>
                      </div>
                    </div>

                    {/* In-Card Summary Overlay */}
                    <div className="absolute inset-0 z-20 rounded-2xl bg-gradient-to-br from-[#f8fafc] via-white to-[#eef7f8] border border-slate-200 shadow-lg p-4 flex flex-col justify-between">
                      <div className="flex items-center justify-between pb-2.5 border-b border-slate-200/80">
                        <h3 className="text-sm font-bold text-slate-800">
                          {calendarModalDay} March 2026
                        </h3>
                        <button
                          onClick={() => setCalendarModalDay(null)}
                          className="w-5 h-5 rounded-full bg-slate-900 text-white flex items-center justify-center hover:bg-slate-700 cursor-pointer"
                          aria-label="Close date summary"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>

                      <div className="grid grid-cols-2 gap-3 my-auto py-2">
                        {/* Left: Category List */}
                        <div className="space-y-1.5 pr-2 border-r border-slate-200/80">
                          {breakdown.map((item) => {
                            const isCatActive = item.key === activeCategory;
                            return (
                              <button
                                key={item.key}
                                onClick={() => setActiveCategory(item.key)}
                                className={`w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-left text-xs font-medium transition cursor-pointer ${
                                  isCatActive
                                    ? 'bg-white border border-slate-200 shadow-2xs font-semibold text-slate-900'
                                    : 'text-slate-700 hover:bg-white/60'
                                }`}
                              >
                                <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${item.dotColor}`} />
                                <span className="truncate">
                                  {item.label} : {pad(item.total)}
                                </span>
                              </button>
                            );
                          })}
                        </div>

                        {/* Right: Totals */}
                        <div className="flex flex-col justify-between pl-2 py-1 text-xs">
                          <div className="space-y-2.5 text-slate-700 font-medium">
                            <p>Completed Patients : <strong className="text-slate-900">{pad(completedAll)}</strong></p>
                            <p>Pending Patients : <strong className="text-slate-900">{pad(pendingAll)}</strong></p>
                          </div>
                          <p className="text-sm font-bold text-slate-900 pt-2">
                            Total Patients : {pad(totalAll)}
                          </p>
                        </div>
                      </div>
                    </div>
                  </>
                );
              })()}
            </div>
          </div>

          {/* Calendar Legend */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-4 mt-3 border-t border-slate-100 text-[11px] text-slate-600">
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-cyan-400" /> Consultation
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-rose-500" /> Endoscopy
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-amber-500" /> Administration
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500" /> Advance
            </span>
          </div>
        </section>
      </div>

      {/* Middle Grid: Online Appointments (Left) + Patients Overview (Right) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch">
        {/* Online Appointments */}
        <section className="xl:col-span-7 soft-card p-5 flex flex-col justify-between">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <h2 className="text-base font-bold text-slate-800">Online appointments</h2>
              <div className="flex items-center gap-3 text-[11px] text-slate-500">
                <span>• 18 Scheduled</span>
                <span>• 06 Completed</span>
                <span>• 12 Pending</span>
              </div>
            </div>

            <div className="flex items-center gap-2 pb-3 mb-3 border-b border-slate-100">
              <span className="w-6 h-6 rounded-full border border-slate-200 text-[11px] font-bold flex items-center justify-center text-slate-700">
                {selectedDay}
              </span>
              <span className="text-xs font-medium text-slate-600">{MONTHS[calendarMonthIdx]} 2026</span>
            </div>

            <div className="space-y-3">
              {ONLINE_APPOINTMENTS.map((item) => (
                <div
                  key={item.id}
                  className={`flex items-center justify-between gap-3 p-3 rounded-2xl border ${
                    item.kind === 'break'
                      ? 'bg-slate-50/80 border-slate-100'
                      : 'bg-white border-slate-100'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${
                        item.kind === 'completed'
                          ? 'bg-emerald-500 text-white'
                          : item.kind === 'break'
                          ? 'bg-slate-200 text-slate-600'
                          : 'bg-slate-200 text-slate-700'
                      }`}
                    >
                      {item.kind === 'completed' ? (
                        <Check className="w-4 h-4" />
                      ) : item.kind === 'break' ? (
                        <Clock className="w-4 h-4" />
                      ) : (
                        '*'
                      )}
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-800">{item.title}</p>
                      {item.subtitle && <p className="text-[11px] text-slate-400">{item.subtitle}</p>}
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {item.participants && (
                      <div className="flex -space-x-2">
                        {item.participants.map((p) => (
                          <span
                            key={p}
                            className="w-6 h-6 rounded-full bg-sky-100 text-sky-700 text-[9px] font-bold flex items-center justify-center ring-2 ring-white"
                          >
                            {p}
                          </span>
                        ))}
                      </div>
                    )}
                    <span className="text-[11px] text-slate-500 font-medium">
                      {item.duration || item.timeRange}
                    </span>
                    {item.kind === 'completed' && (
                      <span className="w-7 h-7 rounded-full bg-slate-100 flex items-center justify-center text-slate-500">
                        <FileText className="w-3.5 h-3.5" />
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Patients Overview Bar Chart */}
        <section className="xl:col-span-5 soft-card p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-slate-800">Patients Overview</h2>
            <select
              value={overviewRange}
              onChange={(e) => setOverviewRange(e.target.value as 'Today' | 'This Week' | 'This Month')}
              className="text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-xl px-3 py-1.5 outline-none cursor-pointer"
            >
              <option value="Today">Today</option>
              <option value="This Week">This Week</option>
              <option value="This Month">This Month</option>
            </select>
          </div>

          <div className="flex items-end gap-3 h-48 pt-6 pb-2 border-b border-slate-200/80">
            {/* Y-axis labels including No */}
            <div className="flex flex-col justify-between h-full text-[11px] text-slate-500 pr-2 border-r border-slate-200/70">
              <span>140</span>
              <span>105</span>
              <span>70</span>
              <span>35</span>
              <span>0</span>
              <span className="font-bold text-slate-800">No</span>
            </div>

            <div className="flex-1 grid grid-cols-5 gap-3 items-end h-full">
              {barData.map((bar) => {
                const factor =
                  overviewCategory === 'Consultation'
                    ? 1
                    : overviewCategory === 'Endoscopy'
                    ? 0.65
                    : overviewCategory === 'Administration'
                    ? 0.45
                    : 0.78;
                const val = Math.round(bar.value * factor);
                const heightPct = Math.max(12, Math.round((val / 140) * 100));

                const activeBarClass =
                  overviewCategory === 'Consultation'
                    ? 'cyan-glow-bar'
                    : overviewCategory === 'Endoscopy'
                    ? 'bg-gradient-to-b from-rose-400 to-rose-500 shadow-[0_0_20px_rgba(244,63,94,0.45)]'
                    : overviewCategory === 'Administration'
                    ? 'bg-gradient-to-b from-amber-400 to-amber-500 shadow-[0_0_20px_rgba(245,158,11,0.45)]'
                    : 'bg-gradient-to-b from-emerald-400 to-emerald-500 shadow-[0_0_20px_rgba(16,185,129,0.45)]';

                const inactiveBarClass =
                  overviewCategory === 'Consultation'
                    ? 'bg-[#a8d5da]'
                    : overviewCategory === 'Endoscopy'
                    ? 'bg-rose-200'
                    : overviewCategory === 'Administration'
                    ? 'bg-amber-200'
                    : 'bg-emerald-200';

                return (
                  <div key={bar.label} className="flex flex-col items-center justify-end h-full">
                    <span className="px-2.5 py-0.5 rounded-full border border-slate-300 bg-white text-[10px] font-semibold text-slate-700 mb-1.5 shadow-2xs">
                      {val}
                    </span>
                    <div
                      style={{ height: `${heightPct}%` }}
                      className={`w-full max-w-[46px] rounded-t-xl transition-all duration-300 ${
                        bar.active ? activeBarClass : inactiveBarClass
                      }`}
                    />
                  </div>
                );
              })}
            </div>
          </div>

          {/* X-axis row with Time prefix */}
          <div className="flex items-center mt-2.5">
            <span className="text-xs font-bold text-slate-800 w-9 shrink-0">Time</span>
            <div className="flex-1 grid grid-cols-5 gap-1 text-center">
              {barData.map((bar) => {
                const activeTimeClass =
                  overviewCategory === 'Consultation'
                    ? 'text-[#0284c7] font-bold'
                    : overviewCategory === 'Endoscopy'
                    ? 'text-rose-600 font-bold'
                    : overviewCategory === 'Administration'
                    ? 'text-amber-600 font-bold'
                    : 'text-emerald-600 font-bold';
                return (
                  <span
                    key={bar.label}
                    className={`text-[10px] truncate ${
                      bar.active ? activeTimeClass : 'text-slate-600 font-medium'
                    }`}
                  >
                    {bar.label}
                  </span>
                );
              })}
            </div>
          </div>

          {/* Bottom Interactive Legend Pills */}
          <div className="flex flex-wrap items-center justify-between gap-2 mt-4 pt-2">
            {(
              [
                { key: 'Consultation', label: 'Consultation', dot: 'bg-cyan-500', pill: 'bg-[#a8d5da]/70 text-slate-900' },
                { key: 'Endoscopy', label: 'Endoscopy', dot: 'bg-rose-600', pill: 'bg-rose-100 text-rose-900' },
                { key: 'Administration', label: 'Administration', dot: 'bg-amber-500', pill: 'bg-amber-100 text-amber-900' },
                { key: 'Advance', label: 'Advance', dot: 'bg-emerald-500', pill: 'bg-emerald-100 text-emerald-900' },
              ] as const
            ).map((cat) => {
              const active = overviewCategory === cat.key;
              return (
                <button
                  key={cat.key}
                  onClick={() => setOverviewCategory(cat.key)}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-medium transition cursor-pointer ${
                    active
                      ? `${cat.pill} font-semibold`
                      : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  <span className={`w-2.5 h-2.5 rounded-full ${cat.dot}`} />
                  <span>{cat.label}</span>
                </button>
              );
            })}
          </div>
        </section>
      </div>

      {/* Full-Width Schedule (Horizontal Timeline Bar Chart) */}
      <section className="w-full soft-card p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 mb-4 border-b border-slate-100">
          <div>
            <h2 className="text-lg font-bold text-slate-800">Schedule</h2>
            <p className="text-xs text-slate-400 mt-0.5">
              {SCHEDULE_BAR_DATA[scheduleMode].subtitle}
            </p>
          </div>
          <div className="flex items-center gap-1.5 bg-slate-50 p-1 rounded-xl">
            {(['Daily', 'Weekly', 'Monthly', 'Yearly'] as const).map((mode) => (
              <button
                key={mode}
                onClick={() => setScheduleMode(mode)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                  scheduleMode === mode
                    ? 'bg-teal-100/80 text-teal-800 shadow-2xs'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                {mode}
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-slate-50/40 p-4">
          <div className="space-y-2.5">
            {SCHEDULE_BAR_DATA[scheduleMode].rows.map((row) => (
              <div key={row.rowLabel} className="flex items-center gap-4">
                <span className="w-24 shrink-0 text-xs font-medium text-slate-600">
                  {row.rowLabel}
                </span>
                <div className="flex-1 h-10 rounded-lg border border-slate-200/90 bg-white/70 relative overflow-hidden flex items-center">
                  {/* Subtle vertical grid lines */}
                  <div className="absolute inset-0 grid grid-cols-6 pointer-events-none">
                    {Array.from({ length: 6 }).map((_, idx) => (
                      <div key={idx} className="border-r border-slate-200/70 last:border-r-0" />
                    ))}
                  </div>
                  {/* Horizontal Bar */}
                  <div
                    style={{ width: `${row.widthPct}%` }}
                    className={`relative z-10 h-full rounded-r-xl border-l-4 ${row.stripeClass} ${row.barClass} flex items-center justify-between px-4 text-slate-900 transition-all duration-300`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="text-xs font-bold truncate">{row.title}</span>
                      <span className="text-[11px] font-medium text-slate-800/80 whitespace-nowrap">
                        {row.metric}
                      </span>
                    </div>
                    <span className="text-[11px] font-medium text-slate-800/80 hidden sm:inline whitespace-nowrap pr-2">
                      {row.tag}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
