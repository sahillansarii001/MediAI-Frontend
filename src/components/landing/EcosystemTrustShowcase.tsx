"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Calendar, FileText, Hospital, Video } from "lucide-react";

type ModuleId = "patient" | "doctor" | "records" | "hospital";

function ChevronIcon() {
  return (
    <svg viewBox="0 0 12 12" fill="none" aria-hidden="true">
      <path
        d="M4.5 2.5 8 6l-3.5 3.5"
        stroke="#0b1d3a"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function EcosystemTrustShowcase() {
  const [hovered, setHovered] = useState<ModuleId | null>(null);

  const lineStroke = (id: ModuleId) =>
    hovered === id ? "#2855FF" : "rgba(40, 85, 255, 0.28)";
  const lineWidth = (id: ModuleId) => (hovered === id ? 2.2 : 1.4);

  const cardClass = (id: ModuleId, extra = "") =>
    `hal-fade-up relative rounded-2xl bg-white/88 backdrop-blur-md border p-4 transition-[border-color,box-shadow,transform] duration-200 cursor-default ${
      hovered === id
        ? "border-[#2855FF] shadow-[0_14px_34px_-16px_rgba(40,85,255,0.34)] -translate-y-0.5"
        : "border-[#DCE7F5] shadow-[0_10px_28px_-18px_rgba(11,29,58,0.18)]"
    } ${extra}`;

  return (
    <div className="mt-10 md:mt-0 md:absolute md:left-[var(--hal-gut)] md:right-[var(--hal-gut)] md:top-[44vh] md:bottom-[5vh] grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
      {/* Left column (~40%): label, headline, copy, CTA + secondary link */}
      <div className="lg:col-span-5 space-y-4 max-w-md">
        <p
          className="hal-fade-up text-[11px] font-semibold tracking-[0.12em] uppercase text-[#1A42DB]"
          style={{ "--d": "1.05s" } as React.CSSProperties}
        >
          The connected healthcare platform
        </p>

        <h2
          className="hal-fade-up text-[clamp(24px,2.3vw,34px)] font-medium leading-[1.12] tracking-[-0.025em] text-[#0b1d3a]"
          style={{ "--d": "1.12s" } as React.CSSProperties}
        >
          Healthcare moves better when everything connects.
        </h2>

        <p
          className="hal-fade-up text-[15px] leading-[1.55] text-[#1d2f4f]/80"
          style={{ "--d": "1.2s" } as React.CSSProperties}
        >
          From finding the right doctor to managing consultations and medical records, MediAI brings essential healthcare experiences together.
        </p>

        <div
          className="hal-fade-up pt-2 flex flex-wrap items-center gap-5"
          style={{ "--d": "1.28s" } as React.CSSProperties}
        >
          <Link href="/register" className="hal-btn hal-btn-lg !h-[52px] !text-[15px] !pl-6 !pr-14">
            <span>Get Started</span>
            <span className="hal-dot" aria-hidden="true">
              <ChevronIcon />
            </span>
          </Link>

          <a
            href="#workflow"
            className="inline-flex items-center gap-1.5 text-[14px] font-medium text-[#1d2f4f] hover:text-[#2855FF] transition-colors duration-150"
          >
            <span>Explore how it works</span>
            <ArrowRight size={15} strokeWidth={1.7} />
          </a>
        </div>
      </div>

      {/* Right column (~60%): 4 varied interface modules connected via central MediAI mark */}
      <div className="lg:col-span-7 relative">
        {/* Animated SVG connection lines between the 4 modules and central MediAI node */}
        <svg
          className="hidden md:block pointer-events-none absolute inset-0 w-full h-full z-0"
          viewBox="0 0 600 320"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <style>{`
            @keyframes ecoDash { to { stroke-dashoffset: -24; } }
            .eco-line { stroke-dasharray: 5 5; animation: ecoDash 2.6s linear infinite; transition: stroke 200ms ease, stroke-width 200ms ease; }
            @media (prefers-reduced-motion: reduce) { .eco-line { animation: none; } }
          `}</style>
          <path d="M 190 92 Q 250 130 300 160" fill="none" stroke={lineStroke("patient")} strokeWidth={lineWidth("patient")} className="eco-line" />
          <path d="M 410 88 Q 350 128 300 160" fill="none" stroke={lineStroke("doctor")} strokeWidth={lineWidth("doctor")} className="eco-line" />
          <path d="M 200 236 Q 252 198 300 160" fill="none" stroke={lineStroke("records")} strokeWidth={lineWidth("records")} className="eco-line" />
          <path d="M 402 232 Q 350 198 300 160" fill="none" stroke={lineStroke("hospital")} strokeWidth={lineWidth("hospital")} className="eco-line" />
        </svg>

        {/* Central MediAI connection node */}
        <div
          className={`hidden md:flex absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-20 h-14 w-14 rounded-2xl bg-white border items-center justify-center transition-[border-color,box-shadow] duration-200 ${
            hovered
              ? "border-[#2855FF] shadow-[0_12px_30px_-8px_rgba(40,85,255,0.45)]"
              : "border-[#DCE7F5] shadow-[0_10px_28px_-10px_rgba(11,29,58,0.22)]"
          }`}
          aria-hidden="true"
        >
          <Image src="/logo-icon.png" alt="MediAI hub" width={30} height={30} className="h-7 w-7 object-contain" />
        </div>

        {/* Varied-proportion 2x2 grid */}
        <div className="relative z-10 grid grid-cols-1 sm:grid-cols-12 gap-4 md:gap-5 items-stretch">
          {/* 01 — PATIENT (wider top-left) */}
          <div
            onMouseEnter={() => setHovered("patient")}
            onMouseLeave={() => setHovered(null)}
            className={cardClass("patient", "sm:col-span-7")}
            style={{ "--d": "1.22s" } as React.CSSProperties}
          >
            <div className="flex items-center justify-between gap-2 mb-3">
              <div className="flex items-center gap-2">
                <span className="inline-flex h-6 w-6 items-center justify-center rounded-md bg-[#EAF5FF] text-[#2855FF]">
                  <Calendar size={13} strokeWidth={1.8} />
                </span>
                <span className="font-mono text-[11px] font-medium text-[#1A42DB] tabular-nums">
                  01 — Patient
                </span>
              </div>
              <span className="text-[11px] font-medium text-[#0E6243] bg-[#E7F5EF] px-2 py-0.5 rounded-md">
                Synced
              </span>
            </div>

            <div className="rounded-xl bg-[#F4F8FF]/90 border border-[#DCE7F5] p-3 space-y-2 text-[12px]">
              <div className="flex items-center justify-between">
                <span className="font-medium text-[#0b1d3a]">Personal health dashboard</span>
                <span className="font-mono text-[11px] text-[#4B5B7C]">Active</span>
              </div>
              <div className="grid grid-cols-3 gap-2 pt-1">
                <div className="rounded-lg bg-white border border-[#DCE7F5] px-2.5 py-1.5">
                  <div className="text-[10px] text-[#4B5B7C]">Records</div>
                  <div className="font-medium text-[#0b1d3a]">Vault</div>
                </div>
                <div className="rounded-lg bg-white border border-[#DCE7F5] px-2.5 py-1.5">
                  <div className="text-[10px] text-[#4B5B7C]">Visits</div>
                  <div className="font-medium text-[#0b1d3a]">Booked</div>
                </div>
                <div className="rounded-lg bg-white border border-[#DCE7F5] px-2.5 py-1.5">
                  <div className="text-[10px] text-[#4B5B7C]">Schedule</div>
                  <div className="font-medium text-[#0b1d3a]">Reminders</div>
                </div>
              </div>
            </div>
          </div>

          {/* 02 — DOCTOR (compact top-right) */}
          <div
            onMouseEnter={() => setHovered("doctor")}
            onMouseLeave={() => setHovered(null)}
            className={cardClass("doctor", "sm:col-span-5")}
            style={{ "--d": "1.32s" } as React.CSSProperties}
          >
            <div className="flex items-center justify-between gap-2 mb-3">
              <div className="flex items-center gap-2">
                <span className="inline-flex h-6 w-6 items-center justify-center rounded-md bg-[#EAF5FF] text-[#2855FF]">
                  <Video size={13} strokeWidth={1.8} />
                </span>
                <span className="font-mono text-[11px] font-medium text-[#1A42DB] tabular-nums">
                  02 — Doctor
                </span>
              </div>
              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#0E6243]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#16865D]" />
                Live
              </span>
            </div>

            <div className="rounded-xl bg-[#0e1f3d] text-white p-3 space-y-2.5 text-[12px]">
              <div className="flex items-center justify-between">
                <span className="font-medium">Consultation studio</span>
                <span className="text-[10px] font-mono text-[#8fe6f4]">HD</span>
              </div>
              <div className="flex items-center gap-1.5 text-[11px] text-white/75">
                <span className="px-2 py-0.5 rounded bg-white/10">Video</span>
                <span className="px-2 py-0.5 rounded bg-white/10">Voice</span>
                <span className="px-2 py-0.5 rounded bg-white/10">Chat</span>
              </div>
            </div>
          </div>

          {/* 03 — MEDICAL RECORDS (compact bottom-left) */}
          <div
            onMouseEnter={() => setHovered("records")}
            onMouseLeave={() => setHovered(null)}
            className={cardClass("records", "sm:col-span-5")}
            style={{ "--d": "1.42s" } as React.CSSProperties}
          >
            <div className="flex items-center justify-between gap-2 mb-3">
              <div className="flex items-center gap-2">
                <span className="inline-flex h-6 w-6 items-center justify-center rounded-md bg-[#EAF5FF] text-[#262A72]">
                  <FileText size={13} strokeWidth={1.8} />
                </span>
                <span className="font-mono text-[11px] font-medium text-[#262A72] tabular-nums">
                  03 — Records
                </span>
              </div>
              <span className="text-[10px] font-medium text-[#262A72] bg-[#EAF5FF] px-2 py-0.5 rounded-md">
                OCR Draft
              </span>
            </div>

            <div className="rounded-xl bg-[#F4F8FF]/90 border border-[#DCE7F5] p-3 space-y-1.5 text-[12px]">
              <div className="flex justify-between gap-2">
                <span className="text-[#4B5B7C]">Document</span>
                <span className="font-medium text-[#0b1d3a]">Structured OCR</span>
              </div>
              <div className="h-px bg-[#DCE7F5]" />
              <div className="flex justify-between gap-2">
                <span className="text-[#4B5B7C]">Documentation</span>
                <span className="font-medium text-[#1A42DB]">AI-assisted</span>
              </div>
            </div>
          </div>

          {/* 04 — HOSPITAL (wider bottom-right) */}
          <div
            onMouseEnter={() => setHovered("hospital")}
            onMouseLeave={() => setHovered(null)}
            className={cardClass("hospital", "sm:col-span-7")}
            style={{ "--d": "1.52s" } as React.CSSProperties}
          >
            <div className="flex items-center justify-between gap-2 mb-3">
              <div className="flex items-center gap-2">
                <span className="inline-flex h-6 w-6 items-center justify-center rounded-md bg-[#EAF5FF] text-[#2855FF]">
                  <Hospital size={13} strokeWidth={1.8} />
                </span>
                <span className="font-mono text-[11px] font-medium text-[#1A42DB] tabular-nums">
                  04 — Hospital
                </span>
              </div>
              <span className="text-[11px] font-medium text-[#4B5B7C]">Coordination</span>
            </div>

            <div className="rounded-xl bg-[#F4F8FF]/90 border border-[#DCE7F5] p-3 space-y-2.5 text-[12px]">
              <div className="flex items-center justify-between">
                <span className="font-medium text-[#0b1d3a]">Operations &amp; emergency dispatch</span>
                <span className="text-[11px] font-mono text-[#1A42DB]">Unified</span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div className="rounded-lg bg-white border border-[#DCE7F5] px-2.5 py-1.5">
                  <div className="text-[10px] text-[#4B5B7C]">Departments</div>
                  <div className="font-medium text-[#0b1d3a]">Rosters &amp; capacity</div>
                </div>
                <div className="rounded-lg bg-white border border-[#DCE7F5] px-2.5 py-1.5">
                  <div className="text-[10px] text-[#4B5B7C]">Emergency</div>
                  <div className="font-medium text-[#0b1d3a]">Ambulance &amp; SOS</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

