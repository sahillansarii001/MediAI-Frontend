"use client";

import { useRef } from "react";
import { Building2, Calendar, FileCheck2, ShieldCheck, Stethoscope, User, Video } from "lucide-react";
import {
  HaldenActionButton,
  ScrollRevealText,
  useScrollProgressVar,
} from "@/components/landing/MotionPrimitives";

export function HeroAndBowlScene() {
  const sectionRef = useRef<HTMLElement>(null);
  useScrollProgressVar(sectionRef, "sticky");

  return (
    <section
      id="hero"
      ref={sectionRef}
      className="relative h-[165vh] bg-white scroll-hero-stage"
    >
      <div className="sticky top-0 h-[100svh] overflow-hidden flex flex-col justify-center pt-20 pb-8">
        {/* Atmospheric Halden-inspired bowl glow driven purely by CSS --p */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 left-1/2 w-[132vw] sm:w-[116vw] h-[68vh] rounded-b-[100%] bowl-glow scroll-bowl"
          style={{ willChange: "transform, opacity" }}
        />

        {/* Smooth sky-blue atmosphere transition */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 scroll-atmosphere"
          style={{
            background:
              "linear-gradient(180deg, rgba(143,213,241,0.5) 0%, rgba(210,218,255,0.42) 55%, rgba(234,246,255,0.96) 100%)",
          }}
        />

        <div className="pointer-events-none absolute inset-0 medical-grid opacity-70" aria-hidden="true" />

        <div className="relative z-10 max-w-7xl w-full mx-auto px-4 sm:px-8 flex flex-col gap-6 sm:gap-8">
          {/* Headline + Supporting Copy + CTAs */}
          <div className="scroll-hero-content space-y-4 sm:space-y-5 max-w-5xl">
            <h1 className="hero-seq-1 font-display font-semibold tracking-[-0.04em] leading-[0.98] text-[36px] sm:text-6xl lg:text-[76px] text-[#0B1D3A]">
              <span className="block">HEALTHCARE,</span>
              <span className="block text-[#3F7CFF]">WITHOUT DISCONNECTION.</span>
            </h1>

            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
              <p className="hero-seq-2 text-base sm:text-lg text-[#4B5B7C] max-w-xl leading-relaxed">
                MediAI brings patients, doctors, and hospitals together in one intelligent healthcare ecosystem.
              </p>

              <div className="hero-seq-3 flex flex-wrap items-center gap-3 shrink-0">
                <HaldenActionButton href="#clinical-features" label="Explore MediAI" variant="primary" />
                <HaldenActionButton href="/register" label="Get Started" variant="secondary" />
              </div>
            </div>
          </div>

          {/* Redesigned 3D Connected Healthcare Network Installation (no old banner image) */}
          <div className="scroll-hero-visual hero-seq-visual relative">
            <div className="relative grid grid-cols-1 md:grid-cols-3 gap-4 lg:gap-7 items-center">
              {/* Progressive SVG connection pathways linking Patient -> Doctor -> Hospital */}
              <svg
                aria-hidden="true"
                className="hidden md:block pointer-events-none absolute inset-0 w-full h-full z-0"
                viewBox="0 0 1200 260"
                fill="none"
                preserveAspectRatio="none"
              >
                <path
                  d="M 290 130 C 370 130, 390 130, 455 130"
                  stroke="#3F7CFF"
                  strokeWidth="2.5"
                  className="pathway-flow"
                />
                <path
                  d="M 745 130 C 810 130, 830 130, 910 130"
                  stroke="#2FE0D0"
                  strokeWidth="2.5"
                  className="pathway-flow"
                />
                <circle cx="455" cy="130" r="5" fill="#3F7CFF" />
                <circle cx="745" cy="130" r="5" fill="#2FE0D0" />
              </svg>

              {/* PATIENT Environment */}
              <div className="relative z-10 rounded-2xl bg-white/95 backdrop-blur-sm p-5 network-panel-shadow space-y-3.5">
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
                      Upcoming consultation
                    </span>
                    <span className="font-mono text-[#4B5B7C] tabular-nums">14:30</span>
                  </div>
                  <div className="flex items-center justify-between p-2.5 rounded-xl bg-[#EAF6FF]/70 border border-[#DCE7F5]">
                    <span className="text-[#0B1D3A] font-medium">Medical records vault</span>
                    <span className="text-[#3F7CFF] font-medium">OCR Ready</span>
                  </div>
                </div>
              </div>

              {/* DOCTOR Environment (center elevated focal node) */}
              <div className="relative z-10 rounded-2xl bg-[#0E1F3D] text-white p-5 network-panel-shadow md:-translate-y-2 space-y-3.5 border border-white/10">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-2 text-xs font-mono font-medium text-[#2FE0D0]">
                    <Stethoscope size={14} strokeWidth={1.7} />
                    DOCTOR
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-[11px] text-[#DCE7F5]">
                    <Video size={12} className="text-[#2FE0D0]" />
                    Live Studio
                  </span>
                </div>
                <div className="flex items-center gap-3 p-2.5 rounded-xl bg-white/8 border border-white/12">
                  <img
                    src="/landing/doctor-marcus-vance.jpg"
                    alt="Verified physician in live telemedicine studio"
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
                    Report status
                  </span>
                  <span className="px-2 py-0.5 rounded bg-white/10 text-white font-mono">
                    Doctor approval
                  </span>
                </div>
              </div>

              {/* HOSPITAL Environment */}
              <div className="relative z-10 rounded-2xl bg-white/95 backdrop-blur-sm p-5 network-panel-shadow space-y-3.5">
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
                  <div className="flex items-center justify-between p-2.5 rounded-xl bg-[#EAF6FF]/70 border border-[#DCE7F5]">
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
      className="relative h-[180vh] bg-gradient-to-b from-[#EAF6FF] via-[#D2DAFF]/45 to-white"
    >
      <div className="sticky top-0 h-[100svh] flex flex-col items-center justify-center px-4 sm:px-8 overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-1/2 bowl-glow opacity-65"
        />

        <div className="relative z-10 max-w-5xl mx-auto text-center space-y-10">
          <h2 className="font-display font-semibold tracking-[-0.035em] leading-[1.06] text-3xl sm:text-5xl lg:text-[62px]">
            <span className="block">
              <ScrollRevealText text="One ecosystem." mode="statement" offset={0} span={0.28} />
            </span>
            <span className="block">
              <ScrollRevealText text="Three worlds." mode="statement" offset={0.14} span={0.28} />
            </span>
            <span className="block mt-1">
              <ScrollRevealText
                text="One connected healthcare experience."
                mode="statement"
                offset={0.28}
                span={0.48}
              />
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
