"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  Bell,
  Calendar,
  FileText,
  FolderHeart,
  Hospital,
  Mic,
  PhoneOff,
  ScanLine,
  Stethoscope,
  Video,
} from "lucide-react";

type ZoneId = "patient" | "doctor" | "records" | "hospital";

interface EcosystemStep {
  id: ZoneId;
  index: string;
  title: string;
  subtitle: string;
  href: string;
}

const ECOSYSTEM_STEPS: EcosystemStep[] = [
  {
    id: "patient",
    index: "01",
    title: "Patient",
    subtitle: "Personal records, visits and reminders.",
    href: "/register?role=patient",
  },
  {
    id: "doctor",
    index: "02",
    title: "Doctor",
    subtitle: "Video consultations and patient context.",
    href: "/register?role=doctor",
  },
  {
    id: "records",
    index: "03",
    title: "Records",
    subtitle: "OCR vault and document management.",
    href: "/patient/records",
  },
  {
    id: "hospital",
    index: "04",
    title: "Hospital",
    subtitle: "Departments and emergency dispatch.",
    href: "/register?role=admin",
  },
];

function ChevronIcon() {
  return (
    <svg viewBox="0 0 12 12" fill="none" aria-hidden="true">
      <path
        d="M4.5 2.5 8 6l-3.5 3.5"
        stroke="#2855FF"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function EcosystemTrustShowcase() {
  const [hoveredZone, setHoveredZone] = useState<ZoneId | null>(null);
  const [autoIndex, setAutoIndex] = useState(0);

  useEffect(() => {
    if (hoveredZone !== null) return;
    const timer = setInterval(() => {
      setAutoIndex((prev) => (prev + 1) % ECOSYSTEM_STEPS.length);
    }, 2600);
    return () => clearInterval(timer);
  }, [hoveredZone]);

  const activeZone: ZoneId = hoveredZone ?? ECOSYSTEM_STEPS[autoIndex].id;

  return (
    <div className="w-full max-w-7xl mx-auto mt-16 md:mt-24 space-y-12 md:space-y-16">
      {/* Two-column editorial heading & Unified Platform glass card */}
      <div className="grid grid-cols-1 lg:grid-cols-[55fr_45fr] gap-8 lg:gap-12 items-center">
        <div className="space-y-4">
          <h2
            className="hal-fade-up text-[clamp(30px,3.35vw,48px)] font-medium leading-[1.08] tracking-[-0.03em] text-[#0b1d3a]"
            style={{ "--d": "1.12s" } as React.CSSProperties}
          >
            One ecosystem. Three worlds.
            <br className="hidden sm:inline" />{" "}
            <span className="text-[#2855FF]">One connection.</span>
          </h2>

          <svg
            viewBox="0 0 440 40"
            fill="none"
            aria-hidden="true"
            className="hal-fade-up w-full max-w-[360px] h-8 overflow-visible"
            style={{ "--d": "1.18s" } as React.CSSProperties}
          >
            <defs>
              <linearGradient id="ecosystemWaveFade" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#60A5FA" stopOpacity="0" />
                <stop offset="20%" stopColor="#60A5FA" stopOpacity="0.85" />
                <stop offset="52%" stopColor="#BFDBFE" stopOpacity="1" />
                <stop offset="82%" stopColor="#60A5FA" stopOpacity="0.85" />
                <stop offset="100%" stopColor="#60A5FA" stopOpacity="0" />
              </linearGradient>
              <filter id="ecosystemWaveGlow" x="-10%" y="-80%" width="120%" height="260%">
                <feGaussianBlur stdDeviation="3.5" result="blur" />
              </filter>
            </defs>
            <path
              d="M 4 22 C 95 4, 175 4, 240 20 C 305 36, 375 34, 436 16"
              stroke="url(#ecosystemWaveFade)"
              strokeWidth="6"
              strokeLinecap="round"
              filter="url(#ecosystemWaveGlow)"
              opacity="0.7"
            />
            <path
              d="M 4 22 C 95 4, 175 4, 240 20 C 305 36, 375 34, 436 16"
              stroke="url(#ecosystemWaveFade)"
              strokeWidth="2.25"
              strokeLinecap="round"
            />
          </svg>
        </div>

        <div
          className="hal-fade-up rounded-[24px] bg-white/40 backdrop-blur-md border border-white/70 ring-1 ring-[#DCE7F5]/55 shadow-[0_20px_50px_-24px_rgba(11,29,58,0.14)] p-6 sm:p-7 space-y-5"
          style={{ "--d": "1.2s" } as React.CSSProperties}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EEF4FF] border border-[#D4E2FF] text-[11px] font-semibold tracking-[0.06em] uppercase text-[#1E44D9]">
              <span aria-hidden="true">✦</span> UNIFIED PLATFORM
            </span>
            <span className="text-[12.5px] font-medium text-[#475569]">
              Patients · Doctors · Hospitals
            </span>
          </div>

          <p className="text-[15px] leading-[1.6] text-[#1d2f4f]/85">
            One intelligent platform connecting patients, doctors and hospitals through seamless healthcare experiences.
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-1">
            <Link
              href="/register"
              className="hal-btn hal-btn-lg !h-[48px] !text-[14.5px] !pl-6 !pr-14"
            >
              <span>Get Started</span>
              <span className="hal-dot" aria-hidden="true">
                <ChevronIcon />
              </span>
            </Link>

            <a
              href="#workflow"
              className="inline-flex items-center gap-1.5 text-[14px] font-medium text-[#0b1d3a] hover:text-[#2855FF] transition-colors duration-150 whitespace-nowrap"
            >
              <span>Explore how it works</span>
              <ArrowRight size={15} strokeWidth={1.7} />
            </a>
          </div>
        </div>
      </div>

      {/* Connected 4-Card Healthcare Ecosystem Flow */}
      <div
        className="hal-fade-up relative rounded-[28px] bg-white/55 backdrop-blur-md border border-white/80 ring-1 ring-[#DCE7F5]/75 shadow-[0_24px_60px_-24px_rgba(11,29,58,0.16)] p-5 sm:p-7 md:p-9"
        style={{ "--d": "1.28s" } as React.CSSProperties}
      >
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 lg:gap-6 relative z-10">
          {ECOSYSTEM_STEPS.map((step, idx) => {
            const isActive = activeZone === step.id;
            return (
              <div
                key={step.id}
                onMouseEnter={() => setHoveredZone(step.id)}
                onMouseLeave={() => setHoveredZone(null)}
                className="relative flex flex-col gap-3.5"
              >
                {/* Step Header */}
                <div className="flex items-start gap-2.5 min-h-[56px]">
                  <span
                    className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold font-mono tabular-nums transition-colors duration-250 ${
                      isActive
                        ? "bg-[#2855FF] text-white shadow-[0_6px_16px_-4px_rgba(40,85,255,0.55)]"
                        : "bg-[#EEF4FF] text-[#1E44D9] border border-[#D4E2FF]"
                    }`}
                  >
                    {step.index}
                  </span>
                  <div className="min-w-0">
                    <h3 className="text-[15.5px] font-semibold tracking-[-0.015em] text-[#0b1d3a]">
                      {step.title}
                    </h3>
                    <p className="text-[12.5px] leading-[1.45] text-[#4B5B7C] mt-0.5">
                      {step.subtitle}
                    </p>
                  </div>
                </div>

                {/* Card Surface */}
                <div
                  className={`relative flex-1 rounded-[20px] bg-white/90 border p-4 flex flex-col justify-between min-h-[210px] transition-all duration-300 ${
                    isActive
                      ? "border-[#2855FF]/70 shadow-[0_18px_38px_-16px_rgba(40,85,255,0.28)] -translate-y-0.5"
                      : "border-[#DCE7F5] shadow-[0_10px_24px_-16px_rgba(11,29,58,0.12)]"
                  }`}
                >
                  {step.id === "patient" && (
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1.5">
                          <Image src="/logo-icon.png" alt="MediAI" width={18} height={18} className="h-4.5 w-4.5 object-contain" />
                          <span className="text-[12px] font-semibold text-[#0b1d3a]">MediAI</span>
                        </div>
                        <span className="px-2 py-0.5 rounded-full bg-[#EEF4FF] text-[10px] font-medium text-[#1E44D9]">
                          Patient
                        </span>
                      </div>

                      <div className="flex items-center justify-between rounded-xl bg-[#F4F8FF] border border-[#DCE7F5] px-3 py-2">
                        <div className="flex items-center gap-2">
                          <span className="inline-flex h-6 w-6 items-center justify-center rounded-lg bg-[#2855FF] text-white">
                            <FolderHeart size={13} strokeWidth={1.8} />
                          </span>
                          <span className="text-[12px] font-medium text-[#0b1d3a]">My Health Records</span>
                        </div>
                        <ArrowRight size={13} className="text-[#4B5B7C]" />
                      </div>

                      <div className="grid grid-cols-3 gap-2">
                        {[
                          { label: "Doctors", Icon: Stethoscope },
                          { label: "Visits", Icon: Calendar },
                          { label: "Reminders", Icon: Bell },
                        ].map(({ label, Icon }) => (
                          <div
                            key={label}
                            className="rounded-xl bg-[#F8FAFF] border border-[#E6EEF8] py-2 px-1.5 flex flex-col items-center gap-1 text-center"
                          >
                            <Icon size={13} className="text-[#2855FF]" strokeWidth={1.75} />
                            <span className="text-[10.5px] font-medium text-[#475569]">{label}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {step.id === "doctor" && (
                    <div className="flex flex-col justify-between h-full rounded-xl bg-linear-to-b from-[#EFF6FF] to-[#DBEAFE]/70 border border-[#D4E2FF] p-3 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-white/90 border border-[#DCE7F5] text-[10.5px] font-medium text-[#0b1d3a]">
                          <span className="h-1.5 w-1.5 rounded-full bg-[#10B981]" />
                          Live Consultation
                        </span>
                        <span className="text-[10.5px] font-medium text-[#1E44D9]">Context Synced</span>
                      </div>

                      <div className="flex flex-col items-center justify-center py-2 text-center">
                        <div className="h-12 w-12 rounded-full bg-white border border-[#BFD6FF] shadow-xs flex items-center justify-center text-[#2855FF] mb-2">
                          <Stethoscope size={22} strokeWidth={1.65} />
                        </div>
                        <p className="text-[12.5px] font-semibold text-[#0b1d3a]">Specialist Video Room</p>
                        <p className="text-[11px] text-[#4B5B7C]">Vitals &amp; history attached</p>
                      </div>

                      <div className="flex items-center justify-center gap-2.5">
                        <span className="h-7 w-7 rounded-full bg-white border border-[#DCE7F5] flex items-center justify-center text-[#0b1d3a]">
                          <Mic size={12} strokeWidth={1.8} />
                        </span>
                        <span className="h-7 w-7 rounded-full bg-[#2855FF] flex items-center justify-center text-white shadow-xs">
                          <Video size={12} strokeWidth={1.8} />
                        </span>
                        <span className="h-7 w-7 rounded-full bg-[#DC2626] flex items-center justify-center text-white shadow-xs">
                          <PhoneOff size={12} strokeWidth={1.8} />
                        </span>
                      </div>
                    </div>
                  )}

                  {step.id === "records" && (
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1.5">
                          <ScanLine size={14} className="text-[#2855FF]" strokeWidth={1.9} />
                          <span className="text-[12px] font-semibold text-[#0b1d3a]">OCR &amp; Clinical Vault</span>
                        </div>
                        <span className="px-2 py-0.5 rounded-full bg-[#EEF4FF] text-[10px] font-medium text-[#1E44D9]">
                          Verified
                        </span>
                      </div>

                      <div className="rounded-xl bg-[#F8FAFF] border border-[#E6EEF8] p-2.5 space-y-2">
                        <div className="flex items-center justify-between text-[11px]">
                          <span className="font-medium text-[#0b1d3a]">Observations &amp; Assessment</span>
                          <FileText size={12} className="text-[#2855FF]" />
                        </div>
                        <div className="space-y-1.5">
                          <div className="h-2 w-full rounded-full bg-[#DCE7F5]" />
                          <div className="h-2 w-5/6 rounded-full bg-[#E6EEF8]" />
                          <div className="h-2 w-2/3 rounded-full bg-[#E6EEF8]" />
                        </div>
                      </div>

                      <div className="flex items-center gap-2 pt-0.5">
                        <span className="flex-1 text-center py-1.5 rounded-lg bg-[#F4F8FF] border border-[#DCE7F5] text-[11px] font-medium text-[#0b1d3a]">
                          Review
                        </span>
                        <span className="flex-1 text-center py-1.5 rounded-lg bg-[#2855FF] text-[11px] font-medium text-white">
                          Share Report
                        </span>
                      </div>
                    </div>
                  )}

                  {step.id === "hospital" && (
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1.5">
                          <Hospital size={14} className="text-[#2855FF]" strokeWidth={1.85} />
                          <span className="text-[12px] font-semibold text-[#0b1d3a]">Hospital &amp; Dispatch</span>
                        </div>
                        <span className="px-2 py-0.5 rounded-full bg-[#FEF2F2] border border-[#FECACA] text-[10px] font-medium text-[#DC2626]">
                          SOS Ready
                        </span>
                      </div>

                      <div className="space-y-2">
                        <div className="flex items-center justify-between rounded-xl bg-[#F8FAFF] border border-[#E6EEF8] px-2.5 py-2">
                          <span className="text-[11.5px] font-medium text-[#0b1d3a]">Departments &amp; Triage</span>
                          <span className="h-2 w-2 rounded-full bg-[#10B981]" />
                        </div>
                        <div className="flex items-center justify-between rounded-xl bg-[#F8FAFF] border border-[#E6EEF8] px-2.5 py-2">
                          <span className="text-[11.5px] font-medium text-[#0b1d3a]">Emergency Dispatch</span>
                          <span className="text-[10.5px] font-semibold text-[#2855FF]">Live GPS</span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Desktop horizontal connector arrow between cards */}
                {idx < ECOSYSTEM_STEPS.length - 1 && (
                  <span
                    aria-hidden="true"
                    className={`hidden lg:flex absolute -right-[22px] top-[62%] -translate-y-1/2 z-20 h-7 w-7 rounded-full items-center justify-center border transition-all duration-300 ${
                      isActive
                        ? "bg-[#2855FF] border-[#2855FF] text-white shadow-[0_6px_16px_-4px_rgba(40,85,255,0.5)]"
                        : "bg-white/95 border-[#DCE7F5] text-[#2855FF] shadow-xs"
                    }`}
                  >
                    <ArrowRight size={13} strokeWidth={2} />
                  </span>
                )}
              </div>
            );
          })}
        </div>

        {/* Central MediAI Connection Arc & Hub Pill */}
        <div className="relative mt-7 pt-2 flex flex-col items-center">
          <svg
            viewBox="0 0 900 44"
            fill="none"
            aria-hidden="true"
            className="hidden md:block w-full max-w-4xl h-10 -mb-5 pointer-events-none"
          >
            <path
              d="M 80 4 Q 450 56 820 4"
              stroke="url(#hubArcGrad)"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <defs>
              <linearGradient id="hubArcGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#60A5FA" stopOpacity="0.15" />
                <stop offset="50%" stopColor="#2855FF" stopOpacity="0.65" />
                <stop offset="100%" stopColor="#60A5FA" stopOpacity="0.15" />
              </linearGradient>
            </defs>
          </svg>

          <div className="relative z-10 inline-flex items-center gap-3 rounded-full bg-white/95 backdrop-blur-md border border-[#DCE7F5] px-5 py-2.5 shadow-[0_12px_30px_-14px_rgba(40,85,255,0.28)]">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#EEF4FF] border border-[#D4E2FF]">
              <Image src="/logo-icon.png" alt="MediAI" width={20} height={20} className="h-5 w-5 object-contain" />
            </span>
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[13px]">
              <span className="font-semibold text-[#0b1d3a]">MediAI Central Hub</span>
              <span className="text-[#94A3B8]" aria-hidden="true">|</span>
              <span className="text-[#4B5B7C]">Connecting Patient, Doctor, Records &amp; Hospital in real time</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
