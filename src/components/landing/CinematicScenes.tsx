"use client";

import { useRef, type CSSProperties } from "react";
import { Building2, Calendar, FileCheck2, ShieldCheck, Stethoscope, User, Video } from "lucide-react";
import {
  HaldenActionButton,
  ScrollRevealText,
  useScrollProgressVar,
} from "@/components/landing/MotionPrimitives";

function OpeningHeadlineLine({
  text,
  baseDelayMs,
  className = "",
}: {
  text: string;
  baseDelayMs: number;
  className?: string;
}) {
  return (
    <span className={`block ${className}`} aria-label={text}>
      {Array.from(text).map((char, i) => {
        if (char === " ") return " ";
        return (
          <span
            key={i}
            aria-hidden="true"
            className="opening-char"
            style={{ "--delay": `${baseDelayMs + i * 20}ms` } as CSSProperties}
          >
            {char}
          </span>
        );
      })}
    </span>
  );
}

export function HeroAndBowlScene() {
  const sectionRef = useRef<HTMLElement>(null);
  useScrollProgressVar(sectionRef, "sticky");

  return (
    <section
      id="hero"
      ref={sectionRef}
      className="relative h-[165vh] bg-gradient-to-b from-[#EAF6FF] via-white to-[#EAF6FF] scroll-hero-stage"
    >
      <div className="sticky top-0 h-[100svh] overflow-hidden flex flex-col justify-center pt-20 pb-8">
        {/* Luminous Halden-inspired atmospheric bowl glow (enters first, expands on scroll) */}
        <div
          aria-hidden="true"
          className="bowl-entrance pointer-events-none absolute inset-x-0 -top-24 h-[86vh] flex justify-center"
        >
          <div
            className="w-[145vw] sm:w-[125vw] h-full rounded-b-[100%] halden-bowl-glow scroll-bowl"
            style={{ position: "absolute", left: "50%", willChange: "transform, opacity" }}
          />
        </div>

        {/* Continuous sky-blue atmospheric fill triggered as user scrolls */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 scroll-atmosphere"
          style={{
            background:
              "linear-gradient(180deg, rgba(143,213,241,0.6) 0%, rgba(194,214,255,0.45) 50%, rgba(234,246,255,0.96) 100%)",
          }}
        />

        <div className="pointer-events-none absolute inset-0 medical-grid opacity-55" aria-hidden="true" />

        <div className="relative z-10 max-w-7xl w-full mx-auto px-4 sm:px-8 flex flex-col gap-6 sm:gap-9">
          {/* Opening editorial headline + supporting copy + CTAs */}
          <div className="scroll-hero-copy max-w-5xl space-y-4 sm:space-y-6">
            <h1 className="font-display font-semibold tracking-[-0.042em] leading-[0.96] text-[36px] sm:text-6xl lg:text-[82px]">
              <OpeningHeadlineLine text="HEALTHCARE," baseDelayMs={220} className="text-[#0B1D3A]" />
              <OpeningHeadlineLine
                text="WITHOUT DISCONNECTION."
                baseDelayMs={420}
                className="text-[#3F7CFF]"
              />
            </h1>

            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
              <p className="opening-sub text-base sm:text-lg text-[#2C4062] max-w-xl leading-relaxed">
                MediAI brings patients, doctors, and hospitals together in one intelligent healthcare ecosystem.
              </p>

              <div className="opening-cta flex flex-wrap items-center gap-3 shrink-0">
                <HaldenActionButton href="#clinical-features" label="Explore MediAI" variant="primary" />
                <HaldenActionButton href="/register" label="Get Started" variant="secondary" />
              </div>
            </div>
          </div>

          {/* Unified Connected Healthcare Ecosystem Installation (emerges after headline) */}
          <div className="scroll-hero-ecosystem opening-ecosystem relative">
            <div className="relative grid grid-cols-1 md:grid-cols-3 gap-4 lg:gap-7 items-center">
              <svg
                aria-hidden="true"
                className="hidden md:block pointer-events-none absolute inset-0 w-full h-full z-0"
                viewBox="0 0 1200 240"
                fill="none"
                preserveAspectRatio="none"
              >
                <path
                  d="M 300 120 C 375 120, 395 120, 455 120"
                  stroke="#3F7CFF"
                  strokeWidth="2.5"
                  className="pathway-flow"
                />
                <path
                  d="M 745 120 C 810 120, 830 120, 900 120"
                  stroke="#2FE0D0"
                  strokeWidth="2.5"
                  className="pathway-flow"
                />
                <circle cx="455" cy="120" r="5" fill="#3F7CFF" />
                <circle cx="745" cy="120" r="5" fill="#2FE0D0" />
              </svg>

              <div className="relative z-10 rounded-2xl bg-white/95 backdrop-blur-sm p-5 ecosystem-panel-shadow space-y-3">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-2 text-xs font-mono font-medium text-[#5B7CF0]">
                    <User size={14} strokeWidth={1.7} />
                    PATIENT
                  </span>
                  <span className="h-2 w-2 rounded-full bg-[#2FE0D0]" />
                </div>
                <div className="space-y-2 text-xs">
                  <div className="flex items-center justify-between p-2.5 rounded-xl bg-[#F4F8FF] border border-[#DCE7F5]">
                    <span className="inline-flex items-center gap-2 text-[#0B1D3A] font-medium">
                      <Calendar size={13} className="text-[#3F7CFF]" strokeWidth={1.7} />
                      Scheduled consultation
                    </span>
                    <span className="font-mono text-[#4B5B7C] tabular-nums">14:30</span>
                  </div>
                  <div className="flex items-center justify-between p-2.5 rounded-xl bg-[#EAF6FF]/80 border border-[#DCE7F5]">
                    <span className="text-[#0B1D3A] font-medium">Medical records vault</span>
                    <span className="text-[#3F7CFF] font-medium">OCR ready</span>
                  </div>
                </div>
              </div>

              <div className="relative z-10 rounded-2xl bg-[#0E1F3D] text-white p-5 ecosystem-panel-shadow md:-translate-y-2 space-y-3 border border-white/10">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-2 text-xs font-mono font-medium text-[#2FE0D0]">
                    <Stethoscope size={14} strokeWidth={1.7} />
                    DOCTOR
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-[11px] text-[#DCE7F5]">
                    <Video size={12} className="text-[#2FE0D0]" />
                    Clinical studio
                  </span>
                </div>
                <div className="flex items-center gap-3 p-2.5 rounded-xl bg-white/8 border border-white/12">
                  <img
                    src="/landing/doctor-marcus-vance.jpg"
                    alt="Doctor in live telemedicine studio"
                    className="h-11 w-11 rounded-lg object-cover border border-white/20 shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-white truncate">Consultation workspace</p>
                    <p className="text-[11px] text-[#C8D7EC] truncate">Records · Video · Draft report</p>
                  </div>
                </div>
                <div className="flex items-center justify-between text-[11px] text-[#C8D7EC]">
                  <span className="inline-flex items-center gap-1.5">
                    <FileCheck2 size={12} className="text-[#2FE0D0]" />
                    Documentation
                  </span>
                  <span className="px-2 py-0.5 rounded bg-white/10 text-white font-mono">
                    Doctor approval
                  </span>
                </div>
              </div>

              <div className="relative z-10 rounded-2xl bg-white/95 backdrop-blur-sm p-5 ecosystem-panel-shadow space-y-3">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-2 text-xs font-mono font-medium text-[#0B1D3A]">
                    <Building2 size={14} className="text-[#3F7CFF]" strokeWidth={1.7} />
                    HOSPITAL
                  </span>
                  <ShieldCheck size={14} className="text-[#3F7CFF]" strokeWidth={1.7} />
                </div>
                <div className="space-y-2 text-xs">
                  <div className="flex items-center justify-between p-2.5 rounded-xl bg-[#F4F8FF] border border-[#DCE7F5]">
                    <span className="text-[#0B1D3A] font-medium">Clinician coordination</span>
                    <span className="text-[#3F7CFF] font-medium">Connected</span>
                  </div>
                  <div className="flex items-center justify-between p-2.5 rounded-xl bg-[#EAF6FF]/80 border border-[#DCE7F5]">
                    <span className="text-[#0B1D3A] font-medium">Records &amp; dispatch</span>
                    <span className="font-mono text-[#0B1D3A]">AES-256</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function ConnectedStatementScene() {
  const sectionRef = useRef<HTMLElement>(null);
  useScrollProgressVar(sectionRef, "sticky");

  return (
    <section
      ref={sectionRef}
      className="relative h-[175vh] bg-gradient-to-b from-[#EAF6FF] via-[#D2DAFF]/50 to-white"
    >
      <div className="sticky top-0 h-[100svh] flex flex-col items-center justify-center px-4 sm:px-8 overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-1/2 halden-bowl-glow opacity-55"
        />

        <div className="relative z-10 max-w-5xl mx-auto text-center space-y-10">
          <h2 className="font-display font-semibold tracking-[-0.035em] leading-[1.06] text-3xl sm:text-5xl lg:text-[66px]">
            <span className="block">
              <ScrollRevealText text="One ecosystem." mode="statement" offset={0} span={0.28} />
            </span>
            <span className="block">
              <ScrollRevealText text="Three worlds." mode="statement" offset={0.14} span={0.28} />
            </span>
            <span className="block mt-1">
              <ScrollRevealText text="One connection." mode="statement" offset={0.28} span={0.38} />
            </span>
          </h2>

          <div className="scroll-statement-nodes inline-flex flex-wrap items-center justify-center gap-3 sm:gap-5 px-5 py-3 rounded-full bg-white/90 border border-[#DCE7F5]">
            <span className="inline-flex items-center gap-2 text-xs sm:text-sm font-medium text-[#0B1D3A]">
              <User size={15} className="text-[#5B7CF0]" strokeWidth={1.7} />
              Patient
            </span>
            <span className="h-px w-8 sm:w-12 bg-[#3F7CFF]/55" />
            <span className="inline-flex items-center gap-2 text-xs sm:text-sm font-medium text-[#0B1D3A]">
              <Stethoscope size={15} className="text-[#3F7CFF]" strokeWidth={1.7} />
              Doctor
            </span>
            <span className="h-px w-8 sm:w-12 bg-[#2FE0D0]" />
            <span className="inline-flex items-center gap-2 text-xs sm:text-sm font-medium text-[#0B1D3A]">
              <Building2 size={15} className="text-[#0E1F3D]" strokeWidth={1.7} />
              Hospital
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}

export function DarkSplitScene() {
  const sectionRef = useRef<HTMLElement>(null);
  useScrollProgressVar(sectionRef, "entry");

  return (
    <section
      ref={sectionRef}
      className="w-full grid grid-cols-1 lg:grid-cols-[58.3%_41.7%] bg-[#0E1F3D] text-white overflow-hidden"
    >
      <div className="relative px-6 sm:px-12 lg:px-16 py-16 sm:py-24 lg:py-28 flex flex-col justify-between gap-12">
        <div
          aria-hidden="true"
          className="hidden lg:block absolute top-14 bottom-14 left-8 w-px bg-white/15"
        />

        <div className="lg:pl-4 space-y-6 max-w-2xl">
          <h2 className="font-display font-semibold tracking-[-0.03em] leading-[1.06] text-3xl sm:text-5xl lg:text-[52px]">
            <ScrollRevealText
              text="Healthcare that works together, so care moves forward."
              mode="white"
              offset={0.08}
              span={0.68}
            />
          </h2>

          <p className="text-base sm:text-lg text-[#C8D7EC] leading-relaxed max-w-xl">
            From discovering the right doctor to managing consultations and medical records, MediAI connects essential healthcare experiences in one platform.
          </p>
        </div>

        <div className="lg:pl-4 space-y-4">
          <div className="h-px w-full bg-white/15" />
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 pt-1">
            <span className="font-mono text-xs tracking-[0.14em] text-[#2FE0D0] shrink-0">
              CONNECTED CARE
            </span>
            <p className="text-sm text-[#C8D7EC] max-w-md leading-relaxed">
              Discover doctors, connect through consultations, organize medical information, and keep important healthcare details accessible.
            </p>
          </div>
        </div>
      </div>

      <div className="relative min-h-[320px] sm:min-h-[440px] lg:min-h-[600px] overflow-hidden bg-[#0B1D3A]">
        <img
          src="/landing/patient-consultation.jpg"
          alt="Patient participating in a connected clinical telemedicine consultation"
          className="w-full h-full object-cover object-center scroll-zoom-media"
          style={{ willChange: "transform" }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0E1F3D]/40 via-transparent to-transparent"
        />
      </div>
    </section>
  );
}
