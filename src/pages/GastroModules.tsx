import React, { useState } from 'react';
import {
  CheckCircle2,
  FlaskConical,
  Plus,
  ScanLine,
  Search,
  UtensilsCrossed,
} from 'lucide-react';
import { DIET_PLANS, FOLLOW_UPS, IMAGING_STUDIES, LAB_TESTS } from '../data/gastroData';
import type { FollowUpItem, LabTestRecord } from '../types/gastro';

export const LabTestsPage: React.FC = () => {
  const [labs, setLabs] = useState<LabTestRecord[]>(LAB_TESTS);
  const [category, setCategory] = useState<string>('All');
  const [search, setSearch] = useState('');

  const filtered = labs.filter((l) => {
    const matchCat = category === 'All' || l.category === category;
    const matchSearch =
      l.patientName.toLowerCase().includes(search.toLowerCase()) ||
      l.panelName.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSearch;
  });

  const orderQuickLab = () => {
    setLabs((prev) => [
      {
        id: `lab-${Date.now()}`,
        patientId: 'p-3',
        patientName: 'Robertson',
        panelName: 'H. pylori Stool Antigen',
        category: 'H. pylori & Celiac',
        resultValue: 'Pending',
        referenceRange: 'Negative',
        status: 'Pending',
        orderedDate: '16 Mar 2026',
      },
      ...prev,
    ]);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-800">Gastroenterology Lab Tests</h1>
          <p className="text-xs text-slate-500">
            Hepatic (LFT), Pancreatic enzymes, Fecal Calprotectin, H. pylori & Celiac serology
          </p>
        </div>
        <button
          onClick={orderQuickLab}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-sky-500 hover:bg-sky-600 text-white text-xs font-semibold cursor-pointer shadow-xs"
        >
          <Plus className="w-4 h-4" /> Order GI Lab Panel
        </button>
      </div>

      <div className="soft-card p-5 space-y-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search patient or GI lab panel..."
              className="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs outline-none"
            />
          </div>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="px-4 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-700 outline-none cursor-pointer"
          >
            <option value="All">All Categories</option>
            <option value="Hepatic (LFT)">Hepatic (LFT)</option>
            <option value="Pancreatic">Pancreatic</option>
            <option value="Inflammatory / IBD">Inflammatory / IBD</option>
            <option value="H. pylori & Celiac">H. pylori & Celiac</option>
            <option value="Hematology">Hematology</option>
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-400 uppercase text-[10px] tracking-wider">
                <th className="py-3 px-3">Patient</th>
                <th className="py-3 px-3">GI Lab Panel</th>
                <th className="py-3 px-3">Category</th>
                <th className="py-3 px-3">Result</th>
                <th className="py-3 px-3">Reference</th>
                <th className="py-3 px-3">Status</th>
                <th className="py-3 px-3">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50/70">
                  <td className="py-3 px-3 font-bold text-slate-800">{item.patientName}</td>
                  <td className="py-3 px-3 font-semibold text-slate-700 flex items-center gap-2">
                    <FlaskConical className="w-3.5 h-3.5 text-sky-500" />
                    {item.panelName}
                  </td>
                  <td className="py-3 px-3 text-slate-500">{item.category}</td>
                  <td className="py-3 px-3 font-bold text-slate-800">{item.resultValue}</td>
                  <td className="py-3 px-3 text-slate-400">{item.referenceRange}</td>
                  <td className="py-3 px-3">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold ${
                        item.status === 'Critical'
                          ? 'bg-rose-100 text-rose-700'
                          : item.status === 'Elevated'
                          ? 'bg-amber-100 text-amber-800'
                          : item.status === 'Normal'
                          ? 'bg-emerald-100 text-emerald-700'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {item.status}
                    </span>
                  </td>
                  <td className="py-3 px-3 text-slate-400">{item.orderedDate}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export const ImagingPage: React.FC = () => {
  const [filter, setFilter] = useState('All');
  const studies = IMAGING_STUDIES.filter((s) => filter === 'All' || s.status === filter);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-800">GI Endoscopy & Imaging</h1>
          <p className="text-xs text-slate-500">
            Upper GI Endoscopy (EGD), Colonoscopy, FibroScan, Abdominal Ultrasound & MRCP
          </p>
        </div>
        <div className="flex gap-1.5 bg-white p-1 rounded-full border border-slate-200">
          {['All', 'Reported', 'Scheduled'].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold cursor-pointer ${
                filter === f ? 'bg-sky-100 text-sky-700' : 'text-slate-500'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {studies.map((study) => (
          <div key={study.id} className="soft-card p-5 flex flex-col justify-between gap-3">
            <div>
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sky-50 text-sky-700 text-[11px] font-semibold">
                  <ScanLine className="w-3.5 h-3.5" /> {study.modality}
                </span>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                    study.severity === 'Urgent'
                      ? 'bg-rose-100 text-rose-700'
                      : study.severity === 'Moderate'
                      ? 'bg-amber-100 text-amber-800'
                      : 'bg-emerald-100 text-emerald-700'
                  }`}
                >
                  {study.severity}
                </span>
              </div>
              <h3 className="text-sm font-bold text-slate-800">{study.patientName}</h3>
              <p className="text-[11px] text-slate-400 mt-0.5">
                {study.date} · {study.indication}
              </p>
              <p className="text-xs text-slate-600 mt-3 p-3 rounded-xl bg-slate-50 border border-slate-100 leading-relaxed">
                {study.findings}
              </p>
            </div>
            <div className="flex items-center justify-between text-[11px] pt-1">
              <span className="font-semibold text-slate-500">Status: {study.status}</span>
              <span className="text-sky-600 font-semibold">Endoscopy Suite</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export const FollowUpsPage: React.FC = () => {
  const [items, setItems] = useState<FollowUpItem[]>(FOLLOW_UPS);

  const toggleComplete = (id: string) => {
    setItems((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, status: item.status === 'Completed' ? 'Due Today' : 'Completed' }
          : item
      )
    );
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-slate-800">GI Follow-ups & Surveillance</h1>
        <p className="text-xs text-slate-500">
          Post-endoscopy checks, IBD biologic infusions, variceal banding & H. pylori eradication
        </p>
      </div>

      <div className="soft-card p-5 divide-y divide-slate-100">
        {items.map((item) => (
          <div
            key={item.id}
            className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          >
            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold text-slate-800">{item.patientName}</span>
                <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600 text-[10px] font-semibold">
                  {item.channel}
                </span>
              </div>
              <p className="text-xs text-slate-600 mt-1">{item.reason}</p>
              <p className="text-[11px] text-slate-400 mt-0.5">{item.dueDate}</p>
            </div>
            <div className="flex items-center gap-2.5">
              <span
                className={`px-3 py-1 rounded-full text-[11px] font-semibold ${
                  item.status === 'Completed'
                    ? 'bg-emerald-100 text-emerald-700'
                    : item.status === 'Due Today'
                    ? 'bg-rose-100 text-rose-700'
                    : 'bg-amber-100 text-amber-800'
                }`}
              >
                {item.status}
              </span>
              <button
                onClick={() => toggleComplete(item.id)}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer"
              >
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                {item.status === 'Completed' ? 'Reopen' : 'Mark Done'}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export const DietPlanningPage: React.FC = () => {
  const [assignedId, setAssignedId] = useState<string | null>(null);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-slate-800">Therapeutic GI Diet Planning</h1>
        <p className="text-xs text-slate-500">
          Evidence-based nutrition protocols for IBS, GERD, IBD flares & Fatty Liver (MASLD)
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {DIET_PLANS.map((plan) => (
          <div key={plan.id} className="soft-card p-5 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <UtensilsCrossed className="w-4 h-4 text-teal-600" />
                  <h2 className="text-base font-bold text-slate-800">{plan.name}</h2>
                </div>
                <p className="text-xs text-slate-500 mt-0.5">{plan.targetCondition}</p>
              </div>
              <span className="px-3 py-1 rounded-full bg-teal-50 text-teal-700 text-[11px] font-bold">
                {plan.calories}
              </span>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">{plan.summary}</p>

            <div className="space-y-2 bg-slate-50 rounded-2xl p-3.5 border border-slate-100">
              {plan.meals.map((meal) => (
                <div key={meal.label} className="text-xs">
                  <span className="font-bold text-slate-700">{meal.label}: </span>
                  <span className="text-slate-600">{meal.items}</span>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <div className="flex flex-wrap gap-1.5">
                {plan.avoidList.map((avoid) => (
                  <span
                    key={avoid}
                    className="px-2.5 py-0.5 rounded-full bg-rose-50 text-rose-700 text-[10px] font-semibold"
                  >
                    Avoid: {avoid}
                  </span>
                ))}
              </div>
              <button
                onClick={() => setAssignedId(plan.id)}
                className="px-3.5 py-1.5 rounded-full bg-sky-500 hover:bg-sky-600 text-white text-xs font-semibold cursor-pointer"
              >
                {assignedId === plan.id ? 'Assigned ✓' : `Assign (${plan.assignedCount})`}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
