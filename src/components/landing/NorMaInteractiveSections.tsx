"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion, useReducedMotion, AnimatePresence } from "framer-motion";
import {
  ArrowRight,
  CheckCircle2,
  Edit3,
  MessageSquare,
  Mic,
  Phone,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  Video,
} from "lucide-react";

const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];

const SYMPTOM_ROUTES = [
  {
    id: "cardio",
    chip: "Chest tightness & fatigue",
    specialty: "Cardiology",
    reason: "Matched based on exertional discomfort and cardiovascular history.",
    doctor: {
      name: "Dr. Priya Nair",
      credentials: "MD, DM Cardiology · 11 yrs exp",
      hospital: "MediAI Heart & Vascular Center",
      availability: "Available in 10 mins",
      modes: ["Video", "Voice", "Chat"],
      image: "/landing/doctor-priya-nair.jpg",
    },
  },
  {
    id: "neuro",
    chip: "Persistent migraine & aura",
    specialty: "Neurology",
    reason: "Matched for recurring headache patterns and visual sensitivity.",
    doctor: {
      name: "Dr. Arjun Mehta",
      credentials: "MD, DM Neurology · 9 yrs exp",
      hospital: "Apex Neuro & Spine Clinic",
      availability: "Next slot 15:30",
      modes: ["Video", "Chat"],
      image: "/landing/doctor-verification-review.jpg",
    },
  },
  {
    id: "general",
    chip: "Seasonal fever & cough",
    specialty: "General Medicine",
    reason: "Matched for acute upper respiratory symptoms requiring clinical review.",
    doctor: {
      name: "Dr. Rajesh Sharma",
      credentials: "MBBS, MD General Medicine · 14 yrs exp",
      hospital: "City Care Medical Center",
      availability: "Online now",
      modes: ["Chat", "Voice", "Video"],
      image: "/landing/patient-consultation.jpg",
    },
  },
] as const;

const CONSULT_MODES = [
  {
    id: "chat",
    label: "Chat",
    title: "Real-time clinical messaging",
    description:
      "Share symptoms, attach lab PDFs or prescription photos, and receive structured guidance from your doctor in real time.",
    icon: MessageSquare,
  },
  {
    id: "voice",
    label: "Voice Call",
    title: "Clear, low-latency voice consults",
    description:
      "Speak directly with your specialist from anywhere when you need fast clinical clarity without a camera.",
    icon: Phone,
  },
  {
    id: "video",
    label: "Video Call",
    title: "Face-to-face HD video visits",
    description:
      "High-definition WebRTC video consultations with your uploaded OCR records and vitals visible side-by-side.",
    icon: Video,
  },
] as const;

const REPORT_STAGES = [
  {
    step: "01",
    title: "Patient consultation",
    subtitle: "Chat, voice, or video session",
    description:
      "Patient and doctor discuss symptoms, history, and uploaded records inside an encrypted consultation room.",
    badge: "Live session",
    badgeTone: "bg-[#EEF4FF] text-[#1E44D9] border-[#D4E2FF]",
    previewTitle: "Consultation transcript captured",
    previewBody:
      "Patient reports 3 days of mild fever and dry cough. No chest pain or breathing difficulty noted.",
    statusText: "Recording clinical context",
  },
  {
    step: "02",
    title: "AI-assisted analysis",
    subtitle: "Structured draft observations",
    description:
      "MediAI organizes the conversation into Observations, Assessment, and Follow-up notes. AI never auto-prescribes medications.",
    badge: "Draft by AI",
    badgeTone: "bg-[#FFFBEB] text-[#B45309] border-[#FDE68A]",
    previewTitle: "AI Draft Observations",
    previewBody:
      "Main Complaint: Fever & cough (3 days). Negative findings: No chest pain, no shortness of breath. Awaiting physician review.",
    statusText: "Not yet visible to patient",
  },
  {
    step: "03",
    title: "Doctor reviews & edits",
    subtitle: "Clinical verification & prescription",
    description:
      "The attending doctor edits every field, adds any required prescription manually, and applies their verification sign-off.",
    badge: "Under Doctor Review",
    badgeTone: "bg-[#EEF4FF] text-[#2855FF] border-[#D4E2FF]",
    previewTitle: "Physician Verification",
    previewBody:
      "Dr. Rajesh Sharma reviewed clinical assessment, confirmed follow-up instructions, and added physician-approved prescription.",
    statusText: "Explicit MD sign-off required",
  },
  {
    step: "04",
    title: "Shared with patient",
    subtitle: "Verified report & PDF export",
    description:
      "Once approved, the verified Consultation Report appears instantly in the patient's Health Reports vault with PDF export.",
    badge: "Sent to Patient",
    badgeTone: "bg-[#E7F5EF] text-[#16865D] border-[#A7F3D0]",
    previewTitle: "Verified Consultation Report",
    previewBody:
      "Delivered in real time to Patient Health Reports with verified observations, assessment, negative findings, and doctor instructions.",
    statusText: "Verified & delivered",
  },
] as const;

export function NorMaInteractiveSections() {
  const prefersReducedMotion = useReducedMotion();
  const [selectedSymptom, setSelectedSymptom] = useState<(typeof SYMPTOM_ROUTES)[number]["id"]>("cardio");
  const [consultMode, setConsultMode] = useState<(typeof CONSULT_MODES)[number]["id"]>("video");
  const [reportStage, setReportStage] = useState(2);

  const activeRoute =
    SYMPTOM_ROUTES.find((s) => s.id === selectedSymptom) ?? SYMPTOM_ROUTES[0];
  const activeConsult =
    CONSULT_MODES.find((m) => m.id === consultMode) ?? CONSULT_MODES[2];
  const activeReport = REPORT_STAGES[reportStage] ?? REPORT_STAGES[0];

  return (
    <>
      {/* Section 3 — Find the right doctor */}
      <section id="find-doctor" className="py-20 sm:py-28 px-[var(--hal-gut)] bg-white">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.65, ease: EASE_OUT }}
            className="lg:col-span-6 space-y-6"
          >
            <p className="text-[13px] font-semibold text-[#2855FF]">
              AI-powered doctor recommendations
            </p>
            <h2 className="font-[var(--font-display)] font-semibold text-[clamp(30px,3.8vw,48px)] leading-[1.08] tracking-[-0.03em] text-[#0b1d3a]">
              Find the right specialist from your symptoms
            </h2>
            <p className="text-[16px] leading-[1.6] text-[#4B5B7C]">
              Describe how you feel in plain language. MediAI routes your concerns to verified specialists—helping you choose the right doctor without replacing medical judgment.
            </p>

            {/* Interactive Symptom Chips */}
            <div className="space-y-2.5">
              <p className="text-[12.5px] font-semibold text-[#4B5B7C]">
                Try a symptom query:
              </p>
              <div className="flex flex-wrap gap-2.5">
                {SYMPTOM_ROUTES.map((item) => {
                  const active = item.id === selectedSymptom;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setSelectedSymptom(item.id)}
                      className={`min-h-[44px] px-4 rounded-full text-[13.5px] font-medium border transition-all duration-200 cursor-pointer ${
                        active
                          ? "bg-[#0b1d3a] text-white border-[#0b1d3a] shadow-sm"
                          : "bg-[#F4F8FF] text-[#0b1d3a] border-[#DCE7F5] hover:border-[#2855FF]/40"
                      }`}
                    >
                      {item.chip}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="pt-2">
              <Link
                href="/patient/doctor-recommendation"
                className="inline-flex items-center gap-2 text-[14.5px] font-semibold text-[#2855FF] hover:text-[#1E44D9] transition-colors"
              >
                <span>Open Doctor Recommendation</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </motion.div>

          {/* Realistic Specialist Match Interface Preview */}
          <div className="lg:col-span-6">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeRoute.id}
                initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReducedMotion ? undefined : { opacity: 0, y: -8 }}
                transition={{ duration: 0.3, ease: EASE_OUT }}
                className="rounded-[28px] border border-[#DCE7F5] bg-[#F4F8FF]/70 p-5 sm:p-7 space-y-5"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-[#DCE7F5] text-[12.5px] font-semibold text-[#2855FF]">
                    <Sparkles className="w-3.5 h-3.5" />
                    Recommended Specialty: {activeRoute.specialty}
                  </div>
                  <span className="text-[12px] text-[#4B5B7C]">Verified MD</span>
                </div>

                <p className="text-[14px] text-[#4B5B7C] leading-[1.55]">
                  {activeRoute.reason}
                </p>

                <div className="rounded-2xl bg-white border border-[#DCE7F5] p-4 sm:p-5 flex flex-col sm:flex-row gap-4 items-start sm:items-center shadow-[0_14px_32px_-20px_rgba(11,29,58,0.18)]">
                  <div className="relative w-20 h-20 rounded-2xl overflow-hidden border border-[#DCE7F5] shrink-0">
                    <Image
                      src={activeRoute.doctor.image}
                      alt={activeRoute.doctor.name}
                      fill
                      sizes="80px"
                      className="object-cover"
                    />
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="text-[17px] font-semibold text-[#0b1d3a]">
                        {activeRoute.doctor.name}
                      </h3>
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#E7F5EF] text-[#16865D] text-[11px] font-semibold">
                        <ShieldCheck className="w-3 h-3" />
                        Verified
                      </span>
                    </div>
                    <p className="text-[13px] text-[#4B5B7C] mt-0.5">
                      {activeRoute.doctor.credentials}
                    </p>
                    <p className="text-[12.5px] text-[#4B5B7C] mt-0.5">
                      {activeRoute.doctor.hospital} · {activeRoute.doctor.availability}
                    </p>

                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        {activeRoute.doctor.modes.map((mode) => (
                          <span
                            key={mode}
                            className="px-2.5 py-0.5 rounded-full bg-[#F4F8FF] border border-[#DCE7F5] text-[11.5px] font-medium text-[#0b1d3a]"
                          >
                            {mode}
                          </span>
                        ))}
                      </div>
                      <Link
                        href="/register?role=patient"
                        className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#2855FF] hover:underline"
                      >
                        Book visit <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </section>

      {/* Section 4 — Consult your way */}
      <section
        id="consultations"
        className="py-20 sm:py-28 px-[var(--hal-gut)] bg-[#F4F8FF]/60 border-y border-[#DCE7F5]"
      >
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
            <div className="max-w-2xl">
              <p className="text-[13px] font-semibold text-[#2855FF] mb-3">
                Consult your way
              </p>
              <h2 className="font-[var(--font-display)] font-semibold text-[clamp(30px,3.8vw,48px)] leading-[1.08] tracking-[-0.03em] text-[#0b1d3a]">
                Chat, voice, or HD video — built for real clinical care
              </h2>
            </div>

            {/* 3-Mode Pill Switcher */}
            <div
              role="tablist"
              aria-label="Consultation modes"
              className="inline-flex p-1.5 rounded-full bg-white border border-[#DCE7F5] self-start"
            >
              {CONSULT_MODES.map((m) => {
                const Icon = m.icon;
                const active = m.id === consultMode;
                return (
                  <button
                    key={m.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setConsultMode(m.id)}
                    className={`inline-flex items-center gap-2 min-h-[42px] px-4 sm:px-5 rounded-full text-[13.5px] font-medium transition-all cursor-pointer ${
                      active
                        ? "bg-[#2855FF] text-white shadow-sm"
                        : "text-[#4B5B7C] hover:text-[#0b1d3a]"
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{m.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-5 space-y-4">
              <h3 className="font-[var(--font-display)] text-[26px] font-semibold text-[#0b1d3a] tracking-[-0.02em]">
                {activeConsult.title}
              </h3>
              <p className="text-[16px] leading-[1.6] text-[#4B5B7C]">
                {activeConsult.description}
              </p>
              <div className="pt-2 space-y-2.5 text-[14px] text-[#0b1d3a]">
                <div className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-[#16865D] shrink-0" />
                  <span>Synced in real time via Socket.IO &amp; WebRTC</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-[#16865D] shrink-0" />
                  <span>Patient OCR records attached right inside the session</span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7">
              <AnimatePresence mode="wait">
                {consultMode === "chat" && (
                  <motion.div
                    key="chat"
                    initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={prefersReducedMotion ? undefined : { opacity: 0, y: -8 }}
                    transition={{ duration: 0.28, ease: EASE_OUT }}
                    className="rounded-[28px] bg-white border border-[#DCE7F5] p-5 sm:p-6 shadow-[0_24px_48px_-24px_rgba(11,29,58,0.16)] space-y-4"
                  >
                    <div className="flex items-center justify-between pb-3 border-b border-[#DCE7F5]">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-[#EEF4FF] text-[#2855FF] flex items-center justify-center">
                          <Stethoscope className="w-4 h-4" />
                        </div>
                        <div>
                          <p className="text-[14px] font-semibold text-[#0b1d3a]">Dr. Rajesh Sharma</p>
                          <p className="text-[12px] text-[#16865D]">Online · Encrypted chat</p>
                        </div>
                      </div>
                      <span className="text-[12px] font-mono text-[#4B5B7C]">14:32</span>
                    </div>

                    <div className="space-y-3 text-[13.5px]">
                      <div className="ml-auto max-w-[80%] rounded-2xl rounded-br-sm bg-[#2855FF] text-white px-4 py-2.5">
                        I have had a mild fever and dry cough since Tuesday evening.
                      </div>
                      <div className="mr-auto max-w-[80%] rounded-2xl rounded-bl-sm bg-[#F4F8FF] border border-[#DCE7F5] text-[#0b1d3a] px-4 py-2.5">
                        Thank you for sharing. Are you experiencing any chest tightness or shortness of breath?
                      </div>
                      <div className="ml-auto max-w-[75%] rounded-2xl rounded-br-sm bg-[#2855FF] text-white px-4 py-2.5">
                        No chest pain or breathing trouble. Uploaded my recent CBC report.
                      </div>
                    </div>
                  </motion.div>
                )}

                {consultMode === "voice" && (
                  <motion.div
                    key="voice"
                    initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={prefersReducedMotion ? undefined : { opacity: 0, y: -8 }}
                    transition={{ duration: 0.28, ease: EASE_OUT }}
                    className="rounded-[28px] bg-[#0b1d3a] text-white border border-[#1d2f4f] p-7 sm:p-10 flex flex-col items-center justify-center text-center space-y-6 min-h-[290px]"
                  >
                    <div className="w-16 h-16 rounded-full bg-[#2855FF]/20 border border-[#55D8F2]/40 flex items-center justify-center">
                      <Mic className="w-7 h-7 text-[#55D8F2]" />
                    </div>
                    <div>
                      <p className="text-[18px] font-semibold">Dr. Priya Nair · Voice Consultation</p>
                      <p className="text-[13px] font-mono text-[#55D8F2] mt-1">04:18 · HD Audio Connected</p>
                    </div>
                    <div className="flex items-center gap-1.5 h-10" aria-hidden="true">
                      {[16, 28, 36, 22, 34, 20, 30, 18, 26, 14].map((h, i) => (
                        <motion.span
                          key={i}
                          animate={
                            prefersReducedMotion
                              ? undefined
                              : { scaleY: [0.45, 1, 0.55] }
                          }
                          transition={{
                            duration: 1.1,
                            repeat: Infinity,
                            delay: i * 0.08,
                            ease: "easeInOut",
                          }}
                          style={{ height: `${h}px` }}
                          className="w-1.5 rounded-full bg-[#55D8F2]"
                        />
                      ))}
                    </div>
                  </motion.div>
                )}

                {consultMode === "video" && (
                  <motion.div
                    key="video"
                    initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={prefersReducedMotion ? undefined : { opacity: 0, y: -8 }}
                    transition={{ duration: 0.28, ease: EASE_OUT }}
                    className="relative rounded-[28px] overflow-hidden border border-[#DCE7F5] bg-[#0b1d3a] aspect-[16/10] shadow-[0_24px_48px_-24px_rgba(11,29,58,0.22)]"
                  >
                    <Image
                      src="/landing/patient-consultation.jpg"
                      alt="Live HD video consultation between patient and doctor"
                      fill
                      sizes="(max-width: 1024px) 100vw, 58vw"
                      className="object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0b1d3a]/75 via-transparent to-transparent" />
                    <div className="absolute top-4 left-4 inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#0b1d3a]/80 backdrop-blur-md text-white text-[12px] font-medium border border-white/15">
                      <span className="w-2 h-2 rounded-full bg-[#16865D]" />
                      WebRTC HD · 12:40
                    </div>
                    <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between gap-3">
                      <div className="text-white">
                        <p className="text-[14px] font-semibold">Dr. Priya Nair</p>
                        <p className="text-[12px] text-white/75">Cardiology Consultation</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="w-10 h-10 rounded-full bg-white/15 backdrop-blur-md flex items-center justify-center text-white">
                          <Mic className="w-4 h-4" />
                        </span>
                        <span className="w-10 h-10 rounded-full bg-white/15 backdrop-blur-md flex items-center justify-center text-white">
                          <Video className="w-4 h-4" />
                        </span>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </section>

      {/* Section 5 — Intelligent consultation reports */}
      <section id="workflow" className="py-20 sm:py-28 px-[var(--hal-gut)] bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="max-w-2xl mb-12">
            <p className="text-[13px] font-semibold text-[#2855FF] mb-3">
              Intelligent consultation reports
            </p>
            <h2 className="font-[var(--font-display)] font-semibold text-[clamp(30px,3.8vw,48px)] leading-[1.08] tracking-[-0.03em] text-[#0b1d3a]">
              AI drafts the notes. Your doctor verifies every word.
            </h2>
            <p className="mt-4 text-[16px] leading-[1.6] text-[#4B5B7C]">
              Consultation reports stay in draft until the attending doctor reviews, edits, writes any prescription, and explicitly approves sharing with the patient.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* 4-Stage Pipeline */}
            <div className="lg:col-span-6 space-y-3">
              {REPORT_STAGES.map((stage, idx) => {
                const active = idx === reportStage;
                return (
                  <button
                    key={stage.step}
                    type="button"
                    onClick={() => setReportStage(idx)}
                    className={`w-full text-left rounded-2xl p-4 sm:p-5 border transition-all cursor-pointer ${
                      active
                        ? "bg-[#F4F8FF] border-[#2855FF]/40 shadow-xs"
                        : "bg-white border-[#DCE7F5] hover:border-[#2855FF]/25"
                    }`}
                  >
                    <div className="flex items-start gap-4">
                      <span
                        className={`w-9 h-9 rounded-xl font-mono text-[13px] font-semibold flex items-center justify-center shrink-0 ${
                          active
                            ? "bg-[#2855FF] text-white"
                            : "bg-[#F4F8FF] text-[#4B5B7C] border border-[#DCE7F5]"
                        }`}
                      >
                        {stage.step}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2 flex-wrap">
                          <h3 className="text-[16px] font-semibold text-[#0b1d3a]">
                            {stage.title}
                          </h3>
                          <span className="text-[12px] text-[#4B5B7C]">{stage.subtitle}</span>
                        </div>
                        <p className="text-[13.5px] text-[#4B5B7C] mt-1 leading-[1.55]">
                          {stage.description}
                        </p>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Live Report State Preview */}
            <div className="lg:col-span-6">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeReport.step}
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={prefersReducedMotion ? undefined : { opacity: 0, y: -8 }}
                  transition={{ duration: 0.28, ease: EASE_OUT }}
                  className="rounded-[28px] border border-[#DCE7F5] bg-[#F4F8FF]/60 p-6 sm:p-8 space-y-5"
                >
                  <div className="flex items-center justify-between gap-3 flex-wrap">
                    <span className="text-[12px] font-mono text-[#4B5B7C]">
                      Stage {activeReport.step} / 04
                    </span>
                    <span
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-[12px] font-semibold ${activeReport.badgeTone}`}
                    >
                      {activeReport.badge}
                    </span>
                  </div>

                  <div className="rounded-2xl bg-white border border-[#DCE7F5] p-5 space-y-3">
                    <div className="flex items-center gap-2 text-[#0b1d3a]">
                      <Edit3 className="w-4 h-4 text-[#2855FF]" />
                      <h4 className="text-[16px] font-semibold">{activeReport.previewTitle}</h4>
                    </div>
                    <p className="text-[14px] leading-[1.6] text-[#4B5B7C]">
                      {activeReport.previewBody}
                    </p>
                    <div className="pt-3 border-t border-[#DCE7F5] flex items-center justify-between text-[12.5px]">
                      <span className="text-[#4B5B7C]">Prescription control</span>
                      <span className="font-semibold text-[#0b1d3a]">Doctor-entered only</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-[13px] text-[#4B5B7C]">
                    <span>{activeReport.statusText}</span>
                    <span className="font-medium text-[#2855FF]">Real-time sync</span>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

