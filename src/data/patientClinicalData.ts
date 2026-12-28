import type { Patient } from '../types/gastro';

export interface PatientLabOrder {
  id: string;
  testName: string;
  indication: string;
  requestDate: string;
  specimen: string;
  status: 'Completed' | 'In Process' | 'Pending Collection';
  priority: 'High' | 'Normal';
  category: 'LFT' | 'Stool' | 'GI Panel' | 'Hematology';
  parameters?: { name: string; result: string; unit: string; ref: string; flag: 'Normal' | 'High' }[];
}

export interface PatientImagingOrder {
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

export interface PatientFollowUpHistory {
  id: string;
  date: string;
  reason: string;
  type: string;
  status: 'Completed';
  notes: string;
}

export interface PatientPendingReview {
  id: string;
  title: string;
  dueDate: string;
  status: 'Pending Review' | 'Missed' | 'Reviewed';
}

export interface PatientMedItem {
  name: string;
  freq: string;
  bg: string;
}

export interface PatientClinicalBundle {
  otherConditions: string;
  procedureHistory: string;
  medications: PatientMedItem[];
  labOrders: PatientLabOrder[];
  lftSummary: { name: string; val: string; unit: string; status: string; isHigh: boolean }[];
  imagingOrders: PatientImagingOrder[];
  imagingSummary: {
    lastImaging: string;
    keyFinding: string;
    impression: string;
    recommendation: string;
  };
  upcomingFollowUp: { date: string; reason: string };
  followUpHistory: PatientFollowUpHistory[];
  pendingReviews: PatientPendingReview[];
  defaultConsultNote: string;
}

const BUNDLES: Record<string, PatientClinicalBundle> = {
  'p-1': {
    otherConditions: 'Dyslipidemia, Mild Insulin Resistance',
    procedureHistory: 'Liver FibroScan (02 Feb 2026)',
    medications: [
      { name: 'Vitamin E 400 IU', freq: 'OD (After lunch)', bg: 'bg-amber-50/80 border-amber-200' },
      { name: 'Saroglitazar 4 mg', freq: 'OD (Before breakfast)', bg: 'bg-emerald-50/80 border-emerald-200' },
      { name: 'Omega-3 Fatty Acids 1000 mg', freq: 'OD', bg: 'bg-sky-50/80 border-sky-200' },
    ],
    labOrders: [
      {
        id: 'p1-l1',
        testName: 'Liver Function Test (LFT)',
        indication: 'MASLD Grade II – ALT monitoring',
        requestDate: '15 Mar 2026, 09:00 AM',
        specimen: 'Blood (Serum)',
        status: 'Completed',
        priority: 'High',
        category: 'LFT',
        parameters: [
          { name: 'ALT (SGPT)', result: '74', unit: 'U/L', ref: '7 – 56', flag: 'High' },
          { name: 'AST (SGOT)', result: '58', unit: 'U/L', ref: '10 – 40', flag: 'High' },
          { name: 'Total Bilirubin', result: '0.9', unit: 'mg/dL', ref: '0.2 – 1.2', flag: 'Normal' },
          { name: 'Serum Albumin', result: '4.3', unit: 'g/dL', ref: '3.5 – 5.0', flag: 'Normal' },
        ],
      },
      {
        id: 'p1-l2',
        testName: 'Fasting Lipid & HbA1c Panel',
        indication: 'Metabolic syndrome screening',
        requestDate: '15 Mar 2026, 09:05 AM',
        specimen: 'Blood (EDTA)',
        status: 'Completed',
        priority: 'Normal',
        category: 'GI Panel',
        parameters: [
          { name: 'Triglycerides', result: '212', unit: 'mg/dL', ref: '< 150', flag: 'High' },
          { name: 'HbA1c', result: '6.1', unit: '%', ref: '< 5.7', flag: 'High' },
        ],
      },
      {
        id: 'p1-l3',
        testName: 'Viral Hepatitis B & C Screen',
        indication: 'Rule out chronic viral hepatitis',
        requestDate: '10 Feb 2026, 10:30 AM',
        specimen: 'Blood (Serum)',
        status: 'Completed',
        priority: 'Normal',
        category: 'GI Panel',
        parameters: [
          { name: 'HBsAg', result: 'Non-Reactive', unit: '—', ref: 'Negative', flag: 'Normal' },
          { name: 'Anti-HCV', result: 'Non-Reactive', unit: '—', ref: 'Negative', flag: 'Normal' },
        ],
      },
    ],
    lftSummary: [
      { name: 'ALT (SGPT)', val: '74', unit: 'U/L', status: '↑ High', isHigh: true },
      { name: 'AST (SGOT)', val: '58', unit: 'U/L', status: '↑ High', isHigh: true },
      { name: 'Total Bilirubin', val: '0.9', unit: 'mg/dL', status: 'Normal', isHigh: false },
      { name: 'Albumin', val: '4.3', unit: 'g/dL', status: 'Normal', isHigh: false },
    ],
    imagingOrders: [
      {
        id: 'p1-i1',
        test: 'Liver Elastography (FibroScan)',
        region: 'Liver',
        orderDate: '02 Feb 2026',
        reportDate: '02 Feb 2026, 03:10 PM',
        radiologist: 'Dr. Vikram Rao (Hepatology)',
        status: 'Completed',
        findings: 'Median liver stiffness 6.1 kPa (F1). Controlled Attenuation Parameter (CAP) 292 dB/m (S2 steatosis).',
        impression: 'Grade II hepatic steatosis with minimal fibrosis (F1).',
        scanType: 'usg',
      },
      {
        id: 'p1-i2',
        test: 'Ultrasound – Abdomen (Whole)',
        region: 'Whole Abdomen',
        orderDate: '04 Jan 2026',
        reportDate: '04 Jan 2026, 11:00 AM',
        radiologist: 'Dr. Helen James (Radiology)',
        status: 'Completed',
        findings: 'Diffusely echogenic liver parenchyma consistent with Grade II fatty infiltration. No focal mass or ascites.',
        impression: 'MASLD (Grade II Fatty Liver).',
        scanType: 'usg',
      },
    ],
    imagingSummary: {
      lastImaging: 'FibroScan (02 Feb 2026)',
      keyFinding: 'CAP 292 dB/m (S2 Steatosis) · Stiffness 6.1 kPa',
      impression: 'MASLD Grade II with F1 fibrosis',
      recommendation: 'Target 5–7% weight loss; repeat FibroScan in 6 months.',
    },
    upcomingFollowUp: { date: '18 Jun 2026, 10:00 AM', reason: 'Repeat FibroScan & LFT Check' },
    followUpHistory: [
      { id: 'p1-fh1', date: '02 Feb 2026', reason: 'FibroScan Review', type: 'OPD', status: 'Completed', notes: 'CAP 292 dB/m; started Vitamin E & Mediterranean diet.' },
      { id: 'p1-fh2', date: '04 Jan 2026', reason: 'Initial GI Consult', type: 'OPD', status: 'Completed', notes: 'USG showed Grade II fatty liver; ordered FibroScan.' },
    ],
    pendingReviews: [
      { id: 'p1-pr1', title: 'Fasting Lipid & HbA1c Review', dueDate: '20 Mar 2026', status: 'Pending Review' },
    ],
    defaultConsultNote: 'Encouraged 5% weight reduction and daily 30-min brisk walk. Continue Saroglitazar 4 mg OD; repeat LFT in 8 weeks.',
  },

  'p-2': {
    otherConditions: 'Iron Deficiency Anemia, Mild Arthralgia',
    procedureHistory: 'Ileocolonoscopy + Biopsy (10 Feb 2026)',
    medications: [
      { name: 'Infliximab 5 mg/kg IV', freq: 'Every 8 weeks', bg: 'bg-purple-50/80 border-purple-200' },
      { name: 'Budesonide 9 mg', freq: 'OD (Morning)', bg: 'bg-amber-50/80 border-amber-200' },
      { name: 'Azathioprine 50 mg', freq: 'OD', bg: 'bg-sky-50/80 border-sky-200' },
      { name: 'Ferric Carboxymaltose', freq: 'As scheduled', bg: 'bg-rose-50/80 border-rose-200' },
    ],
    labOrders: [
      {
        id: 'p2-l1',
        testName: 'Fecal Calprotectin',
        indication: 'Crohn’s flare assessment',
        requestDate: '15 Mar 2026, 08:45 AM',
        specimen: 'Stool',
        status: 'Completed',
        priority: 'High',
        category: 'Stool',
        parameters: [
          { name: 'Fecal Calprotectin', result: '640', unit: 'µg/g', ref: '< 50', flag: 'High' },
          { name: 'Stool Occult Blood', result: 'Positive', unit: '—', ref: 'Negative', flag: 'High' },
        ],
      },
      {
        id: 'p2-l2',
        testName: 'CRP & Complete Blood Count',
        indication: 'Inflammatory flare & anemia',
        requestDate: '15 Mar 2026, 08:50 AM',
        specimen: 'Blood (EDTA)',
        status: 'Completed',
        priority: 'High',
        category: 'Hematology',
        parameters: [
          { name: 'hs-CRP', result: '24.6', unit: 'mg/L', ref: '< 5.0', flag: 'High' },
          { name: 'Hemoglobin (Hb)', result: '10.4', unit: 'g/dL', ref: '12.0 – 15.5', flag: 'High' },
        ],
      },
      {
        id: 'p2-l3',
        testName: 'Liver Function Test (LFT)',
        indication: 'Azathioprine hepatotoxicity monitor',
        requestDate: '14 Mar 2026, 11:00 AM',
        specimen: 'Blood (Serum)',
        status: 'Completed',
        priority: 'Normal',
        category: 'LFT',
        parameters: [
          { name: 'ALT (SGPT)', result: '28', unit: 'U/L', ref: '7 – 56', flag: 'Normal' },
          { name: 'AST (SGOT)', result: '24', unit: 'U/L', ref: '10 – 40', flag: 'Normal' },
          { name: 'Total Bilirubin', result: '0.7', unit: 'mg/dL', ref: '0.2 – 1.2', flag: 'Normal' },
          { name: 'Albumin', result: '3.4', unit: 'g/dL', ref: '3.5 – 5.0', flag: 'High' },
        ],
      },
    ],
    lftSummary: [
      { name: 'ALT (SGPT)', val: '28', unit: 'U/L', status: 'Normal', isHigh: false },
      { name: 'AST (SGOT)', val: '24', unit: 'U/L', status: 'Normal', isHigh: false },
      { name: 'Total Bilirubin', val: '0.7', unit: 'mg/dL', status: 'Normal', isHigh: false },
      { name: 'Albumin', val: '3.4', unit: 'g/dL', status: '↓ Low', isHigh: true },
    ],
    imagingOrders: [
      {
        id: 'p2-i1',
        test: 'CT Enterography (Abdomen)',
        region: 'Small Bowel & Ileocecal',
        orderDate: '12 Mar 2026',
        reportDate: '12 Mar 2026, 05:00 PM',
        radiologist: 'Dr. Arvind Menon (GI Radiology)',
        status: 'Completed',
        findings: 'Mural thickening (5 mm) and mucosal hyperenhancement of terminal ileum over 8 cm segment. No abscess or fistula.',
        impression: 'Active ileocolonic Crohn’s inflammation without stricturing.',
        scanType: 'ct',
      },
      {
        id: 'p2-i2',
        test: 'Intestinal Ultrasound',
        region: 'RLQ / Terminal Ileum',
        orderDate: '25 Mar 2026',
        reportDate: 'Scheduled (25 Mar 2026)',
        radiologist: 'Dr. Helen James (Radiology)',
        status: 'Scheduled',
        findings: 'Scheduled to assess bowel wall thickness response to budesonide bridge.',
        impression: 'Pending follow-up scan.',
        scanType: 'usg',
      },
    ],
    imagingSummary: {
      lastImaging: 'CT Enterography (12 Mar 2026)',
      keyFinding: 'Terminal ileum wall thickening (5 mm), no abscess',
      impression: 'Active non-stricturing ileocolonic Crohn’s flare',
      recommendation: 'Monitor calprotectin & schedule intestinal ultrasound in 2 weeks.',
    },
    upcomingFollowUp: { date: '23 Mar 2026, 11:00 AM', reason: 'IBD Flare & Biologic Trough Review' },
    followUpHistory: [
      { id: 'p2-fh1', date: '03 Mar 2026', reason: 'Flare Triage', type: 'OPD', status: 'Completed', notes: 'RLQ cramping; ordered repeat fecal calprotectin & CRP.' },
      { id: 'p2-fh2', date: '02 Feb 2026', reason: 'Biologic Check', type: 'OPD', status: 'Completed', notes: 'CRP normalized; continued Infliximab maintenance.' },
      { id: 'p2-fh3', date: '05 Jan 2026', reason: 'Post-Induction Review', type: 'OPD', status: 'Completed', notes: 'Stools reduced to 2/day.' },
    ],
    pendingReviews: [
      { id: 'p2-pr1', title: 'Infliximab Trough Level Review', dueDate: '19 Mar 2026', status: 'Pending Review' },
      { id: 'p2-pr2', title: 'Ileal Biopsy Histopathology', dueDate: '11 Mar 2026', status: 'Missed' },
    ],
    defaultConsultNote: 'Calprotectin elevated at 640 µg/g. Started Budesonide 9 mg OD bridge; strict NSAID avoidance reinforced.',
  },

  'p-3': {
    otherConditions: 'GERD, LA Grade B Esophagitis',
    procedureHistory: 'Upper GI Endoscopy (Jan 2025)',
    medications: [
      { name: 'Pantoprazole 40 mg', freq: 'OD (Before breakfast)', bg: 'bg-slate-100/80 border-slate-200' },
      { name: 'Ursodeoxycholic Acid 300 mg', freq: 'BD', bg: 'bg-emerald-50/80 border-emerald-200' },
      { name: 'Lactulose 15 ml', freq: 'HS', bg: 'bg-sky-50/80 border-sky-200' },
      { name: 'Propranolol 20 mg', freq: 'BD', bg: 'bg-rose-50/80 border-rose-200' },
    ],
    labOrders: [
      {
        id: 'p3-l1',
        testName: 'Liver Function Test (LFT)',
        indication: 'CLD – routine monitoring',
        requestDate: '17 Mar 2026, 09:20 AM',
        specimen: 'Blood (Serum)',
        status: 'Completed',
        priority: 'High',
        category: 'LFT',
        parameters: [
          { name: 'ALT (SGPT)', result: '72', unit: 'U/L', ref: '7 – 56', flag: 'High' },
          { name: 'AST (SGOT)', result: '68', unit: 'U/L', ref: '10 – 40', flag: 'High' },
          { name: 'Total Bilirubin', result: '1.8', unit: 'mg/dL', ref: '0.2 – 1.2', flag: 'High' },
          { name: 'Serum Albumin', result: '3.6', unit: 'g/dL', ref: '3.5 – 5.0', flag: 'Normal' },
        ],
      },
      {
        id: 'p3-l2',
        testName: 'Complete Blood Count (CBC)',
        indication: 'General assessment',
        requestDate: '17 Mar 2026, 09:05 AM',
        specimen: 'Blood (EDTA)',
        status: 'In Process',
        priority: 'Normal',
        category: 'Hematology',
      },
      {
        id: 'p3-l3',
        testName: 'Serum Amylase & Lipase',
        indication: 'Recurrent abdominal pain',
        requestDate: '16 Mar 2026, 04:40 PM',
        specimen: 'Blood (Serum)',
        status: 'Completed',
        priority: 'Normal',
        category: 'GI Panel',
        parameters: [
          { name: 'Serum Amylase', result: '62', unit: 'U/L', ref: '28 – 100', flag: 'Normal' },
          { name: 'Serum Lipase', result: '38', unit: 'U/L', ref: '13 – 60', flag: 'Normal' },
        ],
      },
      {
        id: 'p3-l4',
        testName: 'H. pylori Antigen (Stool)',
        indication: 'Persistent dyspepsia',
        requestDate: '16 Mar 2026, 11:15 AM',
        specimen: 'Stool',
        status: 'Pending Collection',
        priority: 'Normal',
        category: 'Stool',
      },
    ],
    lftSummary: [
      { name: 'ALT (SGPT)', val: '72', unit: 'U/L', status: '↑ High', isHigh: true },
      { name: 'AST (SGOT)', val: '68', unit: 'U/L', status: '↑ High', isHigh: true },
      { name: 'Total Bilirubin', val: '1.8', unit: 'mg/dL', status: '↑ High', isHigh: true },
      { name: 'Albumin', val: '3.6', unit: 'g/dL', status: 'Normal', isHigh: false },
    ],
    imagingOrders: [
      {
        id: 'p3-i1',
        test: 'Ultrasound – Abdomen (Whole)',
        region: 'Whole Abdomen',
        orderDate: '14 Mar 2026',
        reportDate: '14 Mar 2026, 11:20 AM',
        radiologist: 'Dr. Helen James (Radiology)',
        status: 'Completed',
        findings: 'Liver is mildly enlarged (16.0 cm) with coarse echotexture. No focal lesion. Portal vein is normal. No ascites.',
        impression: 'Chronic liver parenchymal changes. (No acute abnormality)',
        scanType: 'usg',
      },
      {
        id: 'p3-i2',
        test: 'CT Abdomen (Contrast)',
        region: 'Liver & Upper Abdomen',
        orderDate: '28 Feb 2026',
        reportDate: '28 Feb 2026, 04:15 PM',
        radiologist: 'Dr. Arvind Menon (GI Radiology)',
        status: 'Completed',
        findings: 'Diffuse hepatic attenuation; no intrahepatic biliary dilatation.',
        impression: 'Mild hepatosplenomegaly; correlate with FibroScan.',
        scanType: 'ct',
      },
      {
        id: 'p3-i3',
        test: 'MRCP',
        region: 'Biliary Tree & Pancreas',
        orderDate: '10 Jan 2026',
        reportDate: '10 Jan 2026, 02:40 PM',
        radiologist: 'Dr. Helen James (Radiology)',
        status: 'Completed',
        findings: 'Common bile duct 5.2 mm. Tiny 4 mm gallbladder sludge focus.',
        impression: 'Biliary sludge without choledocholithiasis.',
        scanType: 'mrcp',
      },
      {
        id: 'p3-i4',
        test: 'Liver Elastography (FibroScan)',
        region: 'Liver',
        orderDate: '05 Apr 2026',
        reportDate: 'Scheduled (05 Apr 2026)',
        radiologist: 'Dr. Vikram Rao (Hepatology)',
        status: 'Scheduled',
        findings: 'Scheduled for transient elastography assessment.',
        impression: 'Pending procedure completion.',
        scanType: 'usg',
      },
    ],
    imagingSummary: {
      lastImaging: 'Ultrasound – Abdomen (14 Mar 2026)',
      keyFinding: 'Mild hepatomegaly, no focal lesion',
      impression: 'Chronic liver parenchymal changes',
      recommendation: 'Correlate with LFT and consider FibroScan for liver fibrosis assessment.',
    },
    upcomingFollowUp: { date: '22 Mar 2026, 10:00 AM', reason: 'Liver Function & GERD Review' },
    followUpHistory: [
      { id: 'p3-fh1', date: '14 Mar 2026', reason: 'Liver Function Review', type: 'OPD', status: 'Completed', notes: 'ALT 72 U/L; continue UDCA 300mg BD.' },
      { id: 'p3-fh2', date: '20 Jan 2026', reason: 'Post Endoscopy Review', type: 'OPD', status: 'Completed', notes: 'EGD showed Grade B esophagitis; PPI continued.' },
      { id: 'p3-fh3', date: '16 Dec 2025', reason: 'Medication Response Review', type: 'OPD', status: 'Completed', notes: 'Tolerating lactulose & propranolol well.' },
    ],
    pendingReviews: [
      { id: 'p3-pr1', title: 'LFT Review', dueDate: '18 Mar 2026', status: 'Pending Review' },
      { id: 'p3-pr2', title: 'Biopsy Review', dueDate: '10 Mar 2026', status: 'Missed' },
      { id: 'p3-pr3', title: 'Post-Procedure Review', dueDate: '08 Mar 2026', status: 'Pending Review' },
    ],
    defaultConsultNote: 'Patient to continue current medications. Advised repeat LFT in 4 weeks.\nNo new complaints. Follow-up after LFT review.',
  },
};

export function getPatientClinicalBundle(patient: Patient): PatientClinicalBundle {
  if (BUNDLES[patient.id]) return BUNDLES[patient.id];

  // Dynamic tailored bundle for remaining patients (Emma Wilson, Steve Smith, Karthick, Arun, Priya Nair)
  return {
    otherConditions: patient.visitReason,
    procedureHistory:
      patient.endoscopiesCount > 0
        ? `Endoscopy (${patient.diagnosisDate})`
        : 'No prior invasive GI procedures',
    medications: [
      { name: 'Esomeprazole 40 mg', freq: 'OD (Before breakfast)', bg: 'bg-sky-50/80 border-sky-200' },
      { name: 'Rifaximin 550 mg', freq: 'BD (14 days)', bg: 'bg-emerald-50/80 border-emerald-200' },
      { name: 'Probiotic Saccharomyces', freq: 'OD', bg: 'bg-purple-50/80 border-purple-200' },
    ],
    labOrders: [
      {
        id: `${patient.id}-l1`,
        testName: 'Liver Function Test (LFT)',
        indication: `${patient.diagnosis} – baseline`,
        requestDate: '15 Mar 2026, 10:00 AM',
        specimen: 'Blood (Serum)',
        status: 'Completed',
        priority: patient.priority === 'High' ? 'High' : 'Normal',
        category: 'LFT',
        parameters: [
          { name: 'ALT (SGPT)', result: patient.priority === 'High' ? '64' : '32', unit: 'U/L', ref: '7 – 56', flag: patient.priority === 'High' ? 'High' : 'Normal' },
          { name: 'AST (SGOT)', result: '29', unit: 'U/L', ref: '10 – 40', flag: 'Normal' },
          { name: 'Total Bilirubin', result: '0.8', unit: 'mg/dL', ref: '0.2 – 1.2', flag: 'Normal' },
          { name: 'Serum Albumin', result: '4.1', unit: 'g/dL', ref: '3.5 – 5.0', flag: 'Normal' },
        ],
      },
      {
        id: `${patient.id}-l2`,
        testName: 'H. pylori & Celiac Screen',
        indication: patient.visitReason,
        requestDate: '12 Mar 2026, 02:15 PM',
        specimen: 'Stool / Blood',
        status: 'Completed',
        priority: 'Normal',
        category: 'Stool',
        parameters: [
          { name: 'H. pylori Antigen', result: 'Negative', unit: '—', ref: 'Negative', flag: 'Normal' },
          { name: 'Anti-tTG IgA', result: '2.1', unit: 'U/mL', ref: '< 10', flag: 'Normal' },
        ],
      },
    ],
    lftSummary: [
      { name: 'ALT (SGPT)', val: patient.priority === 'High' ? '64' : '32', unit: 'U/L', status: patient.priority === 'High' ? '↑ High' : 'Normal', isHigh: patient.priority === 'High' },
      { name: 'AST (SGOT)', val: '29', unit: 'U/L', status: 'Normal', isHigh: false },
      { name: 'Total Bilirubin', val: '0.8', unit: 'mg/dL', status: 'Normal', isHigh: false },
      { name: 'Albumin', val: '4.1', unit: 'g/dL', status: 'Normal', isHigh: false },
    ],
    imagingOrders: [
      {
        id: `${patient.id}-i1`,
        test: 'Ultrasound – Abdomen (Whole)',
        region: 'Whole Abdomen',
        orderDate: '10 Mar 2026',
        reportDate: '10 Mar 2026, 12:15 PM',
        radiologist: 'Dr. Helen James (Radiology)',
        status: 'Completed',
        findings: `Focused abdominal ultrasound for ${patient.diagnosis}. Liver, spleen, and pancreas unremarkable; no free fluid.`,
        impression: `Consistent with clinical profile (${patient.diagnosis}).`,
        scanType: 'usg',
      },
    ],
    imagingSummary: {
      lastImaging: 'Ultrasound – Abdomen (10 Mar 2026)',
      keyFinding: `Baseline scan for ${patient.visitReason}`,
      impression: `${patient.diagnosis} – no acute surgical abdomen`,
      recommendation: `Continue GI management and scheduled review on ${patient.nextProcedureDate}.`,
    },
    upcomingFollowUp: { date: `${patient.nextProcedureDate}, 10:30 AM`, reason: patient.visitReason },
    followUpHistory:
      patient.consultationHistory.length > 0
        ? patient.consultationHistory.map((c) => ({
            id: c.id,
            date: c.date,
            reason: c.type,
            type: 'OPD',
            status: 'Completed' as const,
            notes: c.summary,
          }))
        : [
            {
              id: `${patient.id}-fh1`,
              date: patient.diagnosisDate,
              reason: patient.visitReason,
              type: 'OPD',
              status: 'Completed',
              notes: `Initial GI evaluation for ${patient.diagnosis}.`,
            },
          ],
    pendingReviews: [
      { id: `${patient.id}-pr1`, title: `${patient.visitReason} Lab Check`, dueDate: patient.nextProcedureDate, status: 'Pending Review' },
    ],
    defaultConsultNote: `Ongoing care for ${patient.diagnosis}. Pain score ${patient.vitals.painScore}, stool frequency ${patient.vitals.stoolFreq}. Follow up on ${patient.nextProcedureDate}.`,
  };
}
