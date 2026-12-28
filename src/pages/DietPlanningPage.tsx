import React, { useEffect, useMemo, useState } from 'react';
import {
  Apple,
  Calendar,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Coffee,
  Droplets,
  Eye,
  FileText,
  Filter,
  History,
  Plus,
  Ruler,
  Save,
  Scale,
  Search,
  Soup,
  UserPlus,
  Users,
  Utensils,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import type { Patient } from '../types/gastro';
import { PatientAvatar } from '../components/PatientAvatar';

interface DietPlanningPageProps {
  patients: Patient[];
  selectedPatientId: string;
  onSelectPatient: (id: string) => void;
}

interface MealRow {
  slot: string;
  time: string;
  plan: string;
  status: 'Draft' | 'Active';
  icon: 'breakfast' | 'fruit' | 'lunch' | 'snack' | 'dinner';
}

interface DietHistoryRow {
  id: string;
  date: string;
  planName: string;
  dietitian: string;
  status: 'Completed' | 'Discontinued';
  notes: string;
}

interface PatientDietBundle {
  dietType: string;
  reviewStatus: 'Pending' | 'Approved' | 'Referred';
  nutritionGoal: string;
  planStatus: 'Draft' | 'Active';
  meals: MealRow[];
  preferences: string;
  restrictions: string;
  recommendations: string[];
  clinicalNote: string;
  history: DietHistoryRow[];
}

const MEAL_CART_OPTIONS = [
  { name: 'Oats porridge, banana & skimmed milk', kcal: '280 Kcal', tags: ['Low Fat', 'GI Gentle'] },
  { name: 'Steamed idli / moong dal khichdi', kcal: '340 Kcal', tags: ['Low FODMAP', 'Easy Digest'] },
  { name: 'Grilled fish / tofu with steamed rice', kcal: '420 Kcal', tags: ['Hepatic', 'High Protein'] },
  { name: 'Vegetable soup, soft chapati & sautéed greens', kcal: '360 Kcal', tags: ['Low Sodium', 'Anti-Reflux'] },
  { name: 'Roasted makhana & buttermilk', kcal: '180 Kcal', tags: ['Probiotic', 'Light Snack'] },
];

function getPatientDietBundle(patient: Patient): PatientDietBundle {
  if (patient.id === 'p-1') {
    return {
      dietType: 'Hepatic / MASLD Mediterranean – Low Fructose',
      reviewStatus: 'Approved',
      nutritionGoal: '5–7% Weight Reduction',
      planStatus: 'Active',
      meals: [
        { slot: 'Breakfast', time: '07:30 AM', plan: 'Unsweetened coffee, multigrain toast, poached egg', status: 'Active', icon: 'breakfast' },
        { slot: 'Mid-Morning', time: '10:30 AM', plan: 'Apple / guava with handful of walnuts', status: 'Active', icon: 'fruit' },
        { slot: 'Lunch', time: '01:00 PM', plan: 'Grilled mackerel / lentils, brown rice & olive oil salad', status: 'Active', icon: 'lunch' },
        { slot: 'Evening Snack', time: '04:30 PM', plan: 'Roasted chickpeas & green tea', status: 'Active', icon: 'snack' },
        { slot: 'Dinner', time: '07:30 PM', plan: 'Herb-roasted vegetables, dal & 2 phulkas', status: 'Active', icon: 'dinner' },
      ],
      preferences: 'Prefers South Indian / Mediterranean meals, includes fish and nuts.',
      restrictions: 'Zero alcohol, avoid sugary beverages, HFCS, and fried snacks.',
      recommendations: [
        'Follow a Mediterranean hepatoprotective diet rich in omega-3 and olive oil.',
        'Eliminate added fructose, fruit juices, and refined pastries.',
        'Aim for 1,800 kcal/day with 30 minutes of brisk walking.',
        'Avoid hepatotoxic OTC supplements and alcohol completely.',
      ],
      clinicalNote: 'MASLD Grade II with ALT 74 U/L. Target 5% weight loss over 16 weeks; review with repeat FibroScan.',
      history: [
        { id: 'dh-1', date: '02 Feb 2026', planName: 'MASLD Mediterranean Plan', dietitian: 'Dr. Anitha Rajan', status: 'Completed', notes: 'Initiated 1,800 kcal low-fructose plan.' },
        { id: 'dh-2', date: '04 Jan 2026', planName: 'Baseline Hepatic Diet', dietitian: 'Dr. Meera Krishnan', status: 'Completed', notes: 'Eliminated sugary drinks and refined carbs.' },
      ],
    };
  }

  if (patient.id === 'p-2') {
    return {
      dietType: 'IBD Flare Low-Residue – High Protein',
      reviewStatus: 'Pending',
      nutritionGoal: 'Mucosal Rest & Iron Repletion',
      planStatus: 'Draft',
      meals: [
        { slot: 'Breakfast', time: '07:30 AM', plan: 'Lactose-free banana smoothie with whey isolate', status: 'Draft', icon: 'breakfast' },
        { slot: 'Mid-Morning', time: '10:30 AM', plan: 'Stewed peeled apple / tender coconut water', status: 'Draft', icon: 'fruit' },
        { slot: 'Lunch', time: '01:00 PM', plan: 'Soft white rice, poached chicken/fish & peeled squash', status: 'Draft', icon: 'lunch' },
        { slot: 'Evening Snack', time: '04:30 PM', plan: 'Plain arrowroot biscuits & chamomile tea', status: 'Draft', icon: 'snack' },
        { slot: 'Dinner', time: '07:30 PM', plan: 'Clear broth, soft scrambled eggs & white toast', status: 'Draft', icon: 'dinner' },
      ],
      preferences: 'Soft, well-cooked, low-fiber meals; lactose-free.',
      restrictions: 'Avoid raw salads, skins, seeds, nuts, popcorn, spicy foods & NSAIDs.',
      recommendations: [
        'Follow a low-residue diet during active Crohn’s flare to reduce bowel irritation.',
        'Take small, frequent nutrient-dense meals (5–6 times/day).',
        'Ensure adequate protein & oral hydration to support mucosal healing.',
        'Strictly avoid raw cruciferous vegetables, bran, and caffeine.',
      ],
      clinicalNote: 'Calprotectin 640 µg/g. Maintain low-residue protocol for 4 weeks until flare subsides.',
      history: [
        { id: 'dh-21', date: '03 Mar 2026', planName: 'Crohn’s Low-Residue Bridge', dietitian: 'Dr. Anitha Rajan', status: 'Completed', notes: 'Switched from high-fiber to low-residue during RLQ cramping.' },
        { id: 'dh-22', date: '05 Jan 2026', planName: 'IBD Remission Maintenance', dietitian: 'Dr. Meera Krishnan', status: 'Discontinued', notes: 'Paused due to acute flare.' },
      ],
    };
  }

  return {
    dietType: 'Liver Support – Low Fat, Moderate Protein',
    reviewStatus: 'Pending',
    nutritionGoal: 'Awaiting Assessment',
    planStatus: 'Draft',
    meals: [
      { slot: 'Breakfast', time: '07:30 AM', plan: 'Oats porridge, banana, skimmed milk', status: 'Draft', icon: 'breakfast' },
      { slot: 'Mid-Morning', time: '10:30 AM', plan: 'Fresh fruit (papaya) / tender coconut water', status: 'Draft', icon: 'fruit' },
      { slot: 'Lunch', time: '01:00 PM', plan: 'Steamed rice, dal, boiled vegetables, grilled fish (low oil)', status: 'Draft', icon: 'lunch' },
      { slot: 'Evening Snack', time: '04:30 PM', plan: 'Roasted makhana, whole grain crackers, buttermilk', status: 'Draft', icon: 'snack' },
      { slot: 'Dinner', time: '07:30 PM', plan: 'Vegetable soup, soft chapati, sautéed vegetables', status: 'Draft', icon: 'dinner' },
    ],
    preferences: 'Prefers South Indian meals, includes fruits, curd and soft foods.',
    restrictions: 'Low salt, low fat, avoid fried and spicy foods, limit red meat.',
    recommendations: [
      'Follow a hepatic-friendly diet with low fat and moderate protein.',
      'Take small, frequent meals (5–6 times/day) for better digestion.',
      'Include high-fiber fruits and non-cruciferous vegetables.',
      'Avoid alcohol, processed foods, and high-sodium items.',
    ],
    clinicalNote: 'Continue current diet plan. Monitor for weight, appetite and GI symptoms. Review by dietitian and modify plan based on next LFT results.',
    history: [
      { id: 'dh-31', date: '02 Feb 2026', planName: 'CLD – Maintenance Plan', dietitian: 'Dr. Anitha Rajan', status: 'Completed', notes: 'Tolerating low-sodium hepatic diet well.' },
      { id: 'dh-32', date: '10 Jan 2026', planName: 'Post-Procedure Diet Plan', dietitian: 'Dr. Meera Krishnan', status: 'Completed', notes: 'Soft bland diet post Upper GI Endoscopy.' },
      { id: 'dh-33', date: '15 Dec 2025', planName: 'Liver Support Plan', dietitian: 'Dr. Anitha Rajan', status: 'Completed', notes: 'Restricted saturated fats and red meat.' },
      { id: 'dh-34', date: '20 Nov 2025', planName: 'Low Fat Diet Plan', dietitian: 'Dr. Meera Krishnan', status: 'Completed', notes: 'Added buttermilk & papaya for digestion.' },
      { id: 'dh-35', date: '05 Oct 2025', planName: 'GERD Friendly Diet', dietitian: 'Dr. Anitha Rajan', status: 'Discontinued', notes: 'Transitioned to CLD liver support plan.' },
    ],
  };
}

export const DietPlanningPage: React.FC<DietPlanningPageProps> = ({
  patients,
  selectedPatientId,
  onSelectPatient,
}) => {
  const patient = patients.find((p) => p.id === selectedPatientId) || patients[2] || patients[0];
  const bundle = useMemo(() => getPatientDietBundle(patient), [patient]);

  const [search, setSearch] = useState('');
  const [listFilter, setListFilter] = useState<'All' | 'Active' | 'In Patient' | 'Follow-up'>('All');
  const [currentPage, setCurrentPage] = useState(1);

  const [dietType, setDietType] = useState(bundle.dietType);
  const [startDate, setStartDate] = useState('16 Mar 2026');
  const [reviewDate, setReviewDate] = useState('30 Mar 2026');
  const [preferences, setPreferences] = useState(bundle.preferences);
  const [restrictions, setRestrictions] = useState(bundle.restrictions);
  const [dietitian, setDietitian] = useState('Dr. Anitha Rajan (Clinical Dietitian)');
  const [reviewStatus, setReviewStatus] = useState<'Pending' | 'Approved' | 'Referred'>(bundle.reviewStatus);
  const [planStatus, setPlanStatus] = useState<'Draft' | 'Active'>(bundle.planStatus);
  const [meals, setMeals] = useState<MealRow[]>(bundle.meals);
  const [history, setHistory] = useState<DietHistoryRow[]>(bundle.history);
  const [clinicalNote, setClinicalNote] = useState(bundle.clinicalNote);

  const [bannerMsg, setBannerMsg] = useState<string | null>(null);
  const [showFullPlanModal, setShowFullPlanModal] = useState(false);
  const [viewHistoryItem, setViewHistoryItem] = useState<DietHistoryRow | null>(null);
  const [showAllHistoryModal, setShowAllHistoryModal] = useState(false);
  const [showEmrModal, setShowEmrModal] = useState(false);
  const [showVisitsModal, setShowVisitsModal] = useState(false);

  useEffect(() => {
    setDietType(bundle.dietType);
    setPreferences(bundle.preferences);
    setRestrictions(bundle.restrictions);
    setReviewStatus(bundle.reviewStatus);
    setPlanStatus(bundle.planStatus);
    setMeals(bundle.meals);
    setHistory(bundle.history);
    setClinicalNote(bundle.clinicalNote);
  }, [bundle]);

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

  const handleSaveDietPlan = (e: React.FormEvent) => {
    e.preventDefault();
    setPlanStatus('Active');
    setMeals((prev) => prev.map((m) => ({ ...m, status: 'Active' })));
    setHistory((prev) => [
      {
        id: `dh-${Date.now()}`,
        date: startDate,
        planName: dietType.split('–')[0].trim(),
        dietitian: dietitian.split('(')[0].trim(),
        status: 'Completed',
        notes: `${preferences} | Restrictions: ${restrictions}`,
      },
      ...prev,
    ]);
    setBannerMsg(`Saved "${dietType}" and assigned to ${dietitian.split('(')[0].trim()}.`);
    setTimeout(() => setBannerMsg(null), 4000);
  };

  const handleReferDietitian = () => {
    setReviewStatus('Referred');
    setBannerMsg(`Referral sent to ${dietitian} for ${patient.name}.`);
    setTimeout(() => setBannerMsg(null), 4000);
  };

  const renderMealIcon = (icon: MealRow['icon']) => {
    switch (icon) {
      case 'breakfast':
        return <Coffee className="w-4 h-4 text-amber-500" />;
      case 'fruit':
        return <Apple className="w-4 h-4 text-rose-500" />;
      case 'lunch':
        return <Utensils className="w-4 h-4 text-sky-600" />;
      case 'snack':
        return <Soup className="w-4 h-4 text-indigo-500" />;
      case 'dinner':
        return <UtensilsCrossed className="w-4 h-4 text-emerald-600" />;
    }
  };

  const prefix = patient.gender === 'Male' ? 'Mr.' : 'Mrs.';
  const allergyText =
    patient.badges.find((b) => b.label.toLowerCase().includes('allergy'))?.label ||
    'No Known Allergies';

  return (
    <div className="space-y-4">
      {/* Page Title */}
      <div>
        <h1 className="text-xl font-bold text-slate-900">Diet Planning</h1>
        <p className="text-xs text-slate-500 mt-0.5">
          Create, manage and review personalized diet plans, meal schedules and nutrition recommendations for gastroenterology patients.
        </p>
      </div>

      {/* 2-Column Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left Sidebar: Patient List */}
        <aside className="lg:col-span-3 soft-card p-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <UtensilsCrossed className="w-4 h-4 text-sky-600" />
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

        {/* Right Main Diet Planning Workspace */}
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

          {bannerMsg && (
            <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{bannerMsg}</span>
            </div>
          )}

          {/* Row 1: Current Diet Plan + Daily Meal Schedule */}
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
            <section className="xl:col-span-5 soft-card p-5 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Utensils className="w-4 h-4 text-sky-600" />
                  <h3 className="text-sm font-bold text-slate-800">Current Diet Plan</h3>
                </div>
                <span
                  className={`px-2.5 py-0.5 rounded-md text-[11px] font-bold ${
                    planStatus === 'Active' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-800'
                  }`}
                >
                  {planStatus}
                </span>
              </div>

              <div className="space-y-2.5 text-xs pt-1">
                <div className="grid grid-cols-12 gap-2">
                  <span className="col-span-5 text-slate-500">Diagnosis</span>
                  <span className="col-span-7 font-bold text-slate-900">{patient.diagnosis}</span>
                </div>
                <div className="grid grid-cols-12 gap-2">
                  <span className="col-span-5 text-slate-500">Diet Type</span>
                  <span className="col-span-7 font-medium text-slate-800">{dietType}</span>
                </div>
                <div className="grid grid-cols-12 gap-2 items-center">
                  <span className="col-span-5 text-slate-500">Dietitian Review</span>
                  <span className="col-span-7">
                    <span
                      className={`px-2.5 py-0.5 rounded-md text-[11px] font-semibold ${
                        reviewStatus === 'Approved'
                          ? 'bg-emerald-100 text-emerald-700'
                          : reviewStatus === 'Referred'
                          ? 'bg-sky-100 text-sky-700'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {reviewStatus}
                    </span>
                  </span>
                </div>
                <div className="grid grid-cols-12 gap-2 items-center">
                  <span className="col-span-5 text-slate-500">Nutrition Goals</span>
                  <span className="col-span-7">
                    <span className="px-2.5 py-0.5 rounded-md bg-purple-100 text-purple-800 text-[11px] font-semibold">
                      {bundle.nutritionGoal}
                    </span>
                  </span>
                </div>
              </div>
            </section>

            <section className="xl:col-span-7 soft-card p-5">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <UtensilsCrossed className="w-4 h-4 text-sky-600" />
                  <h3 className="text-sm font-bold text-slate-800">
                    Daily Meal Schedule <span className="text-xs font-normal text-slate-400">({planStatus} Plan)</span>
                  </h3>
                </div>
                <button
                  onClick={() => setShowFullPlanModal(true)}
                  className="text-xs font-semibold text-sky-600 hover:underline cursor-pointer"
                >
                  View Full Plan →
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-400 text-[10px] uppercase">
                      <th className="py-2 px-2">Meal Time</th>
                      <th className="py-2 px-2">Meal Plan</th>
                      <th className="py-2 px-2 text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {meals.map((m) => (
                      <tr key={m.slot} className="hover:bg-slate-50/70">
                        <td className="py-2 px-2 font-semibold text-slate-800 whitespace-nowrap">
                          <span className="inline-flex items-center gap-2">
                            {renderMealIcon(m.icon)}
                            {m.slot} ({m.time})
                          </span>
                        </td>
                        <td className="py-2 px-2 text-slate-600">{m.plan}</td>
                        <td className="py-2 px-2 text-right">
                          <span
                            className={`px-2.5 py-0.5 rounded-md text-[10px] font-semibold ${
                              m.status === 'Active'
                                ? 'bg-emerald-100 text-emerald-700'
                                : 'bg-amber-100 text-amber-800'
                            }`}
                          >
                            {m.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </div>

          {/* Row 2: Create / Update Diet Plan + Diet Plan History */}
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
            <section className="xl:col-span-5 soft-card p-5">
              <div className="flex items-center gap-2 mb-3">
                <FileText className="w-4 h-4 text-sky-600" />
                <h3 className="text-sm font-bold text-slate-800">Create / Update Diet Plan</h3>
              </div>

              <form onSubmit={handleSaveDietPlan} className="space-y-3 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <div>
                    <label className="block font-semibold text-slate-600 mb-1">Diet Type *</label>
                    <select
                      value={dietType}
                      onChange={(e) => setDietType(e.target.value)}
                      className="w-full p-2 rounded-xl border border-slate-200 bg-slate-50 outline-none"
                    >
                      <option>Liver Support – Low Fat, Moderate Protein</option>
                      <option>Hepatic / MASLD Mediterranean – Low Fructose</option>
                      <option>IBD Flare Low-Residue – High Protein</option>
                      <option>Low-FODMAP (IBS-D / Bloating)</option>
                      <option>GERD &amp; Anti-Reflux Protocol</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-600 mb-1">Start Date *</label>
                    <div className="relative">
                      <Calendar className="w-3 h-3 text-slate-400 absolute left-2 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={startDate}
                        onChange={(e) => setStartDate(e.target.value)}
                        className="w-full pl-6 pr-2 py-2 rounded-xl border border-slate-200 bg-slate-50 outline-none"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-600 mb-1">Review Date *</label>
                    <div className="relative">
                      <Calendar className="w-3 h-3 text-slate-400 absolute left-2 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={reviewDate}
                        onChange={(e) => setReviewDate(e.target.value)}
                        className="w-full pl-6 pr-2 py-2 rounded-xl border border-slate-200 bg-slate-50 outline-none"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-slate-600 mb-1">Food Preferences</label>
                  <input
                    type="text"
                    value={preferences}
                    onChange={(e) => setPreferences(e.target.value)}
                    className="w-full p-2 rounded-xl border border-slate-200 bg-slate-50 outline-none"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-600 mb-1">Dietary Restrictions</label>
                  <input
                    type="text"
                    value={restrictions}
                    onChange={(e) => setRestrictions(e.target.value)}
                    className="w-full p-2 rounded-xl border border-slate-200 bg-slate-50 outline-none"
                  />
                </div>

                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 pt-1">
                  <div className="flex-1">
                    <label className="block font-semibold text-slate-600 mb-1">Assign Dietitian *</label>
                    <select
                      value={dietitian}
                      onChange={(e) => setDietitian(e.target.value)}
                      className="w-full p-2 rounded-xl border border-slate-200 bg-slate-50 outline-none"
                    >
                      <option>Dr. Anitha Rajan (Clinical Dietitian)</option>
                      <option>Dr. Meera Krishnan (GI Nutritionist)</option>
                      <option>Dr. Kavya Nair (Hepatology Dietitian)</option>
                    </select>
                  </div>
                  <button
                    type="submit"
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-semibold cursor-pointer shrink-0"
                  >
                    <Save className="w-3.5 h-3.5" /> Save Draft
                  </button>
                </div>
              </form>
            </section>

            <section className="xl:col-span-7 soft-card p-5">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <History className="w-4 h-4 text-sky-600" />
                  <h3 className="text-sm font-bold text-slate-800">
                    Diet Plan History <span className="text-xs font-normal text-slate-400">(Last 5 Plans)</span>
                  </h3>
                </div>
                <button
                  onClick={() => setShowAllHistoryModal(true)}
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
                      <th className="py-2 px-2">Plan Date</th>
                      <th className="py-2 px-2">Plan Name</th>
                      <th className="py-2 px-2">Dietitian</th>
                      <th className="py-2 px-2">Status</th>
                      <th className="py-2 px-2 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {history.slice(0, 5).map((h, i) => (
                      <tr key={h.id} className="hover:bg-slate-50/70">
                        <td className="py-2 px-2 text-slate-500 font-semibold">{i + 1}</td>
                        <td className="py-2 px-2 text-slate-600">{h.date}</td>
                        <td className="py-2 px-2 font-bold text-slate-800">{h.planName}</td>
                        <td className="py-2 px-2 text-slate-600">{h.dietitian}</td>
                        <td className="py-2 px-2">
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold ${
                              h.status === 'Completed'
                                ? 'bg-emerald-100 text-emerald-700'
                                : 'bg-rose-100 text-rose-700'
                            }`}
                          >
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

          {/* Bottom Full-Width: Dietary Recommendations & Clinical Notes */}
          <section className="soft-card p-5">
            <div className="flex items-center gap-2 mb-3">
              <FileText className="w-4 h-4 text-sky-600" />
              <h3 className="text-sm font-bold text-slate-800">
                Dietary Recommendations &amp; Clinical Notes
              </h3>
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-center text-xs">
              <ul className="xl:col-span-6 space-y-1.5 text-slate-700">
                {bundle.recommendations.map((rec) => (
                  <li key={rec} className="flex items-start gap-2">
                    <span className="text-sky-600 font-bold">•</span>
                    <span>{rec}</span>
                  </li>
                ))}
              </ul>

              <div className="xl:col-span-4 p-3.5 rounded-xl bg-slate-50 border border-slate-200/80">
                <p className="font-bold text-slate-800 mb-1">Clinical Notes</p>
                <p className="text-slate-600 leading-relaxed">{clinicalNote}</p>
              </div>

              <div className="xl:col-span-2 flex xl:justify-end">
                <button
                  onClick={handleReferDietitian}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white border border-slate-200 hover:bg-sky-50 hover:border-sky-300 text-slate-700 hover:text-sky-700 font-semibold cursor-pointer"
                >
                  <UserPlus className="w-3.5 h-3.5" /> Refer to Dietitian
                </button>
              </div>
            </div>
          </section>
        </div>
      </div>

      {/* View Full Plan & GI Meal Cart Modal (Extracted from HMS PDF Page 29) */}
      {showFullPlanModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/45 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="soft-card w-full max-w-2xl p-6 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Full GI Diet Plan &amp; Meal Cart · {prefix} {patient.name}
                </h3>
                <p className="text-xs text-slate-500">{dietType}</p>
              </div>
              <button onClick={() => setShowFullPlanModal(false)} className="text-slate-400 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-2 max-h-64 overflow-y-auto text-xs">
              {MEAL_CART_OPTIONS.map((opt) => (
                <div
                  key={opt.name}
                  className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-3"
                >
                  <div>
                    <p className="font-bold text-slate-800">{opt.name}</p>
                    <div className="flex items-center gap-1.5 mt-1">
                      <span className="text-[11px] font-semibold text-amber-700">{opt.kcal}</span>
                      {opt.tags.map((t) => (
                        <span key={t} className="px-2 py-0.5 rounded-md bg-white border border-slate-200 text-[10px]">
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      setMeals((prev) =>
                        prev.map((m, idx) => (idx === 2 ? { ...m, plan: opt.name, status: 'Active' } : m))
                      );
                      setShowFullPlanModal(false);
                    }}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold cursor-pointer shrink-0"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add Diet
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* History Detail & All History Modals */}
      {viewHistoryItem && (
        <div className="fixed inset-0 z-50 bg-slate-900/45 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="soft-card w-full max-w-md p-6 space-y-3 text-xs">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <h3 className="text-sm font-bold text-slate-900">{viewHistoryItem.planName}</h3>
              <button onClick={() => setViewHistoryItem(null)} className="text-slate-400 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-slate-500">
              <strong>Date:</strong> {viewHistoryItem.date} · <strong>Dietitian:</strong> {viewHistoryItem.dietitian}
            </p>
            <p className="p-3 rounded-xl bg-slate-50 border border-slate-100 text-slate-700">
              {viewHistoryItem.notes}
            </p>
          </div>
        </div>
      )}

      {showAllHistoryModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/45 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="soft-card w-full max-w-lg p-6 space-y-3 text-xs">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <h3 className="text-sm font-bold text-slate-900">
                Complete Diet Plan History · {prefix} {patient.name}
              </h3>
              <button onClick={() => setShowAllHistoryModal(false)} className="text-slate-400 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-2 max-h-72 overflow-y-auto">
              {history.map((h) => (
                <div key={h.id} className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                  <p className="font-bold text-slate-800">{h.date} · {h.planName}</p>
                  <p className="text-slate-600 mt-0.5">{h.notes}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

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
            <p><strong>Current Diet:</strong> {dietType} ({planStatus})</p>
            <p><strong>Restrictions:</strong> {restrictions}</p>
          </div>
        </div>
      )}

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
