"use client";

import { useRef, type CSSProperties } from "react";
import { Building2, FileText, ShieldCheck, Stethoscope, User } from "lucide-react";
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
            style={{ "--delay": `${baseDelayMs + i * 18}ms` } as CSSProperties}
          >
            {char}
          </span>
        );
      })}
    </span>
  );
}

const ECOSYSTEM_GRID_CELLS = [
  {
    id: "patient",
    index: "01",
    label: "PATIENT",
    title: "Personal Health Space",
    meta: "Appointments · Reminders · SOS",
    icon: User,
    accent: "text-[#5B7CF0]",
  },
  {
    id: "doctor",
    index: "02",
    label: "DOCTOR",
    title: "Clinical Consultation",
    meta: "Video · Voice · Draft approval",
    icon: Stethoscope,
    accent: "text-[#3F7CFF]",
  },
  {
    id: "records",
    index: "03",
    label: "MEDICAL RECORDS",
    title: "Organized Health Information",
    meta: "Structured OCR · Report vault",
    icon: FileText,
    accent: "text-[#0B1D3A]",
  },
  {
    id: "hospital",
    index: "04",
    label: "HOSPITAL",
    title: "Connected Healthcare Infrastructure",
    meta: "Coordination · Verified access",
    icon: Building2,
    accent: "text-[#3F7CFF]",
  },
] as const;

export function HeroAndBowlScene() {
  const sectionRef = useRef<HTMLElement>(null);
  useScrollProgressVar(sectionRef, "sticky");

  return (
    <section
      id="hero"
      ref={sectionRef}
      className="relative h-[135vh] bg-white scroll-hero-stage"
    >
      <div className="sticky top-0 h-[100svh] overflow-hidden flex flex-col pt-24 pb-8 sm:pt-28 sm:pb-12">
        {/* Large Halden-style cyan / sky-blue / periwinkle atmospheric bowl glow */}
        <div
          aria-hidden="true"
          className="bowl-entrance pointer-events-none absolute inset-x-0 -top-20 h-[90vh] flex justify-center"
        >
          <div
            className="w-[148vw] sm:w-[126vw] h-full rounded-b-[100%] halden-bowl-glow scroll-bowl"
            style={{ position: "absolute", left: "50%", willChange: "transform, opacity" }}
          />
        </div>

        {/* Continuous sky-blue fill as user scrolls toward the statement */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 scroll-atmosphere"
          style={{
            background:
              "linear-gradient(180deg, rgba(143,213,241,0.52) 0%, rgba(194,214,255,0.42) 55%, rgba(234,246,255,0.96) 100%)",
          }}
        />

        <div className="pointer-events-none absolute inset-0 medical-grid opacity-50" aria-hidden="true" />

        {/* Halden composition: Upper-left headline + Bottom split (Lower-left statement/CTAs | Lower-right 2x2 ecosystem grid) */}
        <div className="scroll-hero-copy relative z-10 max-w-7xl w-full mx-auto px-4 sm:px-8 flex-1 flex flex-col justify-between gap-8">
          {/* UPPER-LEFT oversized left-aligned headline */}
          <div className="max-w-5xl pt-2 sm:pt-6">
            <h1 className="font-display font-semibold tracking-[-0.042em] leading-[0.95] text-[36px] sm:text-6xl lg:text-[82px] text-left">
              <OpeningHeadlineLine text="HEALTHCARE," baseDelayMs={180} className="text-[#0B1D3A]" />
              <OpeningHeadlineLine
                text="WITHOUT DISCONNECTION."
                baseDelayMs={380}
                className="text-[#3F7CFF]"
              />
            </h1>
          </div>

          {/* LOWER SPLIT — exact Halden lower-left / lower-right hierarchy */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-end border-t border-[#0B1D3A]/10 pt-6 sm:pt-8">
            {/* Lower-left: Supporting statement, explanation, and CTAs */}
            <div className="lg:col-span-5 space-y-4">
              <div className="opening-sub space-y-2">
                <p className="font-display text-lg sm:text-xl font-semibold text-[#0B1D3A] tracking-[-0.02em]">
                  Healthcare, connected across every touchpoint.
                </p>
                <p className="text-sm sm:text-base text-[#2C4062] leading-relaxed max-w-md">
                  One platform connecting patients, doctors and hospitals through intelligent healthcare experiences.
                </p>
              </div>

              <div className="opening-cta flex flex-wrap items-center gap-3 pt-1">
                <HaldenActionButton href="#clinical-features" label="Explore MediAI" variant="primary" />
                <HaldenActionButton href="/register" label="Get Started" variant="secondary" />
              </div>
            </div>

            {/* Lower-right: Structured 2x2 Healthcare Ecosystem Grid (replaces partner logo grid) */}
            <div className="lg:col-span-7 opening-ecosystem relative">
              <div className="relative rounded-2xl bg-white/82 backdrop-blur-sm border border-[#DCE7F5] overflow-hidden grid grid-cols-1 sm:grid-cols-2">
                {/* Subtle SVG pathway accent across center intersection */}
                <svg
                  aria-hidden="true"
                  className="hidden sm:block pointer-events-none absolute inset-0 w-full h-full z-10"
                  viewBox="0 0 600 220"
                  fill="none"
                  preserveAspectRatio="none"
                >
                  <line x1="300" y1="0" x2="300" y2="220" stroke="#DCE7F5" strokeWidth="1" />
                  <line x1="0" y1="110" x2="600" y2="110" stroke="#DCE7F5" strokeWidth="1" />
                  <path d="M 160 110 L 440 110" stroke="#3F7CFF" strokeWidth="1.5" opacity="0.45" className="pathway-flow" />
                  <circle cx="300" cy="110" r="4" fill="#2FE0D0" />
                  <circle cx="300" cy="110" r="8" stroke="#3F7CFF" strokeWidth="1" opacity="0.4" />
                </svg>

                {ECOSYSTEM_GRID_CELLS.map((cell) => {
                  const Icon = cell.icon;
                  return (
                    <div
                      key={cell.id}
                      className="group relative p-5 sm:p-6 flex flex-col justify-between gap-3 border-b border-[#DCE7F5] sm:border-b-0 hover:bg-[#EAF6FF]/65 transition-colors duration-200"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-2 font-mono text-[11px] font-medium tracking-[0.06em] text-[#4B5B7C]">
                          <Icon size={14} strokeWidth={1.7} className={cell.accent} />
                          {cell.label}
                        </span>
                        <span className="font-mono text-[11px] text-[#8A9BB8] tabular-nums">
                          {cell.index}
                        </span>
                      </div>

                      <div>
                        <p className="font-display text-base font-semibold text-[#0B1D3A]">
                          {cell.title}
                        </p>
                        <p className="text-xs text-[#4B5B7C] mt-0.5">{cell.meta}</p>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="flex items-center justify-end gap-2 mt-2.5 text-[11px] text-[#4B5B7C]">
                <ShieldCheck size={13} className="text-[#3F7CFF]" strokeWidth={1.7} />
                <span>Connected patient–doctor–hospital workflow</span>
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
      id="ecosystem-statement"
      ref={sectionRef}
      className="relative h-[165vh] bg-gradient-to-b from-[#EAF6FF] via-[#D2DAFF]/45 to-white"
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
