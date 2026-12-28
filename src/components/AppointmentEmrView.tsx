import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Calendar,
  Camera,
  Clock,
  FileCheck2,
  FileText,
  FlaskConical,
  Heart,
  MessageSquare,
  Mic,
  MicOff,
  Pill,
  Plus,
  Send,
  Stethoscope,
  User,
  X,
} from 'lucide-react';
import { DOCTOR_PROFILE } from '../data/gastroData';
import { getPatientClinicalBundle } from '../data/patientClinicalData';
import type { PatientLabOrder } from '../data/patientClinicalData';
import type { ClinicalAlert, Patient } from '../types/gastro';
import { VitalDetailsModal } from './VitalDetailsModal';
import { PrescriptionModal } from './PrescriptionModal';
import { LaboratoryTestModal } from './LaboratoryTestModal';
import { VisitSummaryModal } from './VisitSummaryModal';
import { HigherAlertsModal } from './HigherAlertsModal';

interface AppointmentEmrViewProps {
  patient: Patient;
  onBack: () => void;
  onAddAlert: (patientId: string, alert: ClinicalAlert) => void;
  onUpdateAlerts: (patientId: string, alerts: ClinicalAlert[]) => void;
  onAddConsultationNote: (patientId: string, summary: string) => void;
}

export const AppointmentEmrView: React.FC<AppointmentEmrViewProps> = ({
  patient,
  onBack,
  onAddAlert,
  onUpdateAlerts,
  onAddConsultationNote,
}) => {
  const bundle = useMemo(() => getPatientClinicalBundle(patient), [patient]);

  const [showPreConsult, setShowPreConsult] = useState(false);
  const [showTodayConsultForm, setShowTodayConsultForm] = useState(false);
  const [bristolScale, setBristolScale] = useState('Type 4 (Normal Formed)');
  const [symptoms, setSymptoms] = useState(`Presenting for ${patient.visitReason}`);
  const [assessment, setAssessment] = useState(patient.diagnosis);

  // Today's Consultation Form modal state (PDF Page 7)
  const [vitalBp, setVitalBp] = useState(patient.vitals.bloodPressure);
  const [vitalWeight, setVitalWeight] = useState(String(patient.vitals.weightKg));
  const [vitalHr, setVitalHr] = useState(String(patient.vitals.heartRate));
  const [vitalBmi, setVitalBmi] = useState(String(patient.vitals.bmi));
  const [formDiagnosis, setFormDiagnosis] = useState(patient.diagnosis);
  const [medRows, setMedRows] = useState(
    bundle.medications.slice(0, 2).map((m) => ({
      drug: m.name,
      dose: '1 tab',
      freq: m.freq.split(' ')[0] || 'OD',
      duration: 'Continue',
    }))
  );
  const [moveToReferral, setMoveToReferral] = useState(false);
  const [formAdvice, setFormAdvice] = useState(
    'Follow GI diet protocol, avoid NSAIDs/alcohol, report melena or severe pain immediately.'
  );
  const [formNextVisit, setFormNextVisit] = useState(patient.nextProcedureDate);

  const [labChecks, setLabChecks] = useState([
    { label: 'LFT Panel (ALT/AST/Bilirubin)', checked: true },
    { label: 'Fecal Calprotectin', checked: true },
    { label: 'H. pylori Stool Antigen', checked: false },
  ]);
  const [newLabInput, setNewLabInput] = useState('');
  const [showAddLabInput, setShowAddLabInput] = useState(false);

  const [radChecks, setRadChecks] = useState([
    { label: 'CT Abdomen', checked: true },
    { label: 'Ultrasound Abdomen', checked: false },
    { label: 'Upper GI Endoscopy (EGD)', checked: false },
  ]);
  const [newRadInput, setNewRadInput] = useState('');
  const [showAddRadInput, setShowAddRadInput] = useState(false);

  const [vaccineChecks, setVaccineChecks] = useState([
    { label: 'Hepatitis A', checked: true },
    { label: 'Hepatitis B', checked: true },
    { label: 'Influenza', checked: false },
  ]);
  const [isRecording, setIsRecording] = useState(false);

  const toggleVoiceConsult = () => {
    if (isRecording) {
      setIsRecording(false);
      return;
    }
    const SpeechRec =
      (window as unknown as { SpeechRecognition?: new () => any; webkitSpeechRecognition?: new () => any })
        .SpeechRecognition ||
      (window as unknown as { webkitSpeechRecognition?: new () => any }).webkitSpeechRecognition;

    if (SpeechRec) {
      const rec = new SpeechRec();
      rec.lang = 'en-US';
      rec.interimResults = false;
      setIsRecording(true);
      rec.onresult = (event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => {
        const transcript = event.results[0]?.[0]?.transcript;
        if (transcript) {
          setFormDiagnosis((prev) => (prev ? `${prev}. ${transcript}` : transcript));
        }
        setIsRecording(false);
      };
      rec.onerror = () => setIsRecording(false);
      rec.onend = () => setIsRecording(false);
      rec.start();
    } else {
      setIsRecording(true);
      setTimeout(() => {
        setFormAdvice((prev) =>
          `${prev} Voice note: Tolerating current GI regimen well; continue low-fat diet.`
        );
        setIsRecording(false);
      }, 1500);
    }
  };

  const [showAddAlert, setShowAddAlert] = useState(false);
  const [alertTitle, setAlertTitle] = useState('');
  const [alertDesc, setAlertDesc] = useState('');
  const [alertSeverity, setAlertSeverity] = useState<'critical' | 'warning' | 'info'>('warning');

  const [selectedLab, setSelectedLab] = useState<PatientLabOrder | null>(null);
  const [showPrescriptionModal, setShowPrescriptionModal] = useState(false);
  const [showVitalsModal, setShowVitalsModal] = useState(false);
  const [showVisitSummaryModal, setShowVisitSummaryModal] = useState(false);
  const [showHigherAlertsModal, setShowHigherAlertsModal] = useState(false);
  const [showScanModal, setShowScanModal] = useState(false);

  const [messages, setMessages] = useState<{ id: string; sender: string; text: string; time: string }[]>([
    {
      id: 'm1',
      sender: 'Care Team',
      text: `Fasting GI labs and vitals updated for ${patient.name}.`,
      time: '09:50 AM',
    },
  ]);
  const [msgInput, setMsgInput] = useState('');

  const prefix = patient.gender === 'Male' ? 'Mr.' : 'Mrs.';

  const timelineCards = [
    {
      date: patient.diagnosisDate,
      title: 'Initial Consultation',
      sub: 'Baseline GI workup',
      status: 'Completed',
      border: 'border-teal-300',
      badge: 'bg-teal-50 text-teal-700',
      dot: 'bg-teal-600',
      icon: User,
    },
    {
      date: '02 Feb 2026',
      title: 'Follow-up',
      sub: 'Progress reviewed',
      status: 'Completed',
      border: 'border-rose-300',
      badge: 'bg-rose-50 text-rose-700',
      dot: 'bg-rose-500',
      icon: Heart,
    },
    {
      date: '18 Feb 2026',
      title: 'Lab Test',
      sub: 'LFT & stool tests',
      status: 'Completed',
      border: 'border-purple-300',
      badge: 'bg-purple-50 text-purple-700',
      dot: 'bg-purple-600',
      icon: FlaskConical,
    },
    {
      date: '03 Mar 2026',
      title: 'Report Review',
      sub: 'Reports discussed',
      status: 'Reviewed',
      border: 'border-amber-300',
      badge: 'bg-amber-50 text-amber-700',
      dot: 'bg-amber-500',
      icon: FileCheck2,
    },
    {
      date: '16 Mar 2026',
      title: 'Treatment Plan',
      sub: 'Medication advised',
      status: 'Active',
      border: 'border-sky-300',
      badge: 'bg-sky-50 text-sky-700',
      dot: 'bg-blue-600',
      icon: Pill,
    },
    {
      date: patient.nextProcedureDate,
      title: 'Next Appointment',
      sub: 'Review visit',
      status: 'Upcoming',
      border: 'border-emerald-300',
      badge: 'bg-emerald-50 text-emerald-700',
      dot: 'bg-emerald-500',
      icon: Camera,
    },
  ];

  const handleSavePreConsult = (e: React.FormEvent) => {
    e.preventDefault();
    onAddConsultationNote(
      patient.id,
      `Bristol: ${bristolScale} · Symptoms: ${symptoms} · Assessment: ${assessment}`
    );
    setShowPreConsult(false);
  };

  const handleCreateAlert = (e: React.FormEvent) => {
    e.preventDefault();
    if (!alertTitle.trim()) return;
    onAddAlert(patient.id, {
      id: `al-${Date.now()}`,
      severity: alertSeverity,
      title: alertTitle.trim(),
      description: alertDesc.trim() || 'Monitor closely during Gastroenterology follow-up.',
    });
    setAlertTitle('');
    setAlertDesc('');
    setShowAddAlert(false);
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!msgInput.trim()) return;
    setMessages((prev) => [
      ...prev,
      { id: `m-${Date.now()}`, sender: DOCTOR_PROFILE.shortName, text: msgInput.trim(), time: 'Just now' },
    ]);
    setMsgInput('');
  };

  return (
    <div className="space-y-4">
      {/* Back to Appointments */}
      <button
        onClick={onBack}
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-slate-900 cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" /> Appointments
      </button>

      {/* Patient Top Header Card */}
      <section className="soft-card p-5 flex items-center gap-4">
        <div className="w-14 h-14 rounded-2xl bg-slate-100 text-slate-700 font-serif text-2xl font-bold flex items-center justify-center shrink-0">
          {patient.name.charAt(0)}
        </div>
        <div>
          <h1 className="text-xl font-bold text-slate-900">{patient.name}</h1>
          <p className="text-xs text-slate-500 mt-1 flex flex-wrap items-center gap-x-3 gap-y-1">
            <span>
              <strong className="text-slate-700">{patient.age}</strong> yrs – {patient.dob}
            </span>
            <span>
              MRN <strong className="text-slate-700">{patient.mrn}</strong>
            </span>
            <span>
              Blood group <strong className="text-slate-700">{patient.bloodGroup}</strong>
            </span>
            <span className="font-mono text-slate-700">{patient.phoneMasked}</span>
          </p>
        </div>
      </section>

      {/* 3-Column EMR Body (matching reference layout) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* LEFT COLUMN: VITALS - TODAY, LABORATORY, PRESCRIPTION */}
        <div className="lg:col-span-3 space-y-4">
          {/* VITALS - TODAY */}
          <section
            onClick={() => setShowVitalsModal(true)}
            className="soft-card p-4 cursor-pointer hover:border-sky-300 transition"
            title="Click to view Vital Trends"
          >
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-[11px] font-bold tracking-widest uppercase text-slate-500">
                VITALS – TODAY
              </h2>
              <span className="text-[11px] text-slate-400">16 Mar</span>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div className="p-2.5 rounded-xl bg-slate-50/80 border border-slate-100">
                <p className="text-[10px] text-slate-500">Blood pressure</p>
                <p className="text-base font-extrabold text-slate-900 mt-0.5">{patient.vitals.bloodPressure}</p>
                <p className="text-[10px] text-slate-400">mmHg</p>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-50/80 border border-slate-100">
                <p className="text-[10px] text-slate-500">Pulse</p>
                <p className="text-base font-extrabold text-slate-900 mt-0.5">
                  {patient.vitals.heartRate} <span className="text-[10px] font-normal text-slate-400">bpm</span>
                </p>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-50/80 border border-slate-100">
                <p className="text-[10px] text-slate-500">Weight</p>
                <p className="text-base font-extrabold text-slate-900 mt-0.5">
                  {patient.vitals.weightKg} <span className="text-[10px] font-normal text-slate-400">kg</span>
                </p>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-50/80 border border-slate-100">
                <p className="text-[10px] text-slate-500">Temperature</p>
                <p className="text-base font-extrabold text-slate-900 mt-0.5">98.6 °F</p>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-50/80 border border-slate-100">
                <p className="text-[10px] text-slate-500">BMI</p>
                <p className="text-base font-extrabold text-slate-900 mt-0.5">{patient.vitals.bmi}</p>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-50/80 border border-slate-100">
                <p className="text-[10px] text-slate-500">SpO2</p>
                <p className="text-base font-extrabold text-slate-900 mt-0.5">
                  99 <span className="text-[10px] font-normal text-slate-400">%</span>
                </p>
              </div>
            </div>
          </section>

          {/* LABORATORY */}
          <section className="soft-card p-4 space-y-3">
            <h2 className="text-[11px] font-bold tracking-widest uppercase text-slate-500">
              LABORATORY
            </h2>
            <div className="space-y-2.5">
              {bundle.labOrders.slice(0, 3).map((lab) => (
                <button
                  key={lab.id}
                  onClick={() => setSelectedLab(lab)}
                  className="w-full text-left p-2.5 rounded-xl hover:bg-sky-50/60 border border-transparent hover:border-sky-200 transition cursor-pointer"
                >
                  <p className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                    <FlaskConical className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                    <span>{lab.testName}</span>
                  </p>
                  <p className="text-[11px] text-slate-500 mt-0.5 pl-5">{lab.indication}</p>
                </button>
              ))}
            </div>
          </section>

          {/* PRESCRIPTION (Clicking anywhere opens Prescription Modal) */}
          <section
            onClick={() => setShowPrescriptionModal(true)}
            className="soft-card p-4 space-y-3 cursor-pointer hover:border-sky-300 transition"
            title="Click to view full Prescription"
          >
            <h2 className="text-[11px] font-bold tracking-widest uppercase text-slate-500">
              PRESCRIPTION
            </h2>
            <div className="space-y-2.5">
              {bundle.medications.map((med, i) => (
                <div
                  key={i}
                  className="w-full text-left p-2.5 rounded-xl bg-amber-50/40 border border-amber-200/70 transition"
                >
                  <p className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                    <Pill className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                    <span>{med.name}</span>
                  </p>
                  <p className="text-[11px] text-slate-500 mt-0.5 pl-5">
                    Dosage: {med.freq} · Click for instructions
                  </p>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* CENTER COLUMN: TODAY CONSULTATION FORM, CONSULTATION TIMELINE, NEXT APPOINTMENT + MESSENGER */}
        <div className="lg:col-span-6 space-y-4">
          {/* TODAY CONSULTATION FORM (Clicking anywhere opens Today's consultation form) */}
          <section
            onClick={() => setShowTodayConsultForm(true)}
            className="soft-card p-5 cursor-pointer hover:border-sky-300 transition"
            title="Click to open Today's Consultation Form"
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-[11px] font-bold tracking-widest uppercase text-slate-500">
                TODAY CONSULTATION FORM
              </h2>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="flex items-start gap-2">
                <div className="w-8 h-8 rounded-full bg-sky-50 text-sky-600 flex items-center justify-center shrink-0">
                  <User className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-[10px] text-slate-400">Patient</p>
                  <p className="text-xs font-bold text-slate-800 truncate">
                    {prefix} {patient.name}
                  </p>
                  <p className="text-[10px] text-slate-400 font-mono truncate">UHID: {patient.uhid}</p>
                </div>
              </div>

              <div className="flex items-start gap-2">
                <div className="w-8 h-8 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                  <Stethoscope className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-[10px] text-slate-400">Doctor</p>
                  <p className="text-xs font-bold text-slate-800 truncate">{DOCTOR_PROFILE.name}</p>
                  <p className="text-[10px] text-slate-400 truncate">{DOCTOR_PROFILE.credentials}</p>
                </div>
              </div>

              <div className="flex items-start gap-2">
                <div className="w-8 h-8 rounded-full bg-purple-50 text-purple-600 flex items-center justify-center shrink-0">
                  <Calendar className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-[10px] text-slate-400">Appointments</p>
                  <p className="text-xs font-bold text-slate-800">{patient.appointmentTime}</p>
                  <p className="text-[10px] text-slate-400">{patient.appointmentDate}</p>
                </div>
              </div>

              <div className="flex items-start gap-2">
                <div className="w-8 h-8 rounded-full bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
                  <Clock className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-[10px] text-slate-400">Consultation Type</p>
                  <p className="text-xs font-bold text-slate-800 truncate">{patient.visitReason}</p>
                  <p className="text-[10px] text-slate-400">GI OPD Consultation</p>
                </div>
              </div>
            </div>
          </section>

          {/* CONSULTATION TIMELINE */}
          <section className="soft-card p-5 space-y-4">
            <div>
              <h2 className="text-[11px] font-bold tracking-widest uppercase text-slate-500">
                CONSULTATION TIMELINE
              </h2>
              <p className="text-[11px] text-slate-400 mt-0.5">Your consultation visiting history</p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-2.5">
              {timelineCards.map((c) => {
                const Icon = c.icon;
                return (
                  <div key={c.title} className="flex flex-col items-center">
                    <div className={`w-full p-2.5 rounded-xl border ${c.border} bg-white text-center space-y-1`}>
                      <p className="text-[9px] font-semibold text-sky-700">{c.date}</p>
                      <p className="text-[11px] font-bold text-slate-800 leading-tight">{c.title}</p>
                      <p className="text-[9px] text-slate-400 leading-tight">{c.sub}</p>
                      <span className={`inline-block px-2 py-0.5 rounded-full text-[9px] font-semibold ${c.badge}`}>
                        {c.status}
                      </span>
                    </div>
                    <div className={`w-7 h-7 rounded-full ${c.dot} text-white flex items-center justify-center mt-2.5 shadow-xs`}>
                      <Icon className="w-3.5 h-3.5" />
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Bottom 5 Stat Pills */}
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 pt-2">
              {[
                { num: '06', label: 'Total Visit', bg: 'bg-slate-50 text-slate-700' },
                { num: '04', label: 'Doctor Consultation', bg: 'bg-rose-50/70 text-rose-700' },
                { num: `0${bundle.labOrders.length}`, label: 'Lab Tests', bg: 'bg-purple-50/70 text-purple-700' },
                { num: '01', label: 'Report Reviewed', bg: 'bg-amber-50/70 text-amber-700' },
              ].map((s) => (
                <div key={s.label} className={`p-2 rounded-xl ${s.bg} border border-slate-100 flex items-center gap-2`}>
                  <span className="text-xs font-extrabold">{s.num}</span>
                  <span className="text-[10px] leading-tight font-medium">{s.label}</span>
                </div>
              ))}
              <div className="p-2 rounded-xl bg-emerald-50 border border-emerald-100 text-[9px] font-medium text-emerald-800 flex items-center col-span-2 sm:col-span-1">
                We are with you at every step of health journey
              </div>
            </div>
          </section>

          {/* Bottom 2-Card Row: NEXT APPOINTMENT + MESSENGER */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <section className="soft-card p-5 flex flex-col justify-between">
              <h2 className="text-[11px] font-bold tracking-widest uppercase text-slate-500 mb-3">
                NEXT APPOINTMENT
              </h2>
              <div className="p-5 rounded-2xl bg-slate-50/80 border border-slate-100 text-center space-y-2">
                <p className="text-xl font-extrabold text-slate-800">{patient.nextProcedureDate}</p>
                <p className="text-xs text-slate-500">Follow-up · 10:00 AM · GI Room 2</p>
                <span className="inline-block px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-semibold">
                  • {bundle.upcomingFollowUp.reason}
                </span>
              </div>
            </section>

            <section className="soft-card p-5 flex flex-col justify-between">
              <div className="flex items-center justify-between mb-2">
                <h2 className="text-[11px] font-bold tracking-widest uppercase text-slate-500">
                  MESSENGER
                </h2>
                <MessageSquare className="w-3.5 h-3.5 text-slate-400" />
              </div>

              <div className="flex-1 max-h-32 overflow-y-auto space-y-2 mb-3 pr-1">
                {messages.map((m) => (
                  <div key={m.id} className="p-2 rounded-xl bg-slate-50 border border-slate-100 text-[11px]">
                    <div className="flex justify-between text-[10px] text-slate-400">
                      <span className="font-bold text-slate-700">{m.sender}</span>
                      <span>{m.time}</span>
                    </div>
                    <p className="text-slate-600 mt-0.5">{m.text}</p>
                  </div>
                ))}
              </div>

              <form onSubmit={handleSendMessage} className="flex items-center gap-2">
                <input
                  type="text"
                  value={msgInput}
                  onChange={(e) => setMsgInput(e.target.value)}
                  placeholder="Write note to care team..."
                  className="flex-1 px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs outline-none focus:border-sky-400"
                />
                <button
                  type="submit"
                  className="p-2 rounded-xl bg-sky-500 hover:bg-sky-600 text-white cursor-pointer"
                  aria-label="Send message"
                >
                  <Send className="w-3.5 h-3.5" />
                </button>
              </form>
            </section>
          </div>
        </div>

        {/* RIGHT COLUMN: HIGHER ALERTS, VISIT SUMMARY, RADIOLOGY */}
        <div className="lg:col-span-3 space-y-4">
          {/* HIGHER ALERTS (Clicking anywhere opens Higher Alerts Modal) */}
          <section
            onClick={() => setShowHigherAlertsModal(true)}
            className="soft-card p-4 space-y-3 cursor-pointer hover:border-sky-300 transition"
            title="Click to view Higher Alerts details"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-[11px] font-bold tracking-widest uppercase text-slate-500">
                HIGHER ALERTS
              </h2>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setShowAddAlert(true);
                }}
                className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-sky-500 hover:bg-sky-600 text-white text-[11px] font-semibold cursor-pointer"
              >
                <Plus className="w-3 h-3" /> Add Alert
              </button>
            </div>

            {patient.alerts.length === 0 ? (
              <p className="text-xs text-slate-400 italic">No active GI red-flag alerts.</p>
            ) : (
              <div className="space-y-2.5">
                {patient.alerts.map((al) => (
                  <div
                    key={al.id}
                    className={`p-3 rounded-2xl border text-xs ${
                      al.severity === 'critical'
                        ? 'bg-rose-50 border-rose-200 text-rose-900'
                        : al.severity === 'warning'
                        ? 'bg-amber-50 border-amber-200 text-amber-900'
                        : 'bg-teal-50 border-teal-200 text-teal-900'
                    }`}
                  >
                    <p className="font-bold flex items-center gap-1.5">
                      <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                      {al.title}
                    </p>
                    <p className="text-[11px] opacity-85 mt-1">{al.description}</p>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* VISIT SUMMARY (Clicking anywhere opens Visit Summary Modal) */}
          <section
            onClick={() => setShowVisitSummaryModal(true)}
            className="soft-card p-4 space-y-3 cursor-pointer hover:border-sky-300 transition"
            title="Click to view full Visit Summary"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-[11px] font-bold tracking-widest uppercase text-slate-500">
                VISIT SUMMARY
              </h2>
              <span className="text-[11px] font-semibold text-sky-600">View details ⓘ</span>
            </div>
            <div className="space-y-3 divide-y divide-slate-100">
              {bundle.followUpHistory.slice(0, 3).map((visit) => (
                <div key={visit.id} className="pt-2 first:pt-0">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-bold text-slate-800">{visit.reason}</p>
                    <span className="text-[10px] text-slate-400 shrink-0">{visit.date}</span>
                  </div>
                  <p className="text-[11px] text-slate-600 mt-0.5 leading-relaxed line-clamp-2">
                    {visit.notes}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* RADIOLOGY */}
          <section className="soft-card p-4 space-y-3">
            <h2 className="text-[11px] font-bold tracking-widest uppercase text-slate-500">
              RADIOLOGY
            </h2>
            <div className="text-xs space-y-1">
              <p className="font-bold text-slate-800">Impression</p>
              <p className="text-slate-600 leading-relaxed">{bundle.imagingSummary.impression}</p>
            </div>
            <div className="text-xs space-y-1.5 pt-1">
              <p className="font-bold text-slate-800">Ultra sound / Endoscopy</p>
              {bundle.imagingOrders.length === 0 ? (
                <p className="text-slate-400">No scans</p>
              ) : (
                <button
                  onClick={() => setShowScanModal(true)}
                  className="w-full p-2.5 rounded-xl bg-slate-50 border border-slate-200 hover:border-sky-300 text-left transition cursor-pointer"
                >
                  <p className="font-semibold text-sky-700">{bundle.imagingOrders[0].test}</p>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    {bundle.imagingOrders[0].orderDate} · Click to view scan
                  </p>
                </button>
              )}
            </div>
          </section>
        </div>
      </div>

      {/* TODAY'S CONSULTATION FORM MODAL (Extracted from HMS PDF Page 7) */}
      {showTodayConsultForm && (
        <div className="fixed inset-0 z-50 bg-slate-900/45 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="soft-card w-full max-w-4xl p-6 space-y-5 my-auto">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="text-lg font-bold text-slate-900">Today&apos;s consultation form</h3>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={toggleVoiceConsult}
                  title="Voice Dictate Today's Consultancy"
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold border transition cursor-pointer ${
                    isRecording
                      ? 'bg-rose-50 border-rose-300 text-rose-600 animate-pulse'
                      : 'bg-sky-50 border-sky-200 text-sky-700 hover:bg-sky-100'
                  }`}
                >
                  {isRecording ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
                  <span>{isRecording ? 'Listening...' : "Today's Consultancy"}</span>
                </button>
                <span className="text-xs font-mono text-slate-400">
                  {patient.appointmentDate} · {patient.careDayLabel} · Visit #9
                </span>
                <button
                  onClick={() => setShowTodayConsultForm(false)}
                  className="w-7 h-7 rounded-full border border-slate-300 text-slate-700 hover:bg-slate-100 flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                const orderedLabs = labChecks.filter((l) => l.checked).map((l) => l.label).join(', ');
                const orderedRad = radChecks.filter((r) => r.checked).map((r) => r.label).join(', ');
                const rxSummary = medRows.map((m) => `${m.drug} (${m.dose} ${m.freq})`).join('; ');
                onAddConsultationNote(
                  patient.id,
                  `Assessment: ${formDiagnosis} | Rx: ${rxSummary}${orderedLabs ? ` | Labs: ${orderedLabs}` : ''}${orderedRad ? ` | Imaging: ${orderedRad}` : ''}${moveToReferral ? ' | Referred' : ''} | Next Visit: ${formNextVisit}`
                );
                setShowTodayConsultForm(false);
              }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-5 text-xs"
            >
              {/* Left Main Fields */}
              <div className="lg:col-span-8 space-y-4">
                <div>
                  <label className="block text-[10px] font-bold tracking-wider uppercase text-slate-500 mb-1.5">
                    VITALS RECORDED TODAY
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    <input
                      type="text"
                      value={vitalBp}
                      onChange={(e) => setVitalBp(e.target.value)}
                      className="p-2.5 rounded-xl border border-slate-200 bg-white font-mono text-slate-800 outline-none focus:border-teal-500"
                      title="Blood Pressure"
                    />
                    <input
                      type="text"
                      value={vitalWeight}
                      onChange={(e) => setVitalWeight(e.target.value)}
                      className="p-2.5 rounded-xl border border-slate-200 bg-white font-mono text-slate-800 outline-none focus:border-teal-500"
                      title="Weight (kg)"
                    />
                    <input
                      type="text"
                      value={vitalHr}
                      onChange={(e) => setVitalHr(e.target.value)}
                      className="p-2.5 rounded-xl border border-slate-200 bg-white font-mono text-slate-800 outline-none focus:border-teal-500"
                      title="Heart Rate (bpm)"
                    />
                    <input
                      type="text"
                      value={vitalBmi}
                      onChange={(e) => setVitalBmi(e.target.value)}
                      className="p-2.5 rounded-xl border border-slate-200 bg-white font-mono text-slate-800 outline-none focus:border-teal-500"
                      title="BMI"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-bold tracking-wider uppercase text-slate-500 mb-1.5">
                    ASSESSMENT / DIAGNOSIS
                  </label>
                  <textarea
                    rows={2}
                    value={formDiagnosis}
                    onChange={(e) => setFormDiagnosis(e.target.value)}
                    placeholder="e.g. MASLD Grade II, ALT 74 U/L. Hemodynamically stable, no GI bleed..."
                    className="w-full p-2.5 rounded-xl border border-slate-200 bg-white text-slate-800 outline-none focus:border-teal-500"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold tracking-wider uppercase text-slate-500 mb-1.5">
                    MEDICATIONS PRESCRIBED TODAY
                  </label>
                  <div className="grid grid-cols-12 gap-2 text-[10px] font-bold text-slate-400 mb-1 px-1">
                    <span className="col-span-5">DRUG</span>
                    <span className="col-span-2">DOSE</span>
                    <span className="col-span-2">FREQUENCY</span>
                    <span className="col-span-3">DURATION</span>
                  </div>
                  <div className="space-y-2">
                    {medRows.map((row, idx) => (
                      <div key={idx} className="grid grid-cols-12 gap-2">
                        <input
                          type="text"
                          value={row.drug}
                          onChange={(e) =>
                            setMedRows((prev) =>
                              prev.map((r, i) => (i === idx ? { ...r, drug: e.target.value } : r))
                            )
                          }
                          className="col-span-5 p-2 rounded-xl border border-slate-200 bg-white font-mono outline-none"
                        />
                        <input
                          type="text"
                          value={row.dose}
                          onChange={(e) =>
                            setMedRows((prev) =>
                              prev.map((r, i) => (i === idx ? { ...r, dose: e.target.value } : r))
                            )
                          }
                          className="col-span-2 p-2 rounded-xl border border-slate-200 bg-white font-mono outline-none"
                        />
                        <input
                          type="text"
                          value={row.freq}
                          onChange={(e) =>
                            setMedRows((prev) =>
                              prev.map((r, i) => (i === idx ? { ...r, freq: e.target.value } : r))
                            )
                          }
                          className="col-span-2 p-2 rounded-xl border border-slate-200 bg-white font-mono outline-none"
                        />
                        <input
                          type="text"
                          value={row.duration}
                          onChange={(e) =>
                            setMedRows((prev) =>
                              prev.map((r, i) => (i === idx ? { ...r, duration: e.target.value } : r))
                            )
                          }
                          className="col-span-3 p-2 rounded-xl border border-slate-200 bg-white font-mono outline-none"
                        />
                      </div>
                    ))}
                  </div>
                  <div className="flex flex-wrap items-center gap-4 mt-2.5">
                    <button
                      type="button"
                      onClick={() =>
                        setMedRows((prev) => [
                          ...prev,
                          { drug: 'Pantoprazole 40 mg', dose: '1 tab', freq: 'OD', duration: '14 days' },
                        ])
                      }
                      className="px-3 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-teal-800 font-semibold cursor-pointer"
                    >
                      + Add medication
                    </button>
                    <label className="inline-flex items-center gap-2 text-slate-700 font-medium cursor-pointer">
                      <input
                        type="checkbox"
                        checked={moveToReferral}
                        onChange={(e) => setMoveToReferral(e.target.checked)}
                        className="rounded accent-teal-700"
                      />
                      Move to Referral
                    </label>
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-bold tracking-wider uppercase text-slate-500 mb-1.5">
                    ADVICE / NOTES
                  </label>
                  <textarea
                    rows={2}
                    value={formAdvice}
                    onChange={(e) => setFormAdvice(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-slate-200 bg-white text-slate-800 outline-none focus:border-teal-500"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold tracking-wider uppercase text-slate-500 mb-1.5">
                    NEXT VISIT
                  </label>
                  <input
                    type="text"
                    value={formNextVisit}
                    onChange={(e) => setFormNextVisit(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-slate-200 bg-white text-slate-800 outline-none focus:border-teal-500"
                  />
                </div>
              </div>

              {/* Right Sidebar Orders + Actions */}
              <div className="lg:col-span-4 flex flex-col justify-between gap-4">
                <div className="p-4 rounded-2xl bg-[#f1f7f5] border border-emerald-100 space-y-4">
                  {/* LABORATORY */}
                  <div>
                    <p className="text-[10px] font-bold tracking-wider uppercase text-slate-500 mb-2">
                      LABORATORY
                    </p>
                    <div className="space-y-2">
                      {labChecks.map((item, idx) => (
                        <label key={idx} className="flex items-center gap-2 text-slate-700 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={item.checked}
                            onChange={() =>
                              setLabChecks((prev) =>
                                prev.map((x, i) => (i === idx ? { ...x, checked: !x.checked } : x))
                              )
                            }
                            className="w-4 h-4 rounded accent-teal-700"
                          />
                          <span>{item.label}</span>
                        </label>
                      ))}
                    </div>
                    {showAddLabInput ? (
                      <div className="flex gap-1.5 mt-2">
                        <input
                          type="text"
                          value={newLabInput}
                          onChange={(e) => setNewLabInput(e.target.value)}
                          placeholder="Lab test name..."
                          className="flex-1 px-2.5 py-1 rounded-lg border border-slate-200 bg-white text-[11px] outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            if (newLabInput.trim()) {
                              setLabChecks((prev) => [...prev, { label: newLabInput.trim(), checked: true }]);
                              setNewLabInput('');
                            }
                            setShowAddLabInput(false);
                          }}
                          className="px-2.5 py-1 rounded-lg bg-teal-700 text-white text-[11px] font-semibold cursor-pointer"
                        >
                          Add
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setShowAddLabInput(true)}
                        className="mt-2.5 px-3 py-1 rounded-xl bg-emerald-100/80 hover:bg-emerald-200/70 text-teal-800 text-[11px] font-semibold cursor-pointer"
                      >
                        + Add test
                      </button>
                    )}
                  </div>

                  {/* RADIOLOGY */}
                  <div className="pt-2 border-t border-emerald-200/60">
                    <p className="text-[10px] font-bold tracking-wider uppercase text-slate-500 mb-2">
                      RADIOLOGY
                    </p>
                    <div className="space-y-2">
                      {radChecks.map((item, idx) => (
                        <label key={idx} className="flex items-center gap-2 text-slate-700 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={item.checked}
                            onChange={() =>
                              setRadChecks((prev) =>
                                prev.map((x, i) => (i === idx ? { ...x, checked: !x.checked } : x))
                              )
                            }
                            className="w-4 h-4 rounded accent-teal-700"
                          />
                          <span>{item.label}</span>
                        </label>
                      ))}
                    </div>
                    {showAddRadInput ? (
                      <div className="flex gap-1.5 mt-2">
                        <input
                          type="text"
                          value={newRadInput}
                          onChange={(e) => setNewRadInput(e.target.value)}
                          placeholder="Imaging name..."
                          className="flex-1 px-2.5 py-1 rounded-lg border border-slate-200 bg-white text-[11px] outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            if (newRadInput.trim()) {
                              setRadChecks((prev) => [...prev, { label: newRadInput.trim(), checked: true }]);
                              setNewRadInput('');
                            }
                            setShowAddRadInput(false);
                          }}
                          className="px-2.5 py-1 rounded-lg bg-teal-700 text-white text-[11px] font-semibold cursor-pointer"
                        >
                          Add
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setShowAddRadInput(true)}
                        className="mt-2.5 px-3 py-1 rounded-xl bg-emerald-100/80 hover:bg-emerald-200/70 text-teal-800 text-[11px] font-semibold cursor-pointer"
                      >
                        + Add Radiology
                      </button>
                    )}
                  </div>

                  {/* VACCINE */}
                  <div className="pt-2 border-t border-emerald-200/60">
                    <p className="text-[10px] font-bold tracking-wider uppercase text-slate-500 mb-2">
                      VACCINE
                    </p>
                    <div className="space-y-2">
                      {vaccineChecks.map((item, idx) => (
                        <label key={idx} className="flex items-center gap-2 text-slate-700 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={item.checked}
                            onChange={() =>
                              setVaccineChecks((prev) =>
                                prev.map((x, i) => (i === idx ? { ...x, checked: !x.checked } : x))
                              )
                            }
                            className="w-4 h-4 rounded accent-teal-700"
                          />
                          <span>{item.label}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Bottom Action Buttons */}
                <div className="space-y-2">
                  <div className="flex items-center gap-2.5">
                    <button
                      type="submit"
                      className="flex-1 py-2.5 rounded-xl bg-[#0e7468] hover:bg-[#0b5e54] text-white font-semibold cursor-pointer"
                    >
                      Save to record
                    </button>
                    <button
                      type="button"
                      onClick={() => window.print()}
                      className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold cursor-pointer"
                    >
                      Print Rx
                    </button>
                  </div>
                  <p className="text-[10px] text-slate-400 leading-snug">
                    Saving adds this visit to the patient&apos;s Consultation Timeline and Visit Summary.
                  </p>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* PRE CONSULTATION MODAL (PDF Pages 7 & 10) */}
      {showPreConsult && (
        <div className="fixed inset-0 z-50 bg-slate-900/45 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="soft-card w-full max-w-lg p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">
                Today&apos;s Consultation &amp; GI Questionnaire · {patient.name}
              </h3>
              <button onClick={() => setShowPreConsult(false)} className="text-slate-400 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSavePreConsult} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Bristol Stool Scale</label>
                <select
                  value={bristolScale}
                  onChange={(e) => setBristolScale(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-200 bg-slate-50 outline-none"
                >
                  <option>Type 1–2 (Constipated)</option>
                  <option>Type 3–4 (Normal Formed)</option>
                  <option>Type 5–6 (Loose / Mushy)</option>
                  <option>Type 7 (Watery)</option>
                </select>
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Chief GI Complaint</label>
                <textarea
                  rows={2}
                  value={symptoms}
                  onChange={(e) => setSymptoms(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-200 bg-slate-50 outline-none"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Assessment / Diagnosis</label>
                <input
                  type="text"
                  value={assessment}
                  onChange={(e) => setAssessment(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-200 bg-slate-50 outline-none"
                />
              </div>
              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setShowPreConsult(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-sky-600 text-white font-semibold cursor-pointer"
                >
                  Save to Record
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ADD ALERT MODAL */}
      {showAddAlert && (
        <div className="fixed inset-0 z-[60] bg-slate-900/45 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="soft-card w-full max-w-md p-6 space-y-3 text-xs">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900">Add Clinical GI Alert</h3>
              <button onClick={() => setShowAddAlert(false)} className="text-slate-400 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleCreateAlert} className="space-y-3">
              <select
                value={alertSeverity}
                onChange={(e) => setAlertSeverity(e.target.value as 'critical' | 'warning' | 'info')}
                className="w-full p-2.5 rounded-xl border border-slate-200 bg-slate-50 outline-none"
              >
                <option value="critical">Critical (Red Flag)</option>
                <option value="warning">Warning (Monitor)</option>
                <option value="info">Info (Precaution)</option>
              </select>
              <input
                type="text"
                required
                placeholder="Alert title..."
                value={alertTitle}
                onChange={(e) => setAlertTitle(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-slate-200 bg-slate-50 outline-none"
              />
              <textarea
                rows={2}
                placeholder="Clinical guidance..."
                value={alertDesc}
                onChange={(e) => setAlertDesc(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-slate-200 bg-slate-50 outline-none"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddAlert(false)}
                  className="px-3.5 py-1.5 rounded-xl border border-slate-200 text-slate-600 font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-3.5 py-1.5 rounded-xl bg-sky-600 text-white font-semibold cursor-pointer"
                >
                  Add Alert
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* LAB DETAIL MODAL (Matches Laboratory Test video) */}
      {selectedLab && (
        <LaboratoryTestModal
          patient={patient}
          initialLab={selectedLab}
          onClose={() => setSelectedLab(null)}
        />
      )}

      {/* PRESCRIPTION MODAL (Matches Prescription video) */}
      {showPrescriptionModal && (
        <PrescriptionModal
          patient={patient}
          medications={bundle.medications}
          onClose={() => setShowPrescriptionModal(false)}
        />
      )}

      {/* VITALS DETAIL MODAL (Matches Vital Details video) */}
      {showVitalsModal && (
        <VitalDetailsModal patient={patient} onClose={() => setShowVitalsModal(false)} />
      )}

      {/* VISIT SUMMARY MODAL (Matches Visit Summary video) */}
      {showVisitSummaryModal && (
        <VisitSummaryModal
          patient={patient}
          visits={bundle.followUpHistory}
          onClose={() => setShowVisitSummaryModal(false)}
        />
      )}

      {/* HIGHER ALERTS MODAL */}
      {showHigherAlertsModal && (
        <HigherAlertsModal
          patient={patient}
          onClose={() => setShowHigherAlertsModal(false)}
          onOpenAddAlert={() => setShowAddAlert(true)}
          onUpdateAlerts={onUpdateAlerts}
        />
      )}

      {/* SCAN MODAL */}
      {showScanModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/45 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="soft-card w-full max-w-md p-6 space-y-3 text-xs">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                <FileText className="w-4 h-4 text-sky-600" /> {bundle.imagingOrders[0]?.test}
              </h3>
              <button onClick={() => setShowScanModal(false)} className="text-slate-400 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-slate-600">{bundle.imagingOrders[0]?.findings}</p>
            <div className="p-3 rounded-xl bg-sky-50 text-sky-900">
              <strong>Impression:</strong> {bundle.imagingOrders[0]?.impression}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
