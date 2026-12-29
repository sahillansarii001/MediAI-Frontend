"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion, useReducedMotion, AnimatePresence } from "framer-motion";
import {
  Activity,
  ArrowRight,
  Bell,
  Calendar,
  Check,
  CheckCircle2,
  FileCheck2,
  FileText,
  FolderHeart,
  Lock,
  MessageSquare,
  Minus,
  PhoneCall,
  ScanFace,
  ScanLine,
  ShieldCheck,
  Siren,
  Sparkles,
  Stethoscope,
  UserCheck,
  Video,
  X,
} from "lucide-react";

const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];

/* -------------------------------------------------------------------------- */
/* Section 4 — Emergency Scan (Nor.ma "One scan. Every screen." adapted)      */
/* -------------------------------------------------------------------------- */
export function NorMaEmergencyScanSection() {
  const prefersReducedMotion = useReducedMotion();

  return (
    <section
      id="emergency-scan"
      className="py-20 sm:py-28 px-[var(--hal-gut)] bg-white"
    >
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.65, ease: EASE_OUT }}
          className="lg:col-span-5 space-y-5"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FFF0F0] border border-[#FECACA] text-[12.5px] font-semibold text-[#DC2626]">
            <ScanFace className="w-3.5 h-3.5" />
            <span>Opt-in Emergency Identification</span>
          </div>

          <h2 className="font-[var(--font-display)] font-semibold text-[clamp(30px,3.8vw,48px)] leading-[1.08] tracking-[-0.03em] text-[#0b1d3a]">
            One scan. Critical context when seconds matter.
          </h2>

          <p className="text-[16px] leading-[1.6] text-[#4B5B7C]">
            Patients who opt in can enable Emergency Scan so authorized doctors and responders can surface essential Medical ID details — blood group, severe allergies, ongoing medications, and emergency contacts — even when a patient cannot speak.
          </p>

          <div className="space-y-2.5 pt-1">
            {[
              "Strictly opt-in: controlled from your Emergency Profile settings",
              "Surfaces blood group, allergies, chronic conditions & primary contact",
              "Pairs with Emergency SOS live location & ambulance dispatch",
            ].map((point) => (
              <div key={point} className="flex items-start gap-2.5 text-[14px] text-[#101B36]">
                <CheckCircle2 className="w-4 h-4 text-[#2855FF] shrink-0 mt-0.5" />
                <span>{point}</span>
              </div>
            ))}
          </div>

          <div className="pt-2 flex flex-wrap items-center gap-3">
            <Link
              href="/emergency-scan"
              className="group inline-flex items-center gap-2.5 min-h-[46px] px-6 rounded-full bg-[#2855FF] text-white text-[14.5px] font-medium hover:bg-[#1E44D9] transition-all duration-200 hover:-translate-y-0.5 shadow-[0_12px_24px_-10px_rgba(40,85,255,0.45)]"
            >
              <span>Open Emergency Scan</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
            </Link>
            <Link
              href="/patient/emergency"
              className="inline-flex items-center min-h-[46px] px-5 rounded-full border border-[#DCE7F5] text-[#0b1d3a] text-[14.5px] font-medium hover:bg-[#F4F8FF] transition-colors"
            >
              Emergency SOS Portal
            </Link>
          </div>
        </motion.div>

        {/* Realistic Emergency Scan + Responder Medical ID Preview */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.7, delay: 0.08, ease: EASE_OUT }}
          className="lg:col-span-7"
        >
          <div className="rounded-[28px] border border-[#DCE7F5] bg-[#F4F8FF] p-5 sm:p-8 shadow-[0_24px_60px_-26px_rgba(11,29,58,0.18)]">
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-5 items-stretch">
              {/* Left: Scanner viewport */}
              <div className="sm:col-span-5 rounded-2xl bg-[#0b1d3a] text-white p-5 flex flex-col justify-between relative overflow-hidden min-h-[260px]">
                <div className="flex items-center justify-between text-[11.5px] text-[#B8CCF5]">
                  <span className="inline-flex items-center gap-1.5 font-medium">
                    <span className="w-2 h-2 rounded-full bg-[#55D8F2]" />
                    Scanner Ready
                  </span>
                  <span className="font-mono">OPT-IN ID</span>
                </div>

                <div className="my-6 flex flex-col items-center justify-center relative">
                  <div className="w-28 h-28 rounded-2xl border-2 border-[#55D8F2]/60 flex items-center justify-center relative overflow-hidden bg-white/5">
                    <ScanFace className="w-12 h-12 text-[#EAF5FF]" strokeWidth={1.5} />
                    <motion.div
                      animate={prefersReducedMotion ? undefined : { y: [-44, 44, -44] }}
                      transition={{ duration: 3.2, repeat: Infinity, ease: "easeInOut" }}
                      className="absolute inset-x-2 h-[2px] bg-[#55D8F2] shadow-[0_0_12px_#55D8F2]"
                    />
                  </div>
                  <p className="mt-3 text-[12px] text-[#B8CCF5] text-center">
                    Protected biometric match for registered opt-in profiles
                  </p>
                </div>

                <div className="rounded-xl bg-white/10 border border-white/12 px-3 py-2 flex items-center justify-between text-[11.5px]">
                  <span className="text-[#DCE7F5]">Access mode</span>
                  <span className="font-semibold text-[#55D8F2]">Emergency Only</span>
                </div>
              </div>

              {/* Right: Responder Medical ID card */}
              <div className="sm:col-span-7 rounded-2xl bg-white border border-[#DCE7F5] p-5 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#DCE7F5]">
                    <div>
                      <p className="text-[11.5px] font-semibold text-[#2855FF]">Responder Medical ID</p>
                      <h3 className="text-[18px] font-semibold text-[#0b1d3a] mt-0.5">
                        Aarav Mehta
                      </h3>
                    </div>
                    <span className="px-3 py-1 rounded-lg bg-[#FFF0F0] border border-[#FECACA] text-[#DC2626] text-[13px] font-bold">
                      O+
                    </span>
                  </div>

                  <div className="mt-4 space-y-3">
                    <div className="rounded-xl bg-[#F8FAFF] border border-[#DCE7F5] p-3">
                      <p className="text-[11px] font-medium text-[#4B5B7C]">Severe Allergies</p>
                      <p className="text-[13.5px] font-semibold text-[#0b1d3a] mt-0.5">
                        Penicillin, Sulfa drugs
                      </p>
                    </div>
                    <div className="rounded-xl bg-[#F8FAFF] border border-[#DCE7F5] p-3">
                      <p className="text-[11px] font-medium text-[#4B5B7C]">Active Medications &amp; Conditions</p>
                      <p className="text-[13.5px] font-medium text-[#0b1d3a] mt-0.5">
                        Mild Asthma · Salbutamol inhaler PRN
                      </p>
                    </div>
                    <div className="rounded-xl bg-[#E7F5EF] border border-[#A7F3D0] p-3 flex items-center justify-between gap-2">
                      <div>
                        <p className="text-[11px] font-medium text-[#16865D]">Primary Emergency Contact</p>
                        <p className="text-[13.5px] font-semibold text-[#0b1d3a]">
                          Riya Mehta (Spouse)
                        </p>
                      </div>
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white text-[#16865D] text-[11.5px] font-semibold border border-[#A7F3D0]">
                        <PhoneCall className="w-3 h-3" />
                        Alert Ready
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* Section 5 — How It Works (Nor.ma 3-step progressive horizontal layout)     */
/* -------------------------------------------------------------------------- */
export function NorMaHowItWorksSection() {
  const prefersReducedMotion = useReducedMotion();

  const steps = [
    {
      num: "1",
      title: "Match & schedule",
      desc: "Find a verified specialist matched to your clinical needs and book chat, voice, or video.",
      preview: (
        <div className="mt-5 rounded-xl border border-[#DCE7F5] bg-[#F8FAFF] p-3.5 space-y-2.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-[#EEF4FF] text-[#2855FF] flex items-center justify-center text-[12px] font-semibold">
                PN
              </div>
              <div>
                <p className="text-[12.5px] font-semibold text-[#0b1d3a]">Dr. Priya Nair</p>
                <p className="text-[11px] text-[#4B5B7C]">General Physician</p>
              </div>
            </div>
            <span className="px-2 py-0.5 rounded-full bg-[#E7F5EF] text-[#16865D] text-[10.5px] font-semibold">
              Verified
            </span>
          </div>
          <div className="flex items-center gap-1.5 text-[11px]">
            <span className="px-2.5 py-1 rounded-lg bg-[#2855FF] text-white font-medium">Chat</span>
            <span className="px-2.5 py-1 rounded-lg bg-white border border-[#DCE7F5] text-[#4B5B7C]">Voice</span>
            <span className="px-2.5 py-1 rounded-lg bg-white border border-[#DCE7F5] text-[#4B5B7C]">Video</span>
          </div>
        </div>
      ),
    },
    {
      num: "2",
      title: "Consult in real time",
      desc: "Talk with your doctor over encrypted chat, voice, or video while sharing records and scans.",
      preview: (
        <div className="mt-5 rounded-xl border border-[#DCE7F5] bg-[#F8FAFF] p-3.5 space-y-2">
          <div className="rounded-lg bg-white border border-[#DCE7F5] px-3 py-2 text-[11.5px] text-[#101B36]">
            &ldquo;Uploaded my recent prescription and lab summary.&rdquo;
          </div>
          <div className="rounded-lg bg-[#2855FF] px-3 py-2 text-[11.5px] text-white ml-4">
            &ldquo;Reviewed — let&apos;s go over your follow-up plan.&rdquo;
          </div>
        </div>
      ),
    },
    {
      num: "3",
      title: "Doctor-verified report",
      desc: "AI summarizes the consultation into a structured draft. Your doctor reviews, prescribes if needed, and publishes.",
      preview: (
        <div className="mt-5 rounded-xl border border-[#DCE7F5] bg-[#F8FAFF] p-3.5 space-y-2">
          <div className="flex items-center justify-between text-[11.5px]">
            <span className="font-semibold text-[#0b1d3a]">Consultation Report</span>
            <span className="px-2 py-0.5 rounded-full bg-[#E7F5EF] text-[#16865D] text-[10.5px] font-semibold">
              Sent to Patient
            </span>
          </div>
          <div className="flex items-center gap-2 text-[11px] text-[#4B5B7C]">
            <FileCheck2 className="w-3.5 h-3.5 text-[#2855FF]" />
            <span>Signed by consulting physician</span>
          </div>
        </div>
      ),
    },
  ];

  return (
    <section
      id="how-it-works"
      className="py-20 sm:py-28 px-[var(--hal-gut)] bg-[#F4F8FF]/60 border-y border-[#DCE7F5]"
    >
      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.65, ease: EASE_OUT }}
          className="max-w-2xl mb-12 sm:mb-14"
        >
          <p className="text-[13px] font-semibold text-[#2855FF] mb-3">
            How it works
          </p>
          <h2 className="font-[var(--font-display)] font-semibold text-[clamp(30px,3.8vw,48px)] leading-[1.08] tracking-[-0.03em] text-[#0b1d3a]">
            Three clear steps from first message to verified care.
          </h2>
          <p className="mt-3 text-[16px] leading-[1.6] text-[#4B5B7C]">
            Every consultation stays connected — doctors review every AI-assisted summary before it reaches your health records.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {steps.map((step, idx) => (
            <motion.div
              key={step.num}
              initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.6, delay: idx * 0.08, ease: EASE_OUT }}
              className="rounded-2xl bg-white border border-[#DCE7F5] p-6 flex flex-col justify-between hover:border-[#2855FF]/35 hover:shadow-[0_18px_40px_-24px_rgba(40,85,255,0.28)] transition-all duration-300"
            >
              <div>
                <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-[#EEF4FF] border border-[#D4E2FF] text-[13px] font-mono font-semibold text-[#2855FF] mb-4">
                  {step.num}
                </span>
                <h3 className="text-[20px] font-semibold text-[#0b1d3a] tracking-[-0.015em]">
                  {step.title}
                </h3>
                <p className="mt-2 text-[14.5px] leading-[1.55] text-[#4B5B7C]">
                  {step.desc}
                </p>
              </div>
              {step.preview}
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* Section 6 — Core Features Hub (Nor.ma dark rounded interactive showcase)   */
/* -------------------------------------------------------------------------- */
const HUB_FEATURES = [
  {
    id: "chat",
    label: "Doctor Chat",
    icon: MessageSquare,
    title: "Real-time encrypted patient–doctor messaging",
    description:
      "Discuss concerns directly with verified physicians, share lab PDFs or prescription photos, and stay synced across devices with live Socket.IO delivery.",
    badge: "Live Consultation Room",
    highlights: ["Real-time typing & message delivery", "Attach health records & PDFs", "Persistent consultation timeline"],
  },
  {
    id: "video",
    label: "Voice & Video",
    icon: Video,
    title: "WebRTC voice and video consultations built right in",
    description:
      "Launch face-to-face video or voice calls directly inside the consultation room with automatic call reminders and zero external apps.",
    badge: "HD Audio & Video",
    highlights: ["In-browser WebRTC video & audio", "Automated pre-call reminders", "Seamless switch from chat to call"],
  },
  {
    id: "match",
    label: "AI Doctor Match",
    icon: Sparkles,
    title: "AI-based doctor recommendations tailored to your needs",
    description:
      "Describe what you need help with and MediAI ranks verified, active specialists by relevance, availability, and consultation mode.",
    badge: "Smart Triage Routing",
    highlights: ["Matches against verified doctor profiles", "Live availability & consultation fee visibility", "Direct booking in one flow"],
  },
  {
    id: "reports",
    label: "Report Review",
    icon: FileCheck2,
    title: "AI conversation summaries reviewed and signed by doctors",
    description:
      "When a consultation ends, AI structures observations, clinical assessment, and follow-up notes into a draft. The doctor reviews, edits, adds any prescription manually, and publishes.",
    badge: "Doctor-in-the-Loop",
    highlights: ["AI never auto-recommends medicines", "Doctor edits & approves before patient sees it", "Downloadable clinical PDF reports"],
  },
  {
    id: "ocr",
    label: "Prescription OCR",
    icon: ScanLine,
    title: "Scan printed or handwritten prescriptions in seconds",
    description:
      "Upload a prescription photo to extract medication names, dosages, and schedules cleanly into your digital health vault.",
    badge: "Vision OCR",
    highlights: ["Flags uncertain items for careful review", "Saves directly to Health Records", "Feeds Medicine Reminders"],
  },
  {
    id: "records",
    label: "Medical Records",
    icon: FolderHeart,
    title: "Centralized medical vault for reports, labs, and history",
    description:
      "Keep discharge summaries, diagnostic PDFs, allergies, and verified consultation reports organized and shareable with your consulting doctor.",
    badge: "Unified Health Vault",
    highlights: ["Role-protected access control", "Instant sharing during consultations", "Structured timeline view"],
  },
  {
    id: "reminders",
    label: "Medicine Reminders",
    icon: Bell,
    title: "Daily medication schedules that stay on track",
    description:
      "Turn active prescriptions into clear morning, afternoon, and evening reminders with one-tap dose check-ins.",
    badge: "Daily Adherence",
    highlights: ["Morning, afternoon & evening slots", "One-tap taken / missed tracking", "Synced to your patient portal"],
  },
  {
    id: "sos",
    label: "Emergency SOS",
    icon: Siren,
    title: "One-tap SOS alerting with ambulance & hospital support",
    description:
      "Notify nearby on-call doctors, alert your primary emergency contact, share optional GPS coordinates, or dial national emergency services immediately.",
    badge: "Rapid Response",
    highlights: ["Works with or without browser GPS", "Notifies nearby active doctors & admins", "Direct Responder Medical ID card"],
  },
] as const;

export function NorMaFeatureHubSection() {
  const prefersReducedMotion = useReducedMotion();
  const [activeId, setActiveId] = useState<(typeof HUB_FEATURES)[number]["id"]>("chat");
  const active = HUB_FEATURES.find((f) => f.id === activeId) ?? HUB_FEATURES[0];
  const ActiveIcon = active.icon;

  return (
    <section id="feature-hub" className="py-16 sm:py-24 px-[var(--hal-gut)] bg-white">
      <div className="max-w-7xl mx-auto rounded-[28px] bg-[#0b1d3a] text-white p-6 sm:p-10 lg:p-14 border border-[#1d2f4f] shadow-[0_32px_72px_-28px_rgba(11,29,58,0.45)]">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Left: Heading + Interactive Pill Tabs (Nor.ma style) */}
          <div className="lg:col-span-6 space-y-6">
            <div>
              <p className="text-[13px] font-semibold text-[#55D8F2] mb-2.5">
                Core Platform
              </p>
              <h2 className="font-[var(--font-display)] font-semibold text-[clamp(28px,3.6vw,46px)] leading-[1.08] tracking-[-0.03em] text-white">
                Everything lives in one calm clinical hub.
              </h2>
            </div>

            <div className="flex flex-wrap gap-2" role="tablist" aria-label="MediAI core features">
              {HUB_FEATURES.map((feat) => {
                const Icon = feat.icon;
                const isActive = feat.id === activeId;
                return (
                  <button
                    key={feat.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveId(feat.id)}
                    className={`inline-flex items-center gap-2 min-h-[40px] px-3.5 py-2 rounded-full text-[13px] font-medium transition-all duration-200 cursor-pointer ${
                      isActive
                        ? "bg-white text-[#0b1d3a] shadow-sm"
                        : "bg-white/10 text-[#DCE7F5] border border-white/12 hover:bg-white/18"
                    }`}
                  >
                    <Icon className={`w-3.5 h-3.5 ${isActive ? "text-[#2855FF]" : "text-[#55D8F2]"}`} />
                    <span>{feat.label}</span>
                  </button>
                );
              })}
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={active.id}
                initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReducedMotion ? undefined : { opacity: 0, y: -8 }}
                transition={{ duration: 0.28, ease: EASE_OUT }}
                className="pt-2 space-y-3"
              >
                <h3 className="text-[21px] sm:text-[23px] font-semibold text-white tracking-[-0.015em]">
                  {active.title}
                </h3>
                <p className="text-[15px] leading-[1.6] text-[#B8CCF5]">
                  {active.description}
                </p>
                <div className="pt-2 space-y-2">
                  {active.highlights.map((h) => (
                    <div key={h} className="flex items-center gap-2.5 text-[13.5px] text-[#EAF5FF]">
                      <Check className="w-4 h-4 text-[#55D8F2] shrink-0" />
                      <span>{h}</span>
                    </div>
                  ))}
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Right: Dynamic Interface Preview */}
          <div className="lg:col-span-6">
            <AnimatePresence mode="wait">
              <motion.div
                key={active.id}
                initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={prefersReducedMotion ? undefined : { opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.3, ease: EASE_OUT }}
                className="rounded-2xl bg-[#0e1f3d] border border-white/14 p-5 sm:p-6 shadow-2xl"
              >
                <div className="flex items-center justify-between pb-4 border-b border-white/12">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-[#2855FF] text-white flex items-center justify-center">
                      <ActiveIcon className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-[14px] font-semibold text-white">{active.label}</p>
                      <p className="text-[11.5px] text-[#55D8F2] font-mono">{active.badge}</p>
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-white/10 text-[11px] text-[#DCE7F5] font-medium">
                    MediAI Workspace
                  </span>
                </div>

                <div className="mt-5 space-y-3">
                  <div className="rounded-xl bg-white/6 border border-white/10 p-4">
                    <p className="text-[11.5px] font-mono text-[#55D8F2] uppercase tracking-wider">
                      Live Workflow Preview
                    </p>
                    <p className="mt-1.5 text-[14px] text-white font-medium">
                      {active.title}
                    </p>
                    <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {active.highlights.slice(0, 2).map((item) => (
                        <div
                          key={item}
                          className="rounded-lg bg-[#0b1d3a] border border-white/10 px-3 py-2.5 text-[12.5px] text-[#DCE7F5] flex items-center gap-2"
                        >
                          <span className="w-1.5 h-1.5 rounded-full bg-[#55D8F2] shrink-0" />
                          <span className="truncate">{item}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center justify-between rounded-xl bg-white px-4 py-3 text-[#0b1d3a]">
                    <div className="flex items-center gap-2.5">
                      <Stethoscope className="w-4 h-4 text-[#2855FF]" />
                      <span className="text-[13px] font-semibold">
                        Ready to try {active.label} in MediAI
                      </span>
                    </div>
                    <Link
                      href="/register"
                      className="inline-flex items-center gap-1 text-[13px] font-semibold text-[#2855FF] hover:text-[#1E44D9]"
                    >
                      <span>Open</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* Section 7 — Trust, Security & Comparison (Nor.ma table + MediAI security)  */
/* -------------------------------------------------------------------------- */
const COMPARE_ROWS = [
  {
    feature: "Live chat, voice & video with verified doctors",
    mediai: true,
    portals: "partial",
    paper: false,
  },
  {
    feature: "AI conversation summaries reviewed by doctors",
    mediai: true,
    portals: false,
    paper: false,
  },
  {
    feature: "Prescription OCR & daily medicine reminders",
    mediai: true,
    portals: false,
    paper: false,
  },
  {
    feature: "Opt-in Emergency Scan & SOS hospital alerts",
    mediai: true,
    portals: false,
    paper: false,
  },
  {
    feature: "Doctor-controlled prescriptions (no AI auto-prescribing)",
    mediai: true,
    portals: true,
    paper: true,
  },
] as const;

export function NorMaTrustCompareSection() {
  const prefersReducedMotion = useReducedMotion();

  const renderCell = (val: boolean | "partial", isPrimary = false) => {
    if (val === true) {
      return (
        <span
          className={`inline-flex items-center justify-center w-6 h-6 rounded-full ${
            isPrimary ? "bg-[#2855FF] text-white" : "bg-[#E7F5EF] text-[#16865D]"
          }`}
        >
          <Check className="w-3.5 h-3.5" />
        </span>
      );
    }
    if (val === "partial") {
      return <Minus className="w-4 h-4 text-[#4B5B7C] mx-auto" />;
    }
    return <X className="w-4 h-4 text-[#94A3B8] mx-auto" />;
  };

  return (
    <section
      id="trust"
      className="py-20 sm:py-28 px-[var(--hal-gut)] bg-[#F4F8FF]/60 border-y border-[#DCE7F5]"
    >
      <div className="max-w-7xl mx-auto space-y-16">
        {/* Trust & Privacy pillars (only real implemented protections) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
          <div className="lg:col-span-6 space-y-3">
            <p className="text-[13px] font-semibold text-[#2855FF]">
              Trust &amp; Privacy
            </p>
            <h2 className="font-[var(--font-display)] font-semibold text-[clamp(30px,3.8vw,48px)] leading-[1.08] tracking-[-0.03em] text-[#0b1d3a]">
              Built for clinical accountability and protected patient data.
            </h2>
          </div>
          <div className="lg:col-span-6">
            <p className="text-[15.5px] leading-[1.6] text-[#4B5B7C]">
              MediAI keeps humans in control of every clinical decision. AI assists with organizing context and matching specialists — never diagnosing or prescribing on its own.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[
            {
              icon: UserCheck,
              title: "Doctor-in-the-loop",
              desc: "Every consultation report stays in draft until a verified doctor reviews, edits, and approves it.",
            },
            {
              icon: Lock,
              title: "Role-based access",
              desc: "Strict JWT + httpOnly refresh-cookie sessions isolate patient, doctor, and hospital admin data.",
            },
            {
              icon: ShieldCheck,
              title: "Opt-in Emergency ID",
              desc: "Emergency Scan only surfaces critical responder data when the patient explicitly enables it.",
            },
            {
              icon: Activity,
              title: "Real-time clinical sync",
              desc: "Socket.IO keeps consultations, report approvals, and emergency alerts synchronized live.",
            },
          ].map((card, i) => {
            const Icon = card.icon;
            return (
              <motion.div
                key={card.title}
                initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.55, delay: i * 0.06, ease: EASE_OUT }}
                className="rounded-2xl bg-white border border-[#DCE7F5] p-5 space-y-3"
              >
                <div className="w-10 h-10 rounded-xl bg-[#EEF4FF] border border-[#D4E2FF] text-[#2855FF] flex items-center justify-center">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="text-[16.5px] font-semibold text-[#0b1d3a]">{card.title}</h3>
                <p className="text-[13.5px] leading-[1.55] text-[#4B5B7C]">{card.desc}</p>
              </motion.div>
            );
          })}
        </div>

        {/* Nor.ma-style comparison table */}
        <div>
          <h3 className="font-[var(--font-display)] font-semibold text-[24px] sm:text-[28px] text-[#0b1d3a] tracking-[-0.02em] mb-6">
            How MediAI compares
          </h3>
          <div className="rounded-2xl border border-[#DCE7F5] bg-white overflow-x-auto">
            <table className="w-full min-w-[600px] text-left border-collapse">
              <thead>
                <tr className="border-b border-[#DCE7F5]">
                  <th className="py-4 px-5 text-[13px] font-semibold text-[#4B5B7C]">
                    Clinical capability
                  </th>
                  <th className="py-4 px-5 text-[14px] font-semibold text-white bg-[#0b1d3a] text-center w-[150px]">
                    MediAI
                  </th>
                  <th className="py-4 px-5 text-[13px] font-semibold text-[#4B5B7C] text-center w-[160px]">
                    Clinic Portals
                  </th>
                  <th className="py-4 px-5 text-[13px] font-semibold text-[#4B5B7C] text-center w-[150px]">
                    Paper Records
                  </th>
                </tr>
              </thead>
              <tbody>
                {COMPARE_ROWS.map((row) => (
                  <tr key={row.feature} className="border-b border-[#DCE7F5] last:border-b-0">
                    <td className="py-4 px-5 text-[14px] font-medium text-[#101B36]">
                      {row.feature}
                    </td>
                    <td className="py-4 px-5 bg-[#0b1d3a] text-center">
                      {renderCell(row.mediai, true)}
                    </td>
                    <td className="py-4 px-5 text-center">
                      {renderCell(row.portals)}
                    </td>
                    <td className="py-4 px-5 text-center">
                      {renderCell(row.paper)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* Section 9 — Final CTA (Nor.ma dark closing showcase with callout pills)    */
/* -------------------------------------------------------------------------- */
export function NorMaFinalCtaSection() {
  const prefersReducedMotion = useReducedMotion();

  return (
    <section className="py-16 sm:py-24 px-[var(--hal-gut)] bg-white">
      <motion.div
        initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.25 }}
        transition={{ duration: 0.65, ease: EASE_OUT }}
        className="max-w-7xl mx-auto rounded-[28px] overflow-hidden bg-[#0b1d3a] text-white border border-[#1d2f4f] grid grid-cols-1 lg:grid-cols-12 items-center shadow-[0_32px_72px_-28px_rgba(11,29,58,0.45)]"
      >
        <div className="lg:col-span-6 p-7 sm:p-12 space-y-5">
          <p className="text-[13px] font-semibold text-[#55D8F2]">
            Ready when you need care
          </p>
          <h2 className="font-[var(--font-display)] font-semibold text-[clamp(30px,4vw,50px)] leading-[1.06] tracking-[-0.03em] text-white">
            One connected platform for everyday care and urgent moments.
          </h2>
          <p className="text-[15.5px] leading-[1.6] text-[#B8CCF5]">
            Create a patient or doctor account to start live consultations, manage verified medical records, and configure your opt-in Emergency ID.
          </p>
          <div className="pt-2 flex flex-wrap items-center gap-3">
            <Link
              href="/register"
              className="group inline-flex items-center gap-2.5 min-h-[48px] px-6 rounded-full bg-white text-[#0b1d3a] text-[14.5px] font-semibold hover:bg-[#EAF5FF] transition-all duration-200"
            >
              <span>Create free account</span>
              <ArrowRight className="w-4 h-4 text-[#2855FF] group-hover:translate-x-0.5 transition-transform" />
            </Link>
            <Link
              href="/emergency-scan"
              className="inline-flex items-center gap-2 min-h-[48px] px-5 rounded-full bg-white/10 border border-white/18 text-white text-[14.5px] font-medium hover:bg-white/18 transition-colors"
            >
              <Calendar className="w-4 h-4 text-[#55D8F2]" />
              <span>Emergency Scan</span>
            </Link>
          </div>
        </div>

        <div className="lg:col-span-6 relative min-h-[300px] sm:min-h-[360px] h-full">
          <Image
            src="/landing/ecosystem-installation-v4.jpg"
            alt="MediAI connected healthcare architecture"
            fill
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="object-cover"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(90deg, rgba(11,29,58,0.85) 0%, rgba(11,29,58,0.22) 55%, rgba(11,29,58,0.45) 100%)",
            }}
          />
          {/* Floating spec callout pills (Nor.ma final banner pattern) */}
          <div className="relative z-10 p-6 h-full flex flex-col justify-between min-h-[300px] sm:min-h-[360px]">
            <div className="flex flex-wrap gap-2 justify-end">
              <span className="px-3 py-1.5 rounded-full bg-[#0b1d3a]/80 backdrop-blur-md border border-white/15 text-[12px] font-medium text-[#EAF5FF]">
                Doctor-Verified Reports
              </span>
              <span className="px-3 py-1.5 rounded-full bg-[#0b1d3a]/80 backdrop-blur-md border border-white/15 text-[12px] font-medium text-[#EAF5FF]">
                Live Video &amp; Chat
              </span>
            </div>
            <div className="flex flex-wrap gap-2 justify-end">
              <span className="px-3 py-1.5 rounded-full bg-[#0b1d3a]/80 backdrop-blur-md border border-white/15 text-[12px] font-medium text-[#55D8F2]">
                Opt-In Emergency Scan
              </span>
              <span className="px-3 py-1.5 rounded-full bg-[#0b1d3a]/80 backdrop-blur-md border border-white/15 text-[12px] font-medium text-[#EAF5FF]">
                Prescription OCR
              </span>
            </div>
          </div>
        </div>
      </motion.div>
    </section>
  );
}

