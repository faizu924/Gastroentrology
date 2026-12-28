export type NavTab =
  | 'dashboard'
  | 'appointments'
  | 'lab-tests'
  | 'imaging'
  | 'follow-ups'
  | 'diet-planning';

export type PriorityLevel = 'High' | 'Medium' | 'Low';
export type AppointmentStatus = 'Ongoing' | 'Scheduled' | 'Completed' | 'Not came';

export interface PatientVital {
  bloodPressure: string;
  heartRate: number;
  weightKg: number;
  bmi: number;
  painScore: string;
  stoolFreq: string;
}

export interface TimelineMilestone {
  week: string;
  title: string;
  subtitle: string;
  status: 'completed' | 'current' | 'upcoming';
}

export interface ClinicalAlert {
  id: string;
  severity: 'critical' | 'warning' | 'info';
  title: string;
  description: string;
  acknowledged?: boolean;
}

export interface ConsultationVisit {
  id: string;
  date: string;
  type: string;
  summary: string;
  color: string;
}

export interface Patient {
  id: string;
  name: string;
  age: number;
  gender: 'Male' | 'Female';
  dob: string;
  mrn: string;
  uhid: string;
  bloodGroup: string;
  phoneMasked: string;
  visitReason: string;
  appointmentTime: string;
  appointmentDate: string;
  priority?: PriorityLevel;
  status: AppointmentStatus;
  checkedIn?: boolean;
  avatarBg: string;
  avatarText: string;
  diagnosis: string;
  // GI Summary Counters
  endoscopiesCount: number;
  biopsiesCount: number;
  flaresCount: number;
  activeMedsCount: number;
  // Clinical tags
  badges: { label: string; tone: 'plum' | 'amber' | 'rose' | 'teal' }[];
  // Care timeline
  diagnosisDate: string;
  nextProcedureDate: string;
  careDayLabel: string;
  milestones: TimelineMilestone[];
  vitals: PatientVital;
  alerts: ClinicalAlert[];
  consultationHistory: ConsultationVisit[];
}

export interface CalendarEventDay {
  day: number;
  type: 'consultation' | 'endoscopy' | 'administration' | 'advance';
}

export interface OnlineAppointmentItem {
  id: string;
  title: string;
  subtitle?: string;
  timeRange: string;
  duration?: string;
  kind: 'completed' | 'break' | 'meeting' | 'tele';
  participants?: string[];
}

export interface LabTestRecord {
  id: string;
  patientId: string;
  patientName: string;
  panelName: string;
  category: 'Hepatic (LFT)' | 'Pancreatic' | 'Inflammatory / IBD' | 'H. pylori & Celiac' | 'Hematology';
  resultValue: string;
  referenceRange: string;
  status: 'Normal' | 'Elevated' | 'Critical' | 'Pending';
  orderedDate: string;
}

export interface ImagingStudy {
  id: string;
  patientId: string;
  patientName: string;
  modality: 'Upper GI Endoscopy (EGD)' | 'Colonoscopy' | 'Abdominal Ultrasound' | 'CT Abdomen/Pelvis' | 'MRCP' | 'FibroScan';
  date: string;
  indication: string;
  findings: string;
  status: 'Reported' | 'Scheduled' | 'In Review';
  severity: 'Normal' | 'Mild' | 'Moderate' | 'Urgent';
}

export interface FollowUpItem {
  id: string;
  patientId: string;
  patientName: string;
  reason: string;
  dueDate: string;
  channel: 'In-Person OPD' | 'Tele-GI' | 'Daycare Infusion';
  status: 'Due Today' | 'Upcoming' | 'Completed';
}

export interface DietPlan {
  id: string;
  name: string;
  targetCondition: string;
  calories: string;
  summary: string;
  meals: { label: string; items: string }[];
  avoidList: string[];
  assignedCount: number;
  accent: string;
}
