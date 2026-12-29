"use client";

import { useState } from "react";
import Link from "next/link";
import { motion, useReducedMotion, AnimatePresence } from "framer-motion";
import {
  AlertCircle,
  ArrowRight,
  Bell,
  Check,
  Clock,
  FileScan,
  FileText,
  Pill,
  ScanFace,
  ShieldAlert,
  Upload,
} from "lucide-react";

const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];

const OCR_DOCS = [
  {
    id: "prescription",
    label: "Prescription Scan",
    fileName: "rx-cardiology-march.jpg",
    doctor: "Dr. Priya Nair · MD Cardiology",
    fields: [
      { key: "Medication", value: "Atorvastatin 10 mg" },
      { key: "Schedule", value: "Once daily · 20:00" },
      { key: "Duration", value: "30 days" },
      { key: "Status", value: "Parsed & ready for reminders" },
    ],
  },
  {
    id: "lab",
    label: "Lab Report",
    fileName: "cbc-lipid-panel.pdf",
    doctor: "City Diagnostics · Verified Lab",
    fields: [
      { key: "Hemoglobin", value: "14.2 g/dL (Normal)" },
      { key: "Total Cholesterol", value: "178 mg/dL" },
      { key: "Fasting Glucose", value: "92 mg/dL" },
      { key: "Status", value: "Indexed for doctor review" },
    ],
  },
] as const;

const INITIAL_REMINDERS = [
  { id: "am", time: "08:00", med: "Vitamin D3 · 1000 IU", note: "After breakfast", taken: true },
  { id: "pm", time: "14:00", med: "Metformin · 500 mg", note: "With lunch", taken: false },
  { id: "eve", time: "20:00", med: "Atorvastatin · 10 mg", note: "Before sleep", taken: false },
];

export function NorMaCareToolsSections({ onOpenSos }: { onOpenSos: () => void }) {
  const prefersReducedMotion = useReducedMotion();
  const [docTab, setDocTab] = useState<"prescription" | "lab">("prescription");
  const [reminders, setReminders] = useState(INITIAL_REMINDERS);

  const activeDoc = OCR_DOCS.find((d) => d.id === docTab) ?? OCR_DOCS[0];
  const takenCount = reminders.filter((r) => r.taken).length;

  const toggleReminder = (id: string) => {
    setReminders((prev) =>
      prev.map((item) => (item.id === id ? { ...item, taken: !item.taken } : item)),
    );
  };

  return (
    <>
      {/* Section 6 — Your medical records, organized */}
      <section
        id="records"
        className="py-20 sm:py-28 px-[var(--hal-gut)] bg-[#F4F8FF]/60 border-y border-[#DCE7F5]"
      >
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          <div className="lg:col-span-6 order-2 lg:order-1">
            <div className="rounded-[28px] bg-white border border-[#DCE7F5] p-5 sm:p-7 shadow-[0_24px_48px_-24px_rgba(11,29,58,0.16)] space-y-5">
              <div className="flex items-center justify-between gap-3 flex-wrap">
                <div className="inline-flex p-1 rounded-full bg-[#F4F8FF] border border-[#DCE7F5]">
                  {OCR_DOCS.map((doc) => {
                    const active = doc.id === docTab;
                    return (
                      <button
                        key={doc.id}
                        type="button"
                        onClick={() => setDocTab(doc.id)}
                        className={`min-h-[38px] px-4 rounded-full text-[13px] font-medium transition-all cursor-pointer ${
                          active
                            ? "bg-[#2855FF] text-white"
                            : "text-[#4B5B7C] hover:text-[#0b1d3a]"
                        }`}
                      >
                        {doc.label}
                      </button>
                    );
                  })}
                </div>
                <span className="inline-flex items-center gap-1.5 text-[12px] font-mono text-[#16865D]">
                  <FileScan className="w-3.5 h-3.5" />
                  OCR extracted
                </span>
              </div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={activeDoc.id}
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={prefersReducedMotion ? undefined : { opacity: 0, y: -6 }}
                  transition={{ duration: 0.25, ease: EASE_OUT }}
                  className="space-y-4"
                >
                  <div className="rounded-2xl bg-[#F4F8FF] border border-[#DCE7F5] p-4 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-10 h-10 rounded-xl bg-white border border-[#DCE7F5] flex items-center justify-center text-[#2855FF] shrink-0">
                        <FileText className="w-5 h-5" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-[14px] font-semibold text-[#0b1d3a] truncate">
                          {activeDoc.fileName}
                        </p>
                        <p className="text-[12px] text-[#4B5B7C] truncate">{activeDoc.doctor}</p>
                      </div>
                    </div>
                    <Upload className="w-4 h-4 text-[#4B5B7C] shrink-0" />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {activeDoc.fields.map((f) => (
                      <div
                        key={f.key}
                        className="rounded-xl border border-[#DCE7F5] bg-white p-3.5"
                      >
                        <p className="text-[11.5px] font-medium text-[#4B5B7C]">{f.key}</p>
                        <p className="text-[14px] font-semibold text-[#0b1d3a] mt-0.5">
                          {f.value}
                        </p>
                      </div>
                    ))}
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>

          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.65, ease: EASE_OUT }}
            className="lg:col-span-6 order-1 lg:order-2 space-y-5"
          >
            <p className="text-[13px] font-semibold text-[#2855FF]">
              Your medical records, organized
            </p>
            <h2 className="font-[var(--font-display)] font-semibold text-[clamp(30px,3.8vw,48px)] leading-[1.08] tracking-[-0.03em] text-[#0b1d3a]">
              Upload prescriptions once. Access structured records anywhere.
            </h2>
            <p className="text-[16px] leading-[1.6] text-[#4B5B7C]">
              Store lab PDFs, discharge summaries, and handwritten or printed prescriptions in one secure vault. Built-in OCR extracts structured details so doctors review your context in seconds.
            </p>
            <div className="pt-1 flex flex-wrap gap-4">
              <Link
                href="/patient/prescription-ocr"
                className="inline-flex items-center gap-2 text-[14.5px] font-semibold text-[#2855FF] hover:text-[#1E44D9]"
              >
                <span>Try Prescription OCR</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/patient/records"
                className="inline-flex items-center gap-2 text-[14.5px] font-semibold text-[#0b1d3a] hover:text-[#2855FF]"
              >
                <span>Open Health Records</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Section 7 — Never miss your medication */}
      <section id="reminders" className="py-20 sm:py-28 px-[var(--hal-gut)] bg-white">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.65, ease: EASE_OUT }}
            className="lg:col-span-6 space-y-5"
          >
            <p className="text-[13px] font-semibold text-[#2855FF]">
              Never miss your medication
            </p>
            <h2 className="font-[var(--font-display)] font-semibold text-[clamp(30px,3.8vw,48px)] leading-[1.08] tracking-[-0.03em] text-[#0b1d3a]">
              Simple daily reminders that keep every dose on schedule
            </h2>
            <p className="text-[16px] leading-[1.6] text-[#4B5B7C]">
              Turn verified prescriptions into calm, timely daily check-ins. Track morning, afternoon, and evening doses with one tap.
            </p>
            <div className="pt-1">
              <Link
                href="/patient/reminders"
                className="inline-flex items-center gap-2 text-[14.5px] font-semibold text-[#2855FF] hover:text-[#1E44D9]"
              >
                <span>Explore Medicine Reminders</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </motion.div>

          <div className="lg:col-span-6">
            <div className="rounded-[28px] border border-[#DCE7F5] bg-[#F4F8FF]/60 p-5 sm:p-7 space-y-4">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-[#EEF4FF] text-[#2855FF] flex items-center justify-center">
                    <Bell className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-[14.5px] font-semibold text-[#0b1d3a]">Today&apos;s Schedule</p>
                    <p className="text-[12px] text-[#4B5B7C]">Click any dose to mark taken</p>
                  </div>
                </div>
                <span className="px-3 py-1 rounded-full bg-white border border-[#DCE7F5] text-[12.5px] font-mono font-semibold text-[#0b1d3a]">
                  {takenCount}/{reminders.length} taken
                </span>
              </div>

              <div className="space-y-2.5">
                {reminders.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => toggleReminder(item.id)}
                    className={`w-full text-left rounded-2xl p-4 border flex items-center justify-between gap-3 transition-all cursor-pointer ${
                      item.taken
                        ? "bg-white border-[#16865D]/35"
                        : "bg-white border-[#DCE7F5] hover:border-[#2855FF]/35"
                    }`}
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div
                        className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                          item.taken
                            ? "bg-[#E7F5EF] text-[#16865D]"
                            : "bg-[#F4F8FF] text-[#2855FF]"
                        }`}
                      >
                        <Pill className="w-4.5 h-4.5" />
                      </div>
                      <div className="min-w-0">
                        <p
                          className={`text-[14.5px] font-semibold truncate ${
                            item.taken ? "text-[#4B5B7C] line-through" : "text-[#0b1d3a]"
                          }`}
                        >
                          {item.med}
                        </p>
                        <p className="text-[12.5px] text-[#4B5B7C] flex items-center gap-1.5 mt-0.5">
                          <Clock className="w-3.5 h-3.5" />
                          <span>{item.time} · {item.note}</span>
                        </p>
                      </div>
                    </div>

                    <span
                      className={`w-7 h-7 rounded-full border flex items-center justify-center shrink-0 transition-colors ${
                        item.taken
                          ? "bg-[#16865D] border-[#16865D] text-white"
                          : "border-[#DCE7F5] bg-[#F4F8FF] text-transparent"
                      }`}
                    >
                      <Check className="w-4 h-4" />
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 8 — Emergency assistance */}
      <section
        id="emergency"
        className="py-20 sm:py-28 px-[var(--hal-gut)] bg-[#F4F8FF]/60 border-y border-[#DCE7F5]"
      >
        <div className="max-w-7xl mx-auto">
          <div className="max-w-2xl mb-12">
            <p className="text-[13px] font-semibold text-[#DC2626] mb-3">
              Emergency assistance
            </p>
            <h2 className="font-[var(--font-display)] font-semibold text-[clamp(30px,3.8vw,48px)] leading-[1.08] tracking-[-0.03em] text-[#0b1d3a]">
              Immediate SOS &amp; Emergency Scanner when seconds count
            </h2>
            <p className="mt-4 text-[16px] leading-[1.6] text-[#4B5B7C]">
              Alert nearby on-call doctors, notify emergency contacts, or let responders retrieve critical Medical ID details rapidly.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Emergency SOS */}
            <div className="rounded-[28px] bg-white border border-[#DCE7F5] border-t-4 border-t-[#FF4545] p-7 sm:p-8 flex flex-col justify-between gap-6 shadow-[0_18px_40px_-24px_rgba(11,29,58,0.14)]">
              <div className="space-y-3">
                <div className="w-12 h-12 rounded-2xl bg-[#FFF0F0] border border-[#FECACA] text-[#DC2626] flex items-center justify-center">
                  <ShieldAlert className="w-6 h-6" />
                </div>
                <h3 className="text-[22px] font-semibold text-[#0b1d3a] tracking-[-0.015em]">
                  Emergency SOS Dispatch
                </h3>
                <p className="text-[15px] leading-[1.6] text-[#4B5B7C]">
                  Trigger a one-tap SOS alert even without logging in. Shares emergency details and coordinates with on-call medical responders.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={onOpenSos}
                  className="inline-flex items-center gap-2 min-h-[46px] px-5 rounded-full bg-[#DC2626] text-white text-[14.5px] font-semibold hover:bg-[#B91C1C] transition-colors cursor-pointer"
                >
                  <AlertCircle className="w-4 h-4" />
                  <span>Open Guest SOS</span>
                </button>
                <Link
                  href="/patient/emergency"
                  className="inline-flex items-center gap-1.5 min-h-[46px] px-4 text-[14px] font-semibold text-[#0b1d3a] hover:text-[#2855FF]"
                >
                  <span>Patient SOS Panel</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>

            {/* Emergency Scanner */}
            <div className="rounded-[28px] bg-white border border-[#DCE7F5] border-t-4 border-t-[#2855FF] p-7 sm:p-8 flex flex-col justify-between gap-6 shadow-[0_18px_40px_-24px_rgba(11,29,58,0.14)]">
              <div className="space-y-3">
                <div className="w-12 h-12 rounded-2xl bg-[#EEF4FF] border border-[#D4E2FF] text-[#2855FF] flex items-center justify-center">
                  <ScanFace className="w-6 h-6" />
                </div>
                <h3 className="text-[22px] font-semibold text-[#0b1d3a] tracking-[-0.015em]">
                  Emergency Medical ID Scanner
                </h3>
                <p className="text-[15px] leading-[1.6] text-[#4B5B7C]">
                  Authorized emergency responders can scan and surface blood group, severe allergies, and emergency contacts in critical moments.
                </p>
              </div>

              <div>
                <Link
                  href="/emergency-scan"
                  className="inline-flex items-center gap-2 min-h-[46px] px-5 rounded-full bg-[#2855FF] text-white text-[14.5px] font-semibold hover:bg-[#1E44D9] transition-colors"
                >
                  <ScanFace className="w-4 h-4" />
                  <span>Launch Emergency Scanner</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 9 — Final CTA */}
      <section className="py-20 sm:py-24 px-[var(--hal-gut)] bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="rounded-[32px] bg-[#0b1d3a] text-white p-8 sm:p-12 lg:p-16 flex flex-col lg:flex-row lg:items-center justify-between gap-8 border border-[#1d2f4f]">
            <div className="max-w-2xl space-y-4">
              <p className="text-[13px] font-semibold text-[#55D8F2]">
                Start with MediAI
              </p>
              <h2 className="font-[var(--font-display)] font-semibold text-[clamp(30px,4vw,50px)] leading-[1.06] tracking-[-0.03em]">
                Healthcare built for clarity, speed, and clinical trust.
              </h2>
              <p className="text-[16px] leading-[1.6] text-white/75">
                Join patients and verified doctors using MediAI for live consultations, organized medical records, and dependable care coordination.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3.5 shrink-0">
              <Link
                href="/register"
                className="inline-flex items-center gap-2.5 min-h-[48px] px-6 rounded-full bg-[#2855FF] text-white text-[15px] font-semibold hover:bg-[#1E44D9] transition-colors"
              >
                <span>Create Free Account</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/login"
                className="inline-flex items-center justify-center min-h-[48px] px-6 rounded-full bg-white/10 border border-white/20 text-white text-[15px] font-medium hover:bg-white/15 transition-colors"
              >
                Sign In
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

