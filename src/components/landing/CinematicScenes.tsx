"use client";

import { useRef, type CSSProperties } from "react";
import {
  Bell,
  Building2,
  FileCheck2,
  ScanText,
  ShieldAlert,
  Stethoscope,
  User,
  Video,
} from "lucide-react";
import {
  HaldenActionButton,
  ScrollRevealText,
  useScrollProgressVar,
} from "@/components/landing/MotionPrimitives";

function OpeningHeadlineLine({
  children,
}: {
  children: React.ReactNode;
}) {
  return <span className="block">{children}</span>;
}

const ECOSYSTEM_TILES = [
  { id: "patient", label: "PATIENT", icon: User },
  { id: "doctor", label: "DOCTOR", icon: Stethoscope },
  { id: "consults", label: "LIVE CONSULTS", icon: Video },
  { id: "records", label: "OCR RECORDS", icon: ScanText },
  { id: "reminders", label: "REMINDERS", icon: Bell },
  { id: "reports", label: "DRAFT REPORTS", icon: FileCheck2 },
  { id: "emergency", label: "EMERGENCY SOS", icon: ShieldAlert },
  { id: "hospital", label: "HOSPITALS", icon: Building2 },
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
      <div className="sticky top-0 h-[100svh] overflow-hidden flex flex-col justify-between bg-white">
        {/* Full-width edge-to-edge Halden cyan + periwinkle U-bowl glow (zero seams) */}
        <div
          aria-hidden="true"
          className="bowl-entrance pointer-events-none absolute inset-x-0 top-0 h-[84vh] w-full overflow-hidden"
        >
          <div
            className="w-full h-full halden-bowl-glow scroll-bowl"
            style={{ willChange: "transform, opacity" }}
          />
        </div>

        {/* Smooth sky-blue atmospheric fill triggered on scroll */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 scroll-atmosphere"
          style={{
            background:
              "linear-gradient(180deg, rgba(143,213,241,0.52) 0%, rgba(208,214,255,0.44) 55%, rgba(234,246,255,0.96) 100%)",
          }}
        />

        {/* Hero Foreground Composition matching Halden layout exactly */}
        <div className="scroll-hero-copy relative z-10 max-w-[1380px] w-full mx-auto px-5 sm:px-10 pt-28 sm:pt-36 pb-8 sm:pb-12 flex-1 flex flex-col justify-between gap-10">
          {/* Upper-left calm oversized sentence-case headline */}
          <div className="max-w-4xl">
            <h1
              className="font-display font-normal tracking-[-0.035em] leading-[1.06] text-[40px] sm:text-6xl lg:text-[72px] text-[#0B1D3A] text-left opening-char"
              style={{ "--delay": "180ms" } as CSSProperties}
            >
              <OpeningHeadlineLine>
                Meet <span className="text-[#5B7CF0]">MediAI</span>, your connected
              </OpeningHeadlineLine>
              <OpeningHeadlineLine>healthcare ecosystem</OpeningHeadlineLine>
            </h1>
          </div>

          {/* Lower Half Split: Left label + bottom-left navy pill CTA | Right clean 4×2 hairline grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-0 items-end">
            {/* Lower-left column */}
            <div className="lg:col-span-6 flex flex-col justify-between gap-10 lg:gap-28 pb-2">
              <p className="opening-sub text-[15px] sm:text-base text-[#2C4062]">
                Healthcare, connected across every touchpoint
              </p>

              <div className="opening-cta flex flex-wrap items-center gap-3">
                <HaldenActionButton href="#clinical-features" label="Explore MediAI" variant="primary" />
              </div>
            </div>

            {/* Lower-right column: borderless outer edge, pure internal hairline 4×2 grid like Halden */}
            <div className="lg:col-span-6 opening-ecosystem">
              <div className="grid grid-cols-2 sm:grid-cols-4 bg-white/70">
                {ECOSYSTEM_TILES.map((tile, idx) => {
                  const Icon = tile.icon;
                  const isTopRow = idx < 4;
                  const isLastColDesktop = idx % 4 === 3;
                  const isLastColMobile = idx % 2 === 1;
                  return (
                    <div
                      key={tile.id}
                      className={`h-24 sm:h-28 px-3 flex flex-col items-center justify-center gap-2 text-[#1D2B4A] hover:bg-[#EAF6FF]/60 transition-colors duration-200 ${
                        isTopRow ? "border-b border-[#E7EDF5]" : ""
                      } ${!isLastColDesktop ? "sm:border-r sm:border-[#E7EDF5]" : ""} ${
                        !isLastColMobile ? "border-r border-[#E7EDF5] sm:border-r-0" : ""
                      }`}
                    >
                      <Icon size={18} strokeWidth={1.5} className="text-[#3F7CFF]" />
                      <span className="font-mono text-[10px] sm:text-[11px] font-medium tracking-[0.06em] text-[#0B1D3A] text-center">
                        {tile.label}
                      </span>
                    </div>
                  );
                })}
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
