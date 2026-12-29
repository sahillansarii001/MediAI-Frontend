"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Activity,
  ArrowRight,
  Bell,
  Check,
  Clock,
  FileText,
  Menu,
  MessageSquare,
  Minus,
  Phone,
  Plus,
  ScanLine,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  Video,
  X,
} from "lucide-react";

const FEATURE_TABS = [
  {
    id: "triage",
    label: "AI Triage",
    icon: Sparkles,
    headline: "Describe symptoms once. Get structured clarity.",
    description:
      "MediAI organizes your complaint, duration, severity, and red-flag checks into a clean clinical brief before you even enter a room.",
    previewTitle: "Clinical Triage Brief",
    previewItems: [
      { k: "Main complaint", v: "Fever & persistent cough" },
      { k: "Severity check", v: "Moderate · No chest pain" },
      { k: "Suggested specialty", v: "General Physician" },
    ],
  },
  {
    id: "chat",
    label: "Doctor Chat",
    icon: MessageSquare,
    headline: "Real-time consultation with verified physicians.",
    description:
      "Message verified doctors directly with live typing, instant attachment sharing, and zero inbox clutter.",
    previewTitle: "Live Consultation Room",
    previewItems: [
      { k: "Physician", v: "Dr. Rajesh Sharma · Verified" },
      { k: "Status", v: "Online · Real-time Socket" },
      { k: "Turnaround", v: "Under 2 minutes" },
    ],
  },
  {
    id: "ocr",
    label: "Rx Scanner",
    icon: ScanLine,
    headline: "Scan any handwritten prescription in seconds.",
    description:
      "Upload a prescription photo and extract medication names, dosages, and schedules into clean reminder cards.",
    previewTitle: "OCR Medication Vault",
    previewItems: [
      { k: "Extracted items", v: "3 structured doses" },
      { k: "Clarity check", v: "Uncertain items flagged" },
      { k: "Sync", v: "Added to Medicine Reminders" },
    ],
  },
  {
    id: "video",
    label: "Video Care",
    icon: Video,
    headline: "Face-to-face HD care from anywhere.",
    description:
      "Switch from chat to crystal-clear WebRTC voice or video consultations with automatic clinical report drafting.",
    previewTitle: "HD Telemedicine",
    previewItems: [
      { k: "Modes", v: "Chat · Voice · Video" },
      { k: "Recording", v: "Encrypted peer-to-peer" },
      { k: "Follow-up", v: "Auto-scheduled reminders" },
    ],
  },
  {
    id: "reports",
    label: "Reports",
    icon: FileText,
    headline: "Doctor-verified clinical reports in real time.",
    description:
      "Observations, assessment, negative findings, and doctor-authored prescriptions appear instantly when signed.",
    previewTitle: "Signed Clinical Report",
    previewItems: [
      { k: "Observations", v: "Verified by physician" },
      { k: "Prescription", v: "Doctor-authored only" },
      { k: "Export", v: "Instant PDF download" },
    ],
  },
  {
    id: "reminders",
    label: "Reminders",
    icon: Clock,
    headline: "Never miss a dose or follow-up check.",
    description:
      "Quiet, dependable daily medication schedules with one-tap completion tracking.",
    previewTitle: "Daily Dose Schedule",
    previewItems: [
      { k: "Morning 08:00", v: "Taken · On schedule" },
      { k: "Evening 20:00", v: "Upcoming reminder" },
      { k: "Adherence", v: "96% this week" },
    ],
  },
  {
    id: "sos",
    label: "Emergency SOS",
    icon: ShieldCheck,
    headline: "One tap to alert responders and share Medical ID.",
    description:
      "Share live GPS coordinates (with instant fallback if blocked), alert on-call doctors, and surface allergies & blood group.",
    previewTitle: "Emergency SOS Beacon",
    previewItems: [
      { k: "Dispatch", v: "112 direct + Doctor alert" },
      { k: "Medical ID", v: "Blood group & allergies" },
      { k: "Contacts", v: "Primary contact notified" },
    ],
  },
] as const;

const TESTIMONIAL_PAGES = [
  [
    {
      quote:
        "I scanned my father's handwritten prescription and had every dose organized into daily reminders in under ten seconds.",
      author: "Aarav Mehta",
      role: "Patient · Mumbai",
    },
    {
      quote:
        "Having structured observations and negative findings ready before I open the chat saves me five minutes per consultation.",
      author: "Dr. Priya Nair",
      role: "General Physician",
    },
    {
      quote:
        "Calmest healthcare app I have ever used. No clutter, instant doctor replies, and the Emergency SOS card is always one tap away.",
      author: "Rohan Kapoor",
      role: "Patient · Bengaluru",
    },
  ],
  [
    {
      quote:
        "Real-time report delivery means my patients get their signed PDF the exact second I click Approve & Send.",
      author: "Dr. Vikram Rao",
      role: "Cardiology Specialist",
    },
    {
      quote:
        "Video consultations feel effortless and private. Everything from triage to pharmacy follow-up lives in one quiet place.",
      author: "Neha Sharma",
      role: "Patient · Delhi",
    },
    {
      quote:
        "The OCR scanner flags unclear handwriting instead of guessing, which gives me real confidence as a clinician.",
      author: "Dr. Ananya Sen",
      role: "Internal Medicine",
    },
  ],
] as const;

const COMPARE_ROWS = [
  { label: "24/7 structured AI triage", mediai: true, clinic: false, chatbot: true, paper: false },
  { label: "Verified human doctors in real time", mediai: true, clinic: true, chatbot: false, paper: false },
  { label: "Doctor-only signed prescriptions", mediai: true, clinic: true, chatbot: false, paper: true },
  { label: "Handwritten Prescription OCR", mediai: true, clinic: false, chatbot: false, paper: false },
  { label: "One-tap Emergency SOS & Medical ID", mediai: true, clinic: false, chatbot: false, paper: false },
  { label: "Turnaround time", mediai: "< 2 min", clinic: "2–4 hrs", chatbot: "No doctor", paper: "Manual" },
] as const;

const FAQ_ITEMS = [
  {
    q: "What does MediAI actually do?",
    a: "MediAI connects patients with verified doctors through real-time chat, voice, and video consultations, while organizing symptom triage, prescription OCR, signed reports, medicine reminders, and Emergency SOS in one calm workspace.",
  },
  {
    q: "Does AI prescribe or recommend medicines automatically?",
    a: "No. AI only organizes patient-reported symptoms and clinical observations. Only a verified consulting doctor can author and sign prescriptions.",
  },
  {
    q: "How fast can I connect with a verified doctor?",
    a: "You can submit a triage brief and request a live Chat, Voice, or Video consultation in under two minutes with real-time socket updates.",
  },
  {
    q: "How does Prescription OCR work?",
    a: "Upload a clear photo of any printed or handwritten prescription. MediAI extracts medicines and dosages, flags anything uncertain, and lets you convert them into reminders.",
  },
  {
    q: "Is my clinical data and Emergency Medical ID secure?",
    a: "Yes. Sessions use short-lived JWT tokens with httpOnly refresh rotation, role-scoped socket rooms, and verified clinician access controls.",
  },
  {
    q: "What happens if I trigger Emergency SOS without GPS?",
    a: "Emergency SOS always dispatches your alert to on-call doctors and surfaces your Medical ID, even if browser location permissions are blocked.",
  },
] as const;

export function NormaLanding({ onOpenSos }: { onOpenSos: () => void }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeFeatureIdx, setActiveFeatureIdx] = useState(0);
  const [reviewPage, setReviewPage] = useState(0);
  const [visitsPerYear, setVisitsPerYear] = useState(6);
  const [hoursPerVisit, setHoursPerVisit] = useState(3);
  const [selectedCareTier, setSelectedCareTier] = useState<"triage" | "consult">("consult");
  const [consultMode, setConsultMode] = useState<"chat" | "voice" | "video">("chat");
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const activeFeature = FEATURE_TABS[activeFeatureIdx];
  const ActiveFeatureIcon = activeFeature.icon;

  const impact = useMemo(() => {
    const clinicHours = Math.max(0, visitsPerYear) * Math.max(0, hoursPerVisit);
    const savedHours = Math.round(clinicHours * 0.85 * 10) / 10;
    const savedPct = clinicHours > 0 ? 85 : 0;
    return { clinicHours, savedHours, savedPct };
  }, [visitsPerYear, hoursPerVisit]);

  const carePrice = selectedCareTier === "triage" ? 0 : consultMode === "chat" ? 100 : consultMode === "voice" ? 200 : 300;

  useEffect(() => {
    const timer = setInterval(() => {
      setReviewPage((prev) => (prev + 1) % TESTIMONIAL_PAGES.length);
    }, 6000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="min-h-screen bg-white text-[#0a0a0a]">
      {/* 1. Floating Pill Header */}
      <header className="sticky top-3 z-40 px-4">
        <div className="norma-container">
          <nav
            aria-label="Primary navigation"
            className="flex items-center justify-between h-14 px-3 sm:px-4 rounded-full bg-white/90 backdrop-blur-md border border-[rgba(10,10,10,0.08)] shadow-[0_8px_24px_-16px_rgba(10,10,10,0.22)]"
          >
            <Link href="#hero" className="inline-flex items-center gap-2 pl-1.5 min-h-[44px]">
              <Image src="/logo-icon.png" alt="MediAI" width={26} height={26} className="w-6 h-6 object-contain" priority />
              <span className="text-[16px] font-semibold tracking-tight text-[#0a0a0a]">MediAI</span>
            </Link>

            <div className="hidden md:flex items-center gap-1">
              {[
                { label: "How it works", href: "#how-it-works" },
                { label: "Features", href: "#features" },
                { label: "Compare", href: "#compare" },
                { label: "Care", href: "#care" },
              ].map((item) => (
                <Link
                  key={item.label}
                  href={item.href}
                  className="min-h-[44px] px-3.5 inline-flex items-center rounded-full text-[13.5px] font-medium text-[#6b6b6b] hover:text-[#0a0a0a] hover:bg-[#f5f5f5] transition-colors"
                >
                  {item.label}
                </Link>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <Link
                href="/login"
                className="hidden sm:inline-flex min-h-[40px] px-4 items-center rounded-full text-[13.5px] font-medium text-[#0a0a0a] hover:bg-[#f5f5f5] transition-colors"
              >
                Sign in
              </Link>
              <Link
                href="/register"
                className="min-h-[40px] px-4 inline-flex items-center gap-1.5 rounded-full bg-[#00DCE5] text-[#0a0a0a] text-[13.5px] font-medium hover:bg-[#00C4CC] transition-colors"
              >
                <span>Get Care</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <button
                type="button"
                aria-label="Toggle navigation menu"
                aria-expanded={mobileMenuOpen}
                onClick={() => setMobileMenuOpen((v) => !v)}
                className="md:hidden min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-full text-[#0a0a0a] hover:bg-[#f5f5f5]"
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </nav>

          {mobileMenuOpen && (
            <div className="md:hidden mt-2 p-3 rounded-2xl bg-white border border-[rgba(10,10,10,0.1)] shadow-lg animate-tier-reveal">
              <div className="flex flex-col gap-1">
                {[
                  { label: "How it works", href: "#how-it-works" },
                  { label: "Features", href: "#features" },
                  { label: "Compare", href: "#compare" },
                  { label: "Care", href: "#care" },
                  { label: "Sign in", href: "/login" },
                ].map((item) => (
                  <Link
                    key={item.label}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className="min-h-[44px] px-4 flex items-center rounded-xl text-[14.5px] font-medium text-[#0a0a0a] hover:bg-[#f5f5f5]"
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </header>

      <main>
        {/* 2. Full-bleed Hero */}
        <section id="hero" className="pt-4 pb-16 sm:pb-24 px-4">
          <div className="norma-container">
            <div className="relative overflow-hidden rounded-[28px] bg-[#00DCE5] text-[#0a0a0a] px-6 sm:px-12 pt-10 sm:pt-14 pb-10 sm:pb-12 min-h-[540px] sm:min-h-[600px] flex flex-col justify-between border border-[#0a0a0a]/12">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{
                  background:
                    "radial-gradient(circle at 62% 38%, rgba(255,255,255,0.12) 0%, rgba(255,255,255,0.03) 38%, rgba(20,184,166,0) 68%)",
                }}
              />

              {/* Top Micro-Badges */}
              <div className="relative z-10 flex flex-wrap items-center gap-2.5">
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#0a0a0a]/8 border border-[#0a0a0a]/12 text-[12px] font-medium text-[#0a0a0a]">
                  <Activity className="w-3.5 h-3.5" /> 24/7 AI Triage
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#0a0a0a]/8 border border-[#0a0a0a]/12 text-[12px] font-medium text-[#0a0a0a]">
                  <ShieldCheck className="w-3.5 h-3.5" /> Verified Doctors Only
                </span>
              </div>

              {/* Center Split Headline + Right Copy & CTAs */}
              <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-end my-auto py-12">
                <div className="lg:col-span-7">
                  <h1 className="text-[40px] sm:text-[56px] lg:text-[64px] font-semibold tracking-[-0.035em] leading-[1.03] text-[#0a0a0a]">
                    Cut your wait time.
                    <br />
                    In one scan.
                  </h1>
                </div>
                <div className="lg:col-span-5 space-y-5">
                  <p className="text-[16px] sm:text-[17px] leading-[1.55] text-[#0a0a0a]/80 max-w-[400px]">
                    A calm clinical workspace. Describe symptoms or scan a prescription — connect with verified doctors and get signed care in minutes.
                  </p>
                  <div className="flex flex-wrap items-center gap-3">
                    <Link
                      href="/register"
                      className="min-h-[46px] px-6 inline-flex items-center justify-center rounded-full bg-[#0a0a0a] text-white text-[14.5px] font-medium hover:bg-[#0D9488] transition-colors"
                    >
                      Start triage
                    </Link>
                    <Link
                      href="#features"
                      className="min-h-[46px] px-6 inline-flex items-center justify-center rounded-full bg-[#0a0a0a]/10 text-[#0a0a0a] border border-[#0a0a0a]/15 text-[14.5px] font-medium hover:bg-white/20 transition-colors"
                    >
                      What are the features
                    </Link>
                  </div>
                </div>
              </div>

              {/* Bottom Centered Announcement Pill + SOS Quick Trigger */}
              <div className="relative z-10 flex flex-col sm:flex-row items-center justify-between gap-3 pt-4 border-t border-[#0a0a0a]/12">
                <button
                  type="button"
                  onClick={onOpenSos}
                  className="min-h-[40px] px-4 inline-flex items-center gap-2 rounded-full bg-[#0a0a0a]/10 hover:bg-[#0a0a0a]/15 border border-[#0a0a0a]/15 text-[12.5px] font-medium text-white transition-colors cursor-pointer"
                >
                  <span className="h-2 w-2 rounded-full bg-red-500 animate-pulse" />
                  <span>Emergency SOS Ready</span>
                </button>

                <Link
                  href="/emergency-scan"
                  className="min-h-[40px] px-4 inline-flex items-center gap-2 rounded-full bg-[#0a0a0a]/10 hover:bg-[#0a0a0a]/15 border border-[#0a0a0a]/15 text-[13px] font-medium text-white transition-colors"
                >
                  <span className="px-2 py-0.5 rounded-full bg-[#0a0a0a] text-white text-[11px] font-semibold">
                    New
                  </span>
                  <span>Instant Emergency Face Scan &amp; Rx OCR</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* 3. 3-Step "How it works." */}
        <section id="how-it-works" className="py-20 sm:py-28">
          <div className="norma-container">
            <div className="max-w-[540px] mb-12">
              <h2 className="text-[28px] sm:text-[36px] font-semibold tracking-[-0.025em] text-[#0a0a0a]">
                How it works.
              </h2>
              <p className="mt-3 text-[16px] text-[#6b6b6b] leading-relaxed">
                Share your symptoms or scan a prescription once, then let MediAI coordinate real-time clinical care.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {[
                {
                  step: "1",
                  title: "Describe or scan",
                  desc: "Check symptoms with structured AI or scan any prescription.",
                  preview: (
                    <div className="mt-6 rounded-2xl bg-white border border-[rgba(10,10,10,0.08)] p-4 space-y-2.5 text-left">
                      <div className="flex items-center justify-between text-[12px] text-[#6b6b6b]">
                        <span>Symptom Brief</span>
                        <span className="px-2 py-0.5 rounded-full bg-[#f5f5f5] text-[#0a0a0a] font-medium">Ready</span>
                      </div>
                      <div className="p-2.5 rounded-xl bg-[#f5f5f5] text-[13px] font-medium text-[#0a0a0a]">
                        Fever &amp; cough · 2 days
                      </div>
                      <div className="p-2.5 rounded-xl border border-[rgba(10,10,10,0.08)] text-[12.5px] text-[#6b6b6b]">
                        No chest pain reported
                      </div>
                    </div>
                  ),
                },
                {
                  step: "2",
                  title: "Connect in real time",
                  desc: "Start a live chat, voice, or video session with a verified doctor.",
                  preview: (
                    <div className="mt-6 rounded-2xl bg-white border border-[rgba(10,10,10,0.08)] p-4 space-y-3 text-left">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-full bg-[#00DCE5] text-[#0a0a0a] text-[12px] font-semibold flex items-center justify-center">
                          DR
                        </div>
                        <div>
                          <p className="text-[13px] font-semibold text-[#0a0a0a]">Dr. Rajesh Sharma</p>
                          <p className="text-[11.5px] text-[#6b6b6b]">General Physician · Online</p>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <span className="flex-1 py-1.5 rounded-full bg-[#00DCE5] text-[#0a0a0a] text-[12px] font-medium text-center">
                          Chat
                        </span>
                        <span className="flex-1 py-1.5 rounded-full bg-[#f5f5f5] text-[#0a0a0a] text-[12px] font-medium text-center">
                          Video
                        </span>
                      </div>
                    </div>
                  ),
                },
                {
                  step: "3",
                  title: "Signed report & care",
                  desc: "Receive doctor-signed reports, prescriptions, and dose reminders.",
                  preview: (
                    <div className="mt-6 rounded-2xl bg-[#00DCE5] text-[#0a0a0a] p-4 space-y-2.5 text-left">
                      <div className="flex items-center justify-between text-[12px] text-[#0a0a0a]/75">
                        <span>Clinical Report</span>
                        <span className="px-2 py-0.5 rounded-full bg-[#0a0a0a]/10 text-[#0a0a0a] font-medium">Signed</span>
                      </div>
                      <p className="text-[13px] font-medium text-white">
                        Doctor prescription &amp; PDF ready
                      </p>
                      <p className="text-[12px] text-[#0a0a0a]/70">Synced to Patient Portal</p>
                    </div>
                  ),
                },
              ].map((card) => (
                <div
                  key={card.step}
                  className="rounded-2xl bg-[#f5f5f5] border border-[rgba(10,10,10,0.06)] p-6 flex flex-col justify-between transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1"
                >
                  <div>
                    <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-white border border-[rgba(10,10,10,0.1)] text-[12.5px] font-semibold text-[#0a0a0a]">
                      {card.step}
                    </span>
                    <h3 className="mt-4 text-[19px] font-semibold tracking-[-0.015em] text-[#0a0a0a]">
                      {card.title}
                    </h3>
                    <p className="mt-1.5 text-[14.5px] text-[#6b6b6b] leading-relaxed">
                      {card.desc}
                    </p>
                  </div>
                  {card.preview}
                </div>
              ))}
            </div>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-2 text-[13.5px] text-[#6b6b6b]">
              <span>Or start directly from</span>
              <Link href="/patient/symptom-checker" className="px-3 py-1 rounded-full bg-[#f5f5f5] text-[#0a0a0a] font-medium hover:bg-[#ececec]">
                Symptom Checker
              </Link>
              <Link href="/patient/prescription-ocr" className="px-3 py-1 rounded-full bg-[#f5f5f5] text-[#0a0a0a] font-medium hover:bg-[#ececec]">
                Rx OCR
              </Link>
              <button
                type="button"
                onClick={onOpenSos}
                className="px-3 py-1 rounded-full bg-[#f5f5f5] text-[#0a0a0a] font-medium hover:bg-[#ececec] cursor-pointer"
              >
                Emergency SOS
              </button>
            </div>
          </div>
        </section>

        {/* 4. Dark Coal Interactive Feature Showcase */}
        <section id="features" className="px-4 py-6">
          <div className="norma-container">
            <div className="rounded-[28px] bg-[#00DCE5] text-[#0a0a0a] p-6 sm:p-12 border border-[#0a0a0a]/12">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
                <div className="lg:col-span-6 space-y-6">
                  <h2 className="text-[28px] sm:text-[36px] font-semibold tracking-[-0.025em] leading-tight">
                    Everything lives in one quiet portal.
                  </h2>

                  <div className="flex flex-wrap gap-2">
                    {FEATURE_TABS.map((tab, idx) => {
                      const Icon = tab.icon;
                      const isActive = idx === activeFeatureIdx;
                      return (
                        <button
                          key={tab.id}
                          type="button"
                          onClick={() => setActiveFeatureIdx(idx)}
                          onMouseEnter={() => setActiveFeatureIdx(idx)}
                          className={`min-h-[40px] px-4 inline-flex items-center gap-2 rounded-full text-[13.5px] font-medium transition-all cursor-pointer ${
                            isActive
                              ? "bg-white text-[#0a0a0a]"
                              : "bg-[#0a0a0a]/8 text-[#0a0a0a]/80 hover:bg-[#0a0a0a]/14 border border-[#0a0a0a]/12"
                          }`}
                        >
                          <Icon className="w-3.5 h-3.5" />
                          <span>{tab.label}</span>
                        </button>
                      );
                    })}
                  </div>

                  <div key={activeFeature.id} className="pt-4 border-t border-[#0a0a0a]/12 animate-slide-in">
                    <h3 className="text-[19px] font-semibold text-[#0a0a0a]">
                      {activeFeature.headline}
                    </h3>
                    <p className="mt-2 text-[15px] text-[#0a0a0a]/75 leading-relaxed">
                      {activeFeature.description}
                    </p>
                  </div>
                </div>

                {/* Right Live Interactive Preview */}
                <div className="lg:col-span-6 flex justify-center lg:justify-end">
                  <div
                    key={`preview-${activeFeature.id}`}
                    className="w-full max-w-[360px] rounded-[28px] bg-white text-[#0a0a0a] p-6 shadow-2xl animate-slide-in"
                  >
                    <div className="flex items-center justify-between pb-4 border-b border-[rgba(10,10,10,0.08)]">
                      <div className="flex items-center gap-2.5">
                        <div className="w-9 h-9 rounded-full bg-[#00DCE5] text-[#0a0a0a] flex items-center justify-center">
                          <ActiveFeatureIcon className="w-4 h-4" />
                        </div>
                        <div>
                          <p className="text-[11px] uppercase tracking-wider text-[#6b6b6b] font-semibold">
                            MediAI Portal
                          </p>
                          <p className="text-[14.5px] font-semibold text-[#0a0a0a]">
                            {activeFeature.previewTitle}
                          </p>
                        </div>
                      </div>
                      <span className="h-2.5 w-2.5 rounded-full bg-[#16865D]" />
                    </div>

                    <div className="mt-4 space-y-2.5">
                      {activeFeature.previewItems.map((row) => (
                        <div
                          key={row.k}
                          className="p-3.5 rounded-xl bg-[#f5f5f5] border border-[rgba(10,10,10,0.06)] flex items-center justify-between gap-3"
                        >
                          <span className="text-[12.5px] text-[#6b6b6b]">{row.k}</span>
                          <span className="text-[13px] font-semibold text-[#0a0a0a] text-right">
                            {row.v}
                          </span>
                        </div>
                      ))}
                    </div>

                    <Link
                      href="/register"
                      className="mt-5 min-h-[44px] w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#00DCE5] text-[#0a0a0a] text-[13.5px] font-medium hover:bg-[#00C4CC] transition-colors"
                    >
                      <span>Open {activeFeature.label}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 5. Multi-Screen Sync Showcase */}
        <section className="py-20 sm:py-28">
          <div className="norma-container">
            <div className="max-w-[560px] mb-10">
              <h2 className="text-[28px] sm:text-[36px] font-semibold tracking-[-0.025em] text-[#0a0a0a]">
                One account. Every portal.
              </h2>
              <p className="mt-3 text-[16px] text-[#6b6b6b] leading-relaxed">
                Patient triage, doctor verification, signed PDFs, and pharmacy orders stay synchronized in real time across desktop and mobile.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
              <div className="lg:col-span-8 rounded-2xl bg-[#f5f5f5] border border-[rgba(10,10,10,0.08)] p-6 flex flex-col justify-between">
                <div className="flex items-center justify-between pb-4 border-b border-[rgba(10,10,10,0.08)]">
                  <div className="flex items-center gap-2">
                    <Stethoscope className="w-4 h-4 text-[#0a0a0a]" />
                    <span className="text-[14px] font-semibold text-[#0a0a0a]">Doctor Clinical Workspace</span>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-white text-[12px] font-medium text-[#0a0a0a] border border-[rgba(10,10,10,0.08)]">
                    Live Socket Sync
                  </span>
                </div>
                <div className="grid sm:grid-cols-2 gap-3 my-6">
                  <div className="p-4 rounded-xl bg-white border border-[rgba(10,10,10,0.08)]">
                    <p className="text-[12px] text-[#6b6b6b]">Observations &amp; Findings</p>
                    <p className="mt-1.5 text-[13.5px] font-medium text-[#0a0a0a]">
                      Structured complaint, symptoms &amp; negative findings ready for review.
                    </p>
                  </div>
                  <div className="p-4 rounded-xl bg-white border border-[rgba(10,10,10,0.08)]">
                    <p className="text-[12px] text-[#6b6b6b]">Doctor-Authored Rx</p>
                    <p className="mt-1.5 text-[13.5px] font-medium text-[#0a0a0a]">
                      Zero auto-prescribing. Clinician signs and sends directly to patient.
                    </p>
                  </div>
                </div>
                <Link
                  href="/login"
                  className="inline-flex items-center gap-1.5 text-[14px] font-medium text-[#0a0a0a] hover:underline"
                >
                  <span>Open Clinical Portal</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>

              <div className="lg:col-span-4 rounded-2xl bg-[#00DCE5] text-[#0a0a0a] p-6 flex flex-col justify-between">
                <div className="flex items-center justify-between">
                  <span className="text-[13px] font-semibold">Patient Mobile</span>
                  <Bell className="w-4 h-4 text-[#0a0a0a]/80" />
                </div>
                <div className="my-6 space-y-2.5">
                  <div className="p-3.5 rounded-xl bg-white border border-[#0a0a0a]/10">
                    <p className="text-[12px] text-[#0a0a0a]/70">Just now</p>
                    <p className="text-[13.5px] font-medium text-[#0a0a0a] mt-0.5">
                      Clinical Medical Report signed &amp; delivered
                    </p>
                  </div>
                  <div className="p-3.5 rounded-xl bg-white border border-[#0a0a0a]/10">
                    <p className="text-[12px] text-[#0a0a0a]/70">Reminder</p>
                    <p className="text-[13.5px] font-medium text-[#0a0a0a] mt-0.5">
                      Evening medication schedule ready
                    </p>
                  </div>
                </div>
                <span className="text-[12.5px] text-[#0a0a0a]/70">Instant push + PDF export</span>
              </div>
            </div>
          </div>
        </section>

        {/* 6. Testimonials Carousel */}
        <section className="py-16 sm:py-24 bg-[#f5f5f5] border-y border-[rgba(10,10,10,0.06)]">
          <div className="norma-container">
            <p className="text-[13px] font-semibold text-[#0a0a0a] tracking-tight">★★★★★ 5.0</p>
            <h2 className="mt-2 text-[28px] sm:text-[36px] font-semibold tracking-[-0.025em] text-[#0a0a0a]">
              Patients &amp; doctors trust MediAI.
            </h2>

            <div key={reviewPage} className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-5">
              {TESTIMONIAL_PAGES[reviewPage].map((item, idx) => (
                <div
                  key={item.author}
                  style={{ animationDelay: `${idx * 70}ms` }}
                  className="animate-review-in rounded-2xl bg-white border border-[rgba(10,10,10,0.08)] p-6 flex flex-col justify-between min-h-[210px]"
                >
                  <p className="text-[15px] leading-relaxed text-[#0a0a0a]">
                    &ldquo;{item.quote}&rdquo;
                  </p>
                  <div className="mt-6 pt-4 border-t border-[rgba(10,10,10,0.06)]">
                    <p className="text-[13.5px] font-semibold text-[#0a0a0a]">{item.author}</p>
                    <p className="text-[12.5px] text-[#6b6b6b]">{item.role}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-8 flex items-center justify-center gap-2">
              {TESTIMONIAL_PAGES.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  aria-label={`Show testimonial page ${idx + 1}`}
                  onClick={() => setReviewPage(idx)}
                  className={`h-2 rounded-full transition-all cursor-pointer ${
                    reviewPage === idx ? "w-8 bg-[#00DCE5]" : "w-2 bg-[#d4d4d4]"
                  }`}
                />
              ))}
            </div>
          </div>
        </section>

        {/* 7. Interactive Care Impact Calculator */}
        <section className="py-20 sm:py-28">
          <div className="norma-container">
            <h2 className="text-[28px] sm:text-[36px] font-semibold tracking-[-0.025em] text-[#0a0a0a] max-w-[600px]">
              Waiting rooms shouldn&apos;t take half your day.
            </h2>

            <div className="mt-10 rounded-2xl border border-[rgba(10,10,10,0.1)] bg-white p-6 sm:p-8 space-y-8">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6 pb-8 border-b border-[rgba(10,10,10,0.08)]">
                {[
                  { value: "< 30s", label: "OCR & triage prep" },
                  { value: "24/7", label: "Emergency SOS ready" },
                  { value: "100%", label: "Doctor-signed Rx" },
                  { value: "1 tap", label: "Real-time consultation" },
                ].map((stat) => (
                  <div key={stat.label}>
                    <p className="text-[28px] sm:text-[34px] font-semibold tracking-[-0.03em] text-[#0a0a0a]">
                      {stat.value}
                    </p>
                    <p className="text-[13px] text-[#6b6b6b] mt-1">{stat.label}</p>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                <div className="md:col-span-6 space-y-4">
                  <p className="text-[15px] font-semibold text-[#0a0a0a]">
                    See your care hours saved per year.
                  </p>
                  <div className="grid grid-cols-2 gap-3">
                    <label className="block space-y-1.5">
                      <span className="text-[12.5px] text-[#6b6b6b]">Clinic visits / year</span>
                      <input
                        type="number"
                        min={1}
                        max={60}
                        value={visitsPerYear}
                        onChange={(e) => setVisitsPerYear(Number(e.target.value) || 0)}
                        className="min-h-[44px] w-full rounded-xl border border-[rgba(10,10,10,0.12)] px-3.5 text-[15px] font-medium text-[#0a0a0a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0a0a0a]/25"
                      />
                    </label>
                    <label className="block space-y-1.5">
                      <span className="text-[12.5px] text-[#6b6b6b]">Avg. wait + travel (hrs)</span>
                      <input
                        type="number"
                        min={1}
                        max={12}
                        value={hoursPerVisit}
                        onChange={(e) => setHoursPerVisit(Number(e.target.value) || 0)}
                        className="min-h-[44px] w-full rounded-xl border border-[rgba(10,10,10,0.12)] px-3.5 text-[15px] font-medium text-[#0a0a0a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0a0a0a]/25"
                      />
                    </label>
                  </div>
                </div>

                <div className="md:col-span-6 space-y-4">
                  <div className="flex items-baseline justify-between gap-4">
                    <div>
                      <p className="text-[30px] sm:text-[36px] font-semibold tracking-[-0.03em] text-[#0a0a0a]">
                        {impact.savedHours} hrs
                      </p>
                      <p className="text-[13px] text-[#6b6b6b]">saved every year</p>
                    </div>
                    <div className="text-right">
                      <p className="text-[30px] sm:text-[36px] font-semibold tracking-[-0.03em] text-[#0a0a0a]">
                        {impact.savedPct}%
                      </p>
                      <p className="text-[13px] text-[#6b6b6b]">faster care access</p>
                    </div>
                  </div>
                  <div className="h-2.5 w-full rounded-full bg-[#f5f5f5] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#00DCE5] transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
                      style={{ width: `${impact.savedPct}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 8. Comparison Matrix */}
        <section id="compare" className="py-16 sm:py-24">
          <div className="norma-container">
            <div className="max-w-[540px] mb-10">
              <h2 className="text-[28px] sm:text-[36px] font-semibold tracking-[-0.025em] text-[#0a0a0a]">
                How MediAI compares.
              </h2>
              <p className="mt-3 text-[16px] text-[#6b6b6b]">
                Traditional clinics, generic chatbots, and paper records — vs. one real-time clinical system.
              </p>
            </div>

            <div className="overflow-x-auto rounded-2xl border border-[rgba(10,10,10,0.1)] bg-white">
              <table className="w-full min-w-[640px] text-left border-collapse">
                <thead>
                  <tr className="border-b border-[rgba(10,10,10,0.08)]">
                    <th className="p-5 text-[13.5px] font-medium text-[#6b6b6b] w-[36%]">Capability</th>
                    <th className="p-5 text-[14px] font-semibold bg-[#00DCE5] text-[#0a0a0a] text-center">MediAI</th>
                    <th className="p-5 text-[13.5px] font-semibold text-[#0a0a0a] text-center">Walk-in Clinic</th>
                    <th className="p-5 text-[13.5px] font-semibold text-[#0a0a0a] text-center">Generic AI</th>
                    <th className="p-5 text-[13.5px] font-semibold text-[#0a0a0a] text-center">Paper Files</th>
                  </tr>
                </thead>
                <tbody>
                  {COMPARE_ROWS.map((row) => (
                    <tr key={row.label} className="border-b last:border-b-0 border-[rgba(10,10,10,0.08)]">
                      <td className="p-4 sm:p-5 text-[14px] text-[#0a0a0a] font-medium">{row.label}</td>
                      {[row.mediai, row.clinic, row.chatbot, row.paper].map((val, idx) => (
                        <td
                          key={idx}
                          className={`p-4 sm:p-5 text-center text-[13.5px] ${
                            idx === 0 ? "bg-[#00DCE5] text-[#0a0a0a] font-medium" : "text-[#6b6b6b]"
                          }`}
                        >
                          {typeof val === "boolean" ? (
                            val ? (
                              <Check className={`w-4 h-4 mx-auto ${idx === 0 ? "text-white" : "text-[#0a0a0a]"}`} />
                            ) : (
                              <Minus className="w-4 h-4 mx-auto opacity-40" />
                            )
                          ) : (
                            val
                          )}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* 9. Interactive Care Configurator */}
        <section id="care" className="py-16 sm:py-24">
          <div className="norma-container">
            <div className="max-w-[540px] mb-10">
              <h2 className="text-[28px] sm:text-[36px] font-semibold tracking-[-0.025em] text-[#0a0a0a]">
                Start your care.
              </h2>
              <p className="mt-3 text-[16px] text-[#6b6b6b]">
                Transparent per-consultation pricing — free AI triage, instant verified doctor sessions, and no hidden fees.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              {/* Left Visual Card */}
              <div className="lg:col-span-6 rounded-2xl bg-[#f5f5f5] border border-[rgba(10,10,10,0.08)] p-8 flex flex-col items-center justify-center min-h-[340px]">
                <div
                  key={`${selectedCareTier}-${consultMode}`}
                  className="animate-photo-swap w-full max-w-[300px] rounded-2xl bg-white border border-[rgba(10,10,10,0.1)] p-6 shadow-sm text-center space-y-4"
                >
                  <div className="w-14 h-14 mx-auto rounded-2xl bg-[#00DCE5] text-[#0a0a0a] flex items-center justify-center">
                    {selectedCareTier === "triage" ? (
                      <Sparkles className="w-6 h-6" />
                    ) : consultMode === "video" ? (
                      <Video className="w-6 h-6" />
                    ) : consultMode === "voice" ? (
                      <Phone className="w-6 h-6" />
                    ) : (
                      <MessageSquare className="w-6 h-6" />
                    )}
                  </div>
                  <div>
                    <p className="text-[12px] uppercase tracking-wider text-[#6b6b6b] font-semibold">
                      Selected Care Mode
                    </p>
                    <h3 className="text-[20px] font-semibold text-[#0a0a0a] mt-1">
                      {selectedCareTier === "triage"
                        ? "AI Triage & Rx OCR"
                        : `Doctor ${consultMode.charAt(0).toUpperCase() + consultMode.slice(1)} Consultation`}
                    </h3>
                  </div>
                  <p className="text-[13.5px] text-[#6b6b6b]">
                    {selectedCareTier === "triage"
                      ? "Instant symptom organization, Rx scan, and Emergency SOS access."
                      : "Includes live physician session, signed clinical report, and prescription if needed."}
                  </p>
                </div>
              </div>

              {/* Right Configurator Card */}
              <div className="lg:col-span-6 rounded-2xl border border-[rgba(10,10,10,0.1)] bg-white p-6 sm:p-8 flex flex-col justify-between space-y-6">
                <div className="space-y-5">
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setSelectedCareTier("triage")}
                      className={`p-4 rounded-xl border text-left transition-all cursor-pointer ${
                        selectedCareTier === "triage"
                          ? "border-[#0a0a0a] bg-[#f5f5f5]"
                          : "border-[rgba(10,10,10,0.1)] bg-white hover:bg-[#f5f5f5]/60"
                      }`}
                    >
                      <p className="text-[14px] font-semibold text-[#0a0a0a]">AI Triage</p>
                      <p className="text-[12.5px] text-[#6b6b6b] mt-1">Free · Always on</p>
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedCareTier("consult")}
                      className={`relative p-4 rounded-xl border text-left transition-all cursor-pointer ${
                        selectedCareTier === "consult"
                          ? "border-[#0a0a0a] bg-[#f5f5f5]"
                          : "border-[rgba(10,10,10,0.1)] bg-white hover:bg-[#f5f5f5]/60"
                      }`}
                    >
                      <span className="absolute -top-2.5 right-3 px-2.5 py-0.5 rounded-full bg-[#00DCE5] text-[#0a0a0a] text-[10.5px] font-semibold">
                        Best value
                      </span>
                      <p className="text-[14px] font-semibold text-[#0a0a0a]">Doctor Consult</p>
                      <p className="text-[12.5px] text-[#6b6b6b] mt-1">From ₹100 / session</p>
                    </button>
                  </div>

                  {selectedCareTier === "consult" && (
                    <div className="animate-tier-reveal space-y-2">
                      <p className="text-[12.5px] font-medium text-[#6b6b6b]">Consultation Mode</p>
                      <div className="grid grid-cols-3 gap-2">
                        {(["chat", "voice", "video"] as const).map((mode) => (
                          <button
                            key={mode}
                            type="button"
                            onClick={() => setConsultMode(mode)}
                            className={`min-h-[42px] rounded-full text-[13.5px] font-medium capitalize transition-colors cursor-pointer ${
                              consultMode === mode
                                ? "bg-[#00DCE5] text-[#0a0a0a]"
                                : "bg-[#f5f5f5] text-[#0a0a0a] hover:bg-[#ececec]"
                            }`}
                          >
                            {mode}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="pt-4 border-t border-[rgba(10,10,10,0.08)] space-y-2 text-[13.5px]">
                    <div className="flex justify-between text-[#6b6b6b]">
                      <span>AI Triage &amp; Clinical Brief</span>
                      <span className="text-[#0a0a0a] font-medium">Included</span>
                    </div>
                    <div className="flex justify-between text-[#6b6b6b]">
                      <span>Doctor-Signed Report &amp; PDF</span>
                      <span className="text-[#0a0a0a] font-medium">Included</span>
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t border-[rgba(10,10,10,0.08)] space-y-4">
                  <div className="flex items-baseline justify-between">
                    <span className="text-[14px] text-[#6b6b6b]">Total</span>
                    <span className="text-[28px] font-semibold tracking-[-0.025em] text-[#0a0a0a]">
                      {carePrice === 0 ? "Free" : `₹${carePrice}`}
                    </span>
                  </div>
                  <Link
                    href="/register"
                    className="min-h-[48px] w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#00DCE5] text-[#0a0a0a] text-[15px] font-medium hover:bg-[#00C4CC] transition-colors"
                  >
                    <span>Continue to Portal</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-[12.5px] text-[#6b6b6b]">
              <span>✓ Verified clinicians</span>
              <span>✓ Real-time Socket sync</span>
              <span>✓ Doctor-only prescriptions</span>
              <span>✓ Instant PDF reports</span>
              <span>✓ 24/7 Emergency SOS</span>
            </div>
          </div>
        </section>

        {/* 10. Accordion FAQ */}
        <section id="faq" className="py-16 sm:py-24">
          <div className="norma-container">
            <h2 className="text-[28px] sm:text-[36px] font-semibold tracking-[-0.025em] text-[#0a0a0a] mb-10">
              Questions, answered.
            </h2>

            <div className="rounded-2xl border border-[rgba(10,10,10,0.1)] bg-white divide-y divide-[rgba(10,10,10,0.08)]">
              {FAQ_ITEMS.map((item, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div key={item.q}>
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setOpenFaq(isOpen ? null : idx)}
                      className="w-full min-h-[60px] px-5 sm:px-6 py-4 flex items-center justify-between gap-4 text-left hover:bg-[#f5f5f5]/60 transition-colors cursor-pointer"
                    >
                      <span className="text-[15px] font-medium text-[#0a0a0a]">{item.q}</span>
                      {isOpen ? (
                        <X className="w-4 h-4 text-[#6b6b6b] shrink-0" />
                      ) : (
                        <Plus className="w-4 h-4 text-[#6b6b6b] shrink-0" />
                      )}
                    </button>
                    {isOpen && (
                      <div className="px-5 sm:px-6 pb-5 text-[14.5px] leading-relaxed text-[#6b6b6b] animate-tier-reveal">
                        {item.a}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* 11. Closing Dark CTA Banner */}
        <section className="px-4 pb-20">
          <div className="norma-container">
            <div className="relative overflow-hidden rounded-[28px] bg-[#00DCE5] text-[#0a0a0a] p-8 sm:p-14 border border-[#0a0a0a]/12 grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
              <div className="md:col-span-7 space-y-5">
                <h2 className="text-[30px] sm:text-[40px] font-semibold tracking-[-0.03em] leading-[1.08]">
                  One platform. Built for real-time care.
                </h2>
                <p className="text-[15.5px] text-[#0a0a0a]/75 max-w-[400px]">
                  Structured clinical triage, verified physicians, and instant SOS coordination — without the noise.
                </p>
                <div className="pt-1">
                  <Link
                    href="/register"
                    className="min-h-[46px] px-6 inline-flex items-center justify-center gap-2 rounded-full bg-[#0a0a0a] text-white text-[14.5px] font-medium hover:bg-[#0D9488] transition-colors"
                  >
                    <span>Get started with MediAI</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>

              <div className="md:col-span-5 flex flex-wrap gap-2.5 md:justify-end">
                {["Verified Doctors", "Real-time Socket", "Rx OCR", "Emergency SOS"].map((pill, i) => (
                  <span
                    key={pill}
                    style={{ animationDelay: `${i * 120}ms` }}
                    className="animate-float-soft px-4 py-2 rounded-full bg-[#0a0a0a]/10 border border-[#0a0a0a]/15 text-[13px] font-medium text-[#0a0a0a]"
                  >
                    {pill}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}

