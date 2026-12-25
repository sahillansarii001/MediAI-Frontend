"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ChevronDown,
  FileCheck2,
  Route,
  ScanText,
  ShieldAlert,
  ShieldCheck,
  Stethoscope,
  Video,
} from "lucide-react";
import {
  CLINICAL_BENCHMARKS,
  LANDING_FAQ_ITEMS,
  VERIFIED_SPECIALISTS,
  type BenchmarkItem,
} from "@/components/landing/LandingData";
import type { SpecialistCard } from "@/types";

const WORKFLOW_STEPS = [
  {
    step: "01",
    label: "DISCOVER",
    title: "Find suitable verified doctors",
    description:
      "Search by medical specialty and availability to connect with the clinician best aligned with your concerns.",
  },
  {
    step: "02",
    label: "CONNECT",
    title: "Connect through a consultation",
    description:
      "Start a live video, voice, or chat consultation with your relevant medical records available in context.",
  },
  {
    step: "03",
    label: "DOCUMENT",
    title: "Structure consultation documentation",
    description:
      "Transform conversation notes into an editable AI-assisted draft awaiting explicit doctor review and sign-off.",
  },
  {
    step: "04",
    label: "REMEMBER",
    title: "Keep records and reminders organized",
    description:
      "Store prescriptions and reports in one accessible vault with daily medication schedules and alerts.",
  },
] as const;

export function ClinicalFeaturesEditorial({ onOpenSos }: { onOpenSos: () => void }) {
  const [consultMode, setConsultMode] = useState<"HD Video" | "Voice" | "Live Chat">("HD Video");
  const [reminderTaken, setReminderTaken] = useState(false);

  return (
    <section
      id="clinical-features"
      className="py-20 sm:py-28 bg-white border-b border-[#DCE7F5]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-8 space-y-16">
        <div className="max-w-2xl space-y-3">
          <p className="font-mono text-xs tracking-[0.12em] text-[#3F7CFF]">
            CLINICAL FEATURES
          </p>
          <h2 className="font-display text-3xl sm:text-5xl font-semibold tracking-[-0.03em] leading-[1.08] text-[#0B1D3A]">
            Essential care tools connected in one workspace
          </h2>
        </div>

        {/* Composition 1: Asymmetric split — Online consultations + Doctor discovery */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-8 rounded-2xl border border-[#DCE7F5] bg-[#EAF6FF]/55 p-5 sm:p-7 flex flex-col justify-between gap-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="space-y-1">
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#3F7CFF]">
                  <Video size={14} strokeWidth={1.7} />
                  Online consultations
                </span>
                <h3 className="font-display text-xl sm:text-2xl font-semibold text-[#0B1D3A]">
                  Video, voice, and live chat in context
                </h3>
              </div>

              <div className="flex items-center gap-1.5 p-1 rounded-full bg-white border border-[#DCE7F5]">
                {(["HD Video", "Voice", "Live Chat"] as const).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setConsultMode(mode)}
                    className={`px-3 py-1 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                      consultMode === mode
                        ? "bg-[#3F7CFF] text-white"
                        : "text-[#4B5B7C] hover:text-[#0B1D3A]"
                    }`}
                  >
                    {mode}
                  </button>
                ))}
              </div>
            </div>

            <div className="relative rounded-xl overflow-hidden border border-[#DCE7F5] bg-[#0E1F3D]">
              <img
                src="/landing/patient-consultation.jpg"
                alt="Online medical consultation preview"
                className="w-full h-64 sm:h-80 object-cover"
              />
              <div className="absolute top-3 right-3 w-24 sm:w-32 rounded-lg overflow-hidden border-2 border-white bg-white">
                <img
                  src="/landing/doctor-marcus-vance.jpg"
                  alt="Consulting physician"
                  className="w-full h-16 sm:h-20 object-cover"
                />
                <p className="px-2 py-1 text-[11px] font-medium text-[#0B1D3A] truncate">
                  Dr. M. Vance
                </p>
              </div>
              <div className="absolute bottom-3 left-3 px-3 py-1 rounded-full bg-white/95 text-[#0B1D3A] text-xs font-medium inline-flex items-center gap-2 font-mono tabular-nums">
                <span className="h-2 w-2 rounded-full bg-[#2FE0D0]" />
                {consultMode} · Connected
              </div>
            </div>
          </div>

          <div className="lg:col-span-4 rounded-2xl border border-[#DCE7F5] bg-[#F4F8FF] p-6 sm:p-7 flex flex-col justify-between gap-6">
            <div className="space-y-3">
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5B7CF0]">
                <Stethoscope size={14} strokeWidth={1.7} />
                Doctor discovery
              </span>
              <h3 className="font-display text-xl font-semibold text-[#0B1D3A]">
                Match with the right specialty
              </h3>
              <p className="text-sm text-[#4B5B7C] leading-relaxed">
                Describe symptoms to surface relevant medical specialties and verified doctors without automated diagnosis.
              </p>
            </div>

            <div className="space-y-2.5">
              {VERIFIED_SPECIALISTS.slice(0, 3).map((doc) => (
                <div
                  key={doc.id}
                  className="flex items-center justify-between gap-3 p-3 rounded-xl bg-white border border-[#DCE7F5]"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-[#0B1D3A] truncate">{doc.name}</p>
                    <p className="text-xs text-[#4B5B7C]">{doc.specialty}</p>
                  </div>
                  <span className="text-[11px] font-medium text-[#3F7CFF] shrink-0">
                    {doc.availability}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Composition 2: Three varied capability blocks — OCR Records, Reminders, AI-Assisted Docs */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="rounded-2xl border border-[#DCE7F5] bg-white p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#3F7CFF]">
                <ScanText size={14} strokeWidth={1.7} />
                Medical records
              </span>
              <span className="px-2 py-0.5 rounded bg-[#EAF6FF] text-[#3F7CFF] text-[11px] font-medium">
                OCR vault
              </span>
            </div>
            <h3 className="font-display text-lg font-semibold text-[#0B1D3A]">
              Structured prescription and lab storage
            </h3>
            <dl className="p-4 rounded-xl bg-[#F4F8FF] border border-[#DCE7F5] space-y-2 text-xs">
              <div className="flex justify-between gap-2">
                <dt className="text-[#4B5B7C]">Document</dt>
                <dd className="font-medium text-[#0B1D3A]">Lipid panel</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-[#4B5B7C]">Total cholesterol</dt>
                <dd className="font-mono tabular-nums text-[#0B1D3A]">176 mg/dL</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-[#4B5B7C]">HDL</dt>
                <dd className="font-mono tabular-nums text-[#0B1D3A]">58 mg/dL</dd>
              </div>
            </dl>
          </div>

          <div className="rounded-2xl border border-[#DCE7F5] bg-white p-6 space-y-4">
            <span className="text-xs font-medium text-[#5B7CF0] block">Medicine reminders</span>
            <h3 className="font-display text-lg font-semibold text-[#0B1D3A]">
              Keep daily doses on schedule
            </h3>
            <div className="space-y-2">
              <div className="flex items-center justify-between p-3 rounded-xl bg-[#F4F8FF] border border-[#DCE7F5] text-xs">
                <span className="font-medium text-[#0B1D3A]">Metoprolol 25mg</span>
                <span className="text-[#4B5B7C] font-mono tabular-nums">08:00 · Done</span>
              </div>
              <div className="flex items-center justify-between p-3 rounded-xl bg-[#EAF6FF] border border-[#DCE7F5] text-xs">
                <span className="font-medium text-[#0B1D3A]">Atorvastatin 10mg</span>
                <button
                  type="button"
                  onClick={() => setReminderTaken((prev) => !prev)}
                  className={`px-2.5 py-1 rounded-md font-medium transition-colors cursor-pointer ${
                    reminderTaken
                      ? "bg-[#0B1D3A] text-white"
                      : "bg-[#3F7CFF] text-white hover:bg-[#2E67E6]"
                  }`}
                >
                  {reminderTaken ? "Taken" : "Mark taken"}
                </button>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-[#DCE7F5] bg-[#0E1F3D] text-white p-6 flex flex-col justify-between gap-5">
            <div className="space-y-3">
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#2FE0D0]">
                <FileCheck2 size={14} strokeWidth={1.7} />
                Clinical documentation
              </span>
              <h3 className="font-display text-lg font-semibold text-white">
                AI-assisted drafts, physician sign-off
              </h3>
              <p className="text-sm text-[#C8D7EC] leading-relaxed">
                Every generated consultation summary stays editable in draft status until reviewed and approved by the doctor.
              </p>
            </div>
            <a
              href="#workflow"
              className="inline-flex items-center gap-2 text-xs font-medium text-[#2FE0D0] hover:underline"
            >
              Inspect documentation workflow
              <ArrowRight size={14} strokeWidth={1.7} />
            </a>
          </div>
        </div>

        {/* Composition 3: Emergency assistance strip */}
        <div className="rounded-2xl border border-[#FFD1D1] bg-[#FFF0F0] p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#B81D1D]">
              <ShieldAlert size={14} strokeWidth={1.7} />
              Emergency assistance
            </span>
            <h3 className="font-display text-2xl font-semibold text-[#0B1D3A]">
              SOS alerts and emergency medical ID scanner
            </h3>
            <p className="text-sm text-[#4B5B7C] leading-relaxed">
              Notify emergency contacts and surface critical medical details rapidly. Supports coordination alongside official local emergency services.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onOpenSos}
              className="h-10 px-5 rounded-full bg-[#D92D20] hover:bg-[#B42318] text-white text-sm font-medium transition-colors cursor-pointer"
            >
              Test emergency SOS
            </button>
            <Link
              href="/emergency-scan"
              className="h-10 px-5 rounded-full bg-white border border-[#DCE7F5] hover:border-[#3F7CFF] text-[#0B1D3A] text-sm font-medium inline-flex items-center gap-2 transition-colors"
            >
              Emergency scan
              <ArrowRight size={14} strokeWidth={1.6} />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

export function WorkflowSection() {
  const [reportState, setReportState] = useState<"draft" | "reviewed" | "approved">("draft");

  const statusLabel =
    reportState === "draft"
      ? "DRAFT · Pending doctor review"
      : reportState === "reviewed"
      ? "REVIEWED · Ready for sign-off"
      : "APPROVED · Shared to record";

  return (
    <section
      id="workflow"
      className="py-20 sm:py-28 bg-[#EAF6FF]/55 border-b border-[#DCE7F5]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-8 space-y-14">
        <div className="max-w-2xl space-y-3">
          <p className="font-mono text-xs tracking-[0.12em] text-[#3F7CFF]">
            WORKFLOW
          </p>
          <h2 className="font-display text-3xl sm:text-5xl font-semibold tracking-[-0.03em] leading-[1.08] text-[#0B1D3A]">
            Four connected steps from discovery to follow-up
          </h2>
        </div>

        {/* 01 -> 04 timeline with animated connector */}
        <div className="relative grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div
            aria-hidden="true"
            className="hidden lg:block absolute top-11 left-12 right-12 h-px bg-[#C7D9F2]"
          />
          {WORKFLOW_STEPS.map((item) => (
            <div
              key={item.step}
              className="relative rounded-2xl bg-white border border-[#DCE7F5] p-6 space-y-3"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-semibold text-[#3F7CFF] bg-[#EAF6FF] px-2.5 py-1 rounded-full tabular-nums">
                  {item.step} — {item.label}
                </span>
                <span className="h-2.5 w-2.5 rounded-full bg-[#2FE0D0]" />
              </div>
              <h3 className="font-display text-lg font-semibold text-[#0B1D3A] pt-1">
                {item.title}
              </h3>
              <p className="text-sm text-[#4B5B7C] leading-relaxed">
                {item.description}
              </p>
            </div>
          ))}
        </div>

        {/* Interactive clinical report approval preview */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-5 rounded-2xl overflow-hidden border border-[#DCE7F5] bg-white">
            <img
              src="/landing/ai-clinical-processor.jpg"
              alt="MediAI clinical documentation interface"
              className="w-full h-64 sm:h-72 object-cover"
            />
          </div>

          <div className="lg:col-span-7 rounded-2xl bg-white border border-[#DCE7F5] p-6 sm:p-7 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[#DCE7F5]">
              <div>
                <h3 className="font-display text-lg font-semibold text-[#0B1D3A]">
                  Consultation report preview
                </h3>
                <p className="text-xs text-[#4B5B7C]">
                  Structured draft requiring physician review and approval
                </p>
              </div>
              <span
                className={`px-3 py-1 rounded-full text-xs font-medium ${
                  reportState === "approved"
                    ? "bg-[#E7F5EF] text-[#0E6243]"
                    : reportState === "reviewed"
                    ? "bg-[#D2DAFF]/70 text-[#0B1D3A]"
                    : "bg-[#EAF6FF] text-[#3F7CFF]"
                }`}
              >
                {statusLabel}
              </span>
            </div>

            <div className="grid sm:grid-cols-2 gap-3 text-sm">
              <div className="p-3.5 rounded-xl bg-[#F4F8FF] border border-[#DCE7F5]">
                <p className="text-xs font-medium text-[#3F7CFF]">Chief complaint</p>
                <p className="text-[#0B1D3A] mt-1">
                  Brief palpitations on stairs; no chest pressure reported.
                </p>
              </div>
              <div className="p-3.5 rounded-xl bg-[#F4F8FF] border border-[#DCE7F5]">
                <p className="text-xs font-medium text-[#3F7CFF]">Follow-up plan</p>
                <p className="text-[#0B1D3A] mt-1">
                  Physician review of prior ECG and scheduled follow-up visit.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <span className="text-xs text-[#4B5B7C]">Human-in-the-loop sign-off</span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setReportState("reviewed")}
                  className="px-4 py-2 rounded-full bg-[#EAF6FF] text-[#0B1D3A] hover:bg-[#D2DAFF]/70 text-xs font-medium transition-colors cursor-pointer"
                >
                  Mark reviewed
                </button>
                <button
                  type="button"
                  onClick={() => setReportState("approved")}
                  className="px-4 py-2 rounded-full bg-[#3F7CFF] text-white hover:bg-[#2E67E6] text-xs font-medium transition-colors cursor-pointer"
                >
                  Approve &amp; share
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function VerifiedDoctorsSection() {
  const [selectedSpecialty, setSelectedSpecialty] = useState<"all" | SpecialistCard["specialty"]>("all");

  const visibleDoctors =
    selectedSpecialty === "all"
      ? VERIFIED_SPECIALISTS
      : VERIFIED_SPECIALISTS.filter((doc) => doc.specialty === selectedSpecialty);

  const filters: Array<"all" | SpecialistCard["specialty"]> = [
    "all",
    "Cardiology",
    "Internal Medicine",
    "Pediatrics",
  ];

  return (
    <section
      id="verified-doctors"
      className="py-20 sm:py-28 bg-white border-b border-[#DCE7F5]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-8 space-y-12">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl space-y-3">
            <p className="font-mono text-xs tracking-[0.12em] text-[#3F7CFF]">
              VERIFIED DOCTORS
            </p>
            <h2 className="font-display text-3xl sm:text-5xl font-semibold tracking-[-0.03em] leading-[1.08] text-[#0B1D3A]">
              Connect with specialists aligned to your care
            </h2>
            <p className="text-sm sm:text-base text-[#4B5B7C]">
              Browse specialties and preview how doctor profiles display availability and consultation scope.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter doctors by specialty">
            {filters.map((spec) => (
              <button
                key={spec}
                type="button"
                onClick={() => setSelectedSpecialty(spec)}
                className={`px-4 py-2 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                  selectedSpecialty === spec
                    ? "bg-[#0B1D3A] text-white"
                    : "bg-[#F4F8FF] border border-[#DCE7F5] text-[#0B1D3A] hover:border-[#3F7CFF]"
                }`}
              >
                {spec === "all" ? "All specialties" : spec}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {visibleDoctors.map((doc) => (
            <article
              key={doc.id}
              className="rounded-2xl bg-[#F4F8FF]/65 border border-[#DCE7F5] p-5 space-y-4"
            >
              <img
                src={doc.image}
                alt={doc.name}
                className="w-full h-64 object-cover rounded-xl border border-[#DCE7F5]"
              />
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="px-2.5 py-0.5 rounded-full bg-[#EAF6FF] text-[#3F7CFF] font-medium">
                    {doc.specialty}
                  </span>
                  <span className="text-[#4B5B7C] font-medium">{doc.availability}</span>
                </div>
                <h3 className="font-display text-lg font-semibold text-[#0B1D3A]">
                  {doc.name}
                </h3>
                <p className="text-sm text-[#4B5B7C] leading-relaxed">{doc.summary}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function BenchmarkIcon({ icon }: { icon: BenchmarkItem["icon"] }) {
  if (icon === "verified") return <ShieldCheck size={18} strokeWidth={1.6} />;
  if (icon === "route") return <Route size={18} strokeWidth={1.6} />;
  if (icon === "scanner") return <ScanText size={18} strokeWidth={1.6} />;
  return <ShieldAlert size={18} strokeWidth={1.6} />;
}

export function BenchmarksSection() {
  const workflowChecks = [
    { label: "Consultation draft requires physician approval", state: "Enforced" },
    { label: "AI symptom routing excludes disease diagnosis", state: "Enforced" },
    { label: "OCR extractions remain editable before saving", state: "Enforced" },
    { label: "Emergency face embeddings stored encrypted", state: "AES-256-CBC" },
  ];

  return (
    <section
      id="clinical-benchmarks"
      className="py-20 sm:py-28 bg-[#EAF6FF]/45 border-b border-[#DCE7F5]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-8 space-y-12">
        <div className="max-w-2xl space-y-3">
          <p className="font-mono text-xs tracking-[0.12em] text-[#3F7CFF]">
            CLINICAL BENCHMARKS
          </p>
          <h2 className="font-display text-3xl sm:text-5xl font-semibold tracking-[-0.03em] leading-[1.08] text-[#0B1D3A]">
            Platform architecture built for clinical accountability
          </h2>
          <p className="text-sm sm:text-base text-[#4B5B7C]">
            Rather than unverified statistics, these reflect the actual safeguards enforced across the MediAI application workflow.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {CLINICAL_BENCHMARKS.map((item) => (
              <div
                key={item.id}
                className="rounded-2xl bg-white border border-[#DCE7F5] p-6 space-y-3"
              >
                <span
                  className={`inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#EAF6FF] ${
                    item.icon === "emergency" ? "text-[#B81D1D]" : "text-[#3F7CFF]"
                  }`}
                >
                  <BenchmarkIcon icon={item.icon} />
                </span>
                <h3 className="font-display text-base font-semibold text-[#0B1D3A]">
                  {item.title}
                </h3>
                <p className="text-sm text-[#4B5B7C] leading-relaxed">
                  {item.description}
                </p>
              </div>
            ))}
          </div>

          <div className="lg:col-span-5 rounded-2xl bg-[#0E1F3D] text-white p-6 sm:p-7 flex flex-col justify-between gap-6">
            <div className="space-y-1.5">
              <p className="font-mono text-xs tracking-[0.12em] text-[#2FE0D0]">
                ACTIVE SAFEGUARDS
              </p>
              <h3 className="font-display text-xl font-semibold text-white">
                Verified workflow controls
              </h3>
            </div>

            <div className="divide-y divide-white/12">
              {workflowChecks.map((check) => (
                <div
                  key={check.label}
                  className="py-3.5 flex items-center justify-between gap-4 text-sm"
                >
                  <span className="text-[#DCE7F5]">{check.label}</span>
                  <span className="font-mono text-[11px] px-2.5 py-0.5 rounded-full bg-white/10 text-[#2FE0D0] shrink-0">
                    {check.state}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function FaqSection() {
  return (
    <section id="faq" className="py-20 sm:py-28 bg-white">
      <div className="max-w-3xl mx-auto px-4 sm:px-8 space-y-10">
        <div className="text-center space-y-3">
          <p className="font-mono text-xs tracking-[0.12em] text-[#3F7CFF]">
            FAQ
          </p>
          <h2 className="font-display text-3xl sm:text-5xl font-semibold tracking-[-0.03em] text-[#0B1D3A]">
            Clear answers on how MediAI works
          </h2>
        </div>

        <div className="space-y-3">
          {LANDING_FAQ_ITEMS.map((item, idx) => (
            <details
              key={item.question}
              open={idx === 0}
              className="group rounded-2xl bg-[#F4F8FF]/70 border border-[#DCE7F5] p-5 sm:p-6 transition-colors open:bg-white open:border-[#3F7CFF]/40"
            >
              <summary className="font-display text-base sm:text-lg font-medium text-[#0B1D3A] cursor-pointer list-none flex items-center justify-between gap-4">
                <span>{item.question}</span>
                <ChevronDown
                  size={18}
                  strokeWidth={1.6}
                  className="text-[#3F7CFF] shrink-0 transition-transform duration-200 group-open:rotate-180"
                />
              </summary>
              <p className="text-sm text-[#4B5B7C] leading-relaxed mt-3">
                {item.answer}
              </p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
