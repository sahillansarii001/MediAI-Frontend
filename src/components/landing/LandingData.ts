import type { SpecialistCard } from "@/types";

export interface EcosystemWorkspace {
  id: "patient" | "doctor" | "hospital";
  step: string;
  label: string;
  title: string;
  description: string;
  inspectorLabel: string;
  inspectorSummary: string;
  cardPrimaryLabel: string;
  cardPrimaryValue: string;
  cardSecondaryLabel: string;
  cardSecondaryValue: string;
  capacityPercent?: number;
}

export interface BenchmarkItem {
  id: string;
  title: string;
  description: string;
  icon: "verified" | "route" | "scanner" | "emergency";
}

export interface FaqEntry {
  question: string;
  answer: string;
}

export const LANDING_NAV_ITEMS = [
  { href: "#clinical-features", label: "Clinical features" },
  { href: "#workflow", label: "Workflow" },
  { href: "#verified-doctors", label: "Verified doctors" },
  { href: "#clinical-benchmarks", label: "Benchmarks" },
  { href: "#faq", label: "FAQ" },
] as const;

export const ECOSYSTEM_WORKSPACES: EcosystemWorkspace[] = [
  {
    id: "patient",
    step: "01",
    label: "Patient",
    title: "Personal health space",
    description:
      "Specialist recommendations, live consultations, OCR medical records, medicine reminders, and Emergency SOS.",
    inspectorLabel: "Patient environment",
    inspectorSummary:
      "Access specialist routing, HD consultations, OCR health records, daily reminders, and Emergency SOS.",
    cardPrimaryLabel: "Next visit, 14:30",
    cardPrimaryValue: "Confirmed",
    cardSecondaryLabel: "Atorvastatin 10mg",
    cardSecondaryValue: "20:00",
  },
  {
    id: "doctor",
    step: "02",
    label: "Doctor",
    title: "Clinical consultation studio",
    description:
      "Unified patient OCR context, live video, voice, or chat sessions, and report review with explicit sign-off.",
    inspectorLabel: "Doctor studio",
    inspectorSummary:
      "Review patient OCR context alongside live video, voice, and chat sessions before approving draft reports.",
    cardPrimaryLabel: "Report #409",
    cardPrimaryValue: "Draft to approve",
    cardSecondaryLabel: "Elena Martinez",
    cardSecondaryValue: "2 OCR records",
  },
  {
    id: "hospital",
    step: "03",
    label: "Hospital",
    title: "Hospital command center",
    description:
      "Department capacity tracking, clinical roster coordination, and emergency triage readiness across units.",
    inspectorLabel: "Hospital command",
    inspectorSummary:
      "Coordinate department capacity, doctor availability, ambulance dispatch, and emergency readiness in one view.",
    cardPrimaryLabel: "Cardiology unit",
    cardPrimaryValue: "78% capacity",
    cardSecondaryLabel: "Ambulance fleet",
    cardSecondaryValue: "Ready",
    capacityPercent: 78,
  },
];

export const VERIFIED_SPECIALISTS: SpecialistCard[] = [
  {
    id: "dr-marcus-vance",
    name: "Dr. Marcus Vance, MD",
    specialty: "Cardiology",
    availability: "Available today",
    summary: "Preventive cardiology, palpitations, and hypertension follow-ups.",
    image: "/landing/doctor-marcus-vance.jpg",
  },
  {
    id: "dr-priya-nair",
    name: "Dr. Priya Nair, MD",
    specialty: "Internal Medicine",
    availability: "Next slot 16:00",
    summary: "Metabolic health, lab panel reviews, and chronic care coordination.",
    image: "/landing/doctor-priya-nair.jpg",
  },
  {
    id: "dr-julian-brooks",
    name: "Dr. Julian Brooks, MD",
    specialty: "Pediatrics",
    availability: "Tomorrow 09:30",
    summary: "Family medicine, pediatric care, and seasonal respiratory visits.",
    image: "/landing/doctor-julian-brooks.jpg",
  },
];

export const CLINICAL_BENCHMARKS: BenchmarkItem[] = [
  {
    id: "doctor-approved",
    title: "Doctor-approved reports",
    description:
      "AI-structured drafts remain in draft status until reviewed and approved by the attending physician.",
    icon: "verified",
  },
  {
    id: "zero-ai-diagnosis",
    title: "Zero AI diagnosis",
    description:
      "Triage routes concerns to the appropriate medical specialty and clinician rather than replacing clinical judgment.",
    icon: "route",
  },
  {
    id: "structured-ocr",
    title: "Structured OCR vault",
    description:
      "Prescriptions and lab panels are parsed into clear, editable fields for fast consultation context.",
    icon: "scanner",
  },
  {
    id: "ems-aligned",
    title: "EMS-aligned SOS",
    description:
      "Emergency ID and SOS alerts coordinate rapidly with contacts and responders alongside local EMS.",
    icon: "emergency",
  },
];

export const LANDING_FAQ_ITEMS: FaqEntry[] = [
  {
    question: "Does MediAI diagnose medical conditions?",
    answer:
      "No. MediAI does not provide medical diagnoses. It helps route patients to the right medical specialty and doctor based on described concerns, and drafts consultation summaries for physician review and approval.",
  },
  {
    question: "How do consultation reports get approved?",
    answer:
      "Every AI-generated consultation summary starts as an editable draft. Only after the attending doctor reviews, edits if needed, and clicks Approve and share does the final report sync to the patient record.",
  },
  {
    question: "Does Emergency SOS replace calling emergency services?",
    answer:
      "No. MediAI Emergency SOS and the Emergency Scanner support rapid contact notification and critical medical ID sharing. They do not replace official emergency services such as 911 or local EMS.",
  },
  {
    question: "How are uploaded prescriptions and face scans handled?",
    answer:
      "Prescriptions run through OCR parsing with editable medicine fields before you save reminders. Emergency face embeddings are opt-in and stored encrypted for role-authorized responder lookup.",
  },
];

