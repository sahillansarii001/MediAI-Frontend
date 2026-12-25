"use client";

import { useEffect, useRef, useState } from "react";
import { Building2, FileCheck2, ScanText, Stethoscope, User, Video } from "lucide-react";
import {
  HaldenActionButton,
  LetterReveal,
  useSectionScrollProgress,
  useViewportEntryProgress,
} from "@/components/landing/MotionPrimitives";

export function HeroAndBowlScene() {
  const sectionRef = useRef<HTMLElement>(null);
  const progress = useSectionScrollProgress(sectionRef);
  const [entered, setEntered] = useState(false);

  useEffect(() => {
    const timer = requestAnimationFrame(() => setEntered(true));
    return () => cancelAnimationFrame(timer);
  }, []);

  // Bowl expansion driven by scroll progress (0 -> 1)
  const bowlScaleX = 1 + progress * 0.72;
  const bowlScaleY = 1 + progress * 1.45;
  const bowlOpacity = 0.92 + progress * 0.08;
  const heroFade = Math.max(0, 1 - progress * 1.55);
  const heroLift = progress * -56;
  const visualScale = 1 - progress * 0.04;
  const atmosphereFillOpacity = Math.max(0, (progress - 0.35) / 0.65);

  const line1 = "HEALTHCARE,";
  const line2 = "WITHOUT DISCONNECTION.";

  return (
    <section
      id="hero"
      ref={sectionRef}
      className="relative h-[165vh] sm:h-[185vh] bg-white"
    >
      <div className="sticky top-0 min-h-screen overflow-hidden flex flex-col justify-between pt-24 pb-10 sm:pt-28 sm:pb-12">
        {/* Atmospheric Halden-inspired bowl glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-28 left-1/2 -translate-x-1/2 w-[130vw] sm:w-[115vw] h-[72vh] rounded-b-[100%] bowl-glow"
          style={{
            transform: `translateX(-50%) scale(${bowlScaleX.toFixed(3)}, ${bowlScaleY.toFixed(3)})`,
            opacity: bowlOpacity,
            transformOrigin: "50% 0%",
            willChange: "transform, opacity",
          }}
        />

        {/* Sky-blue atmosphere fill rising as user scrolls past hero */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "linear-gradient(180deg, rgba(143,213,241,0.55) 0%, rgba(210,218,255,0.45) 55%, rgba(234,246,255,0.95) 100%)",
            opacity: atmosphereFillOpacity,
            willChange: "opacity",
          }}
        />

        <div className="pointer-events-none absolute inset-0 medical-grid opacity-70" aria-hidden="true" />

        <div
          className="relative z-10 max-w-7xl w-full mx-auto px-4 sm:px-8 flex flex-col gap-8 sm:gap-10"
          style={{
            opacity: heroFade,
            transform: `translate3d(0, ${heroLift.toFixed(1)}px, 0)`,
            willChange: "transform, opacity",
          }}
        >
          {/* Editorial headline + CTAs */}
          <div className="max-w-5xl space-y-5">
            <h1 className="font-display font-semibold tracking-[-0.04em] leading-[0.98] text-[38px] sm:text-6xl lg:text-[78px] text-[#0B1D3A]">
              <span className="block">
                {Array.from(line1).map((char, i) => (
                  <span
                    key={i}
                    style={{
                      display: char === " " ? "inline" : "inline-block",
                      opacity: entered ? 1 : 0,
                      transform: entered ? "translate3d(0,0,0)" : "translate3d(0,18px,0)",
                      transition: `opacity 420ms ease ${i * 18}ms, transform 420ms ease ${i * 18}ms`,
                    }}
                  >
                    {char === " " ? " " : char}
                  </span>
                ))}
              </span>
              <span className="block text-[#3F7CFF]">
                {Array.from(line2).map((char, i) => (
                  <span
                    key={i}
                    style={{
                      display: char === " " ? "inline" : "inline-block",
                      opacity: entered ? 1 : 0,
                      transform: entered ? "translate3d(0,0,0)" : "translate3d(0,18px,0)",
                      transition: `opacity 420ms ease ${(i + 12) * 18}ms, transform 420ms ease ${(i + 12) * 18}ms`,
                    }}
                  >
                    {char === " " ? " " : char}
                  </span>
                ))}
              </span>
            </h1>

            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pt-1">
              <p
                className="text-base sm:text-lg text-[#4B5B7C] max-w-xl leading-relaxed transition-[opacity,transform] duration-500 ease-out"
                style={{
                  opacity: entered ? 1 : 0,
                  transform: entered ? "translate3d(0,0,0)" : "translate3d(0,14px,0)",
                  transitionDelay: "260ms",
                }}
              >
                MediAI brings patients, doctors, and hospitals together in one intelligent healthcare ecosystem.
              </p>

              <div
                className="flex flex-wrap items-center gap-3 shrink-0 transition-[opacity,transform] duration-500 ease-out"
                style={{
                  opacity: entered ? 1 : 0,
                  transform: entered ? "translate3d(0,0,0)" : "translate3d(0,14px,0)",
                  transitionDelay: "340ms",
                }}
              >
                <HaldenActionButton href="#clinical-features" label="Explore MediAI" variant="primary" />
                <HaldenActionButton href="/register" label="Get Started" variant="secondary" />
              </div>
            </div>
          </div>

          {/* 3D Connected Healthcare Network Visual */}
          <div
            className="relative transition-[opacity,transform] duration-700 ease-out"
            style={{
              opacity: entered ? 1 : 0,
              transform: entered
                ? `scale(${visualScale.toFixed(3)}) translate3d(0, 0, 0)`
                : "scale(0.96) translate3d(0, 22px, 0)",
              transitionDelay: "180ms",
            }}
          >
            <div className="relative rounded-2xl overflow-hidden border border-[#DCE7F5] bg-[#EAF6FF] cinematic-frame">
              <img
                src="/landing/hero-ecosystem.jpg"
                alt="Connected hospital infrastructure, doctor telemedicine studio, and patient care space"
                className="w-full h-56 sm:h-72 lg:h-[360px] object-cover object-center"
              />

              {/* Progressive animated pathways linking Hospital -> Doctor -> Patient */}
              <svg
                className="pointer-events-none absolute inset-0 w-full h-full"
                viewBox="0 0 1200 380"
                fill="none"
                preserveAspectRatio="xMidYMid slice"
                aria-hidden="true"
              >
                <path
                  d="M 240 265 C 390 225, 470 190, 585 170"
                  stroke="#3F7CFF"
                  strokeWidth="2.5"
                  className="pathway-flow"
                  opacity="0.9"
                />
                <path
                  d="M 960 265 C 810 225, 730 190, 615 170"
                  stroke="#2FE0D0"
                  strokeWidth="2.5"
                  className="pathway-flow"
                  opacity="0.95"
                />
                <circle cx="600" cy="170" r="6" fill="#2FE0D0" />
                <circle cx="600" cy="170" r="14" stroke="#FFFFFF" strokeWidth="1.5" opacity="0.85" />
              </svg>

              {/* Anchored node labels */}
              <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/95 border border-[#DCE7F5] text-[#0B1D3A] text-xs font-medium absolute bottom-5 left-6">
                <Building2 size={13} className="text-[#3F7CFF]" strokeWidth={1.7} />
                <span>HOSPITAL</span>
              </div>

              <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#0E1F3D]/95 border border-white/20 text-white text-xs font-medium absolute top-5 left-1/2 -translate-x-1/2">
                <Stethoscope size={13} className="text-[#2FE0D0]" strokeWidth={1.7} />
                <span>DOCTOR</span>
              </div>

              <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/95 border border-[#DCE7F5] text-[#0B1D3A] text-xs font-medium absolute bottom-5 right-6">
                <User size={13} className="text-[#5B7CF0]" strokeWidth={1.7} />
                <span>PATIENT</span>
              </div>
            </div>

            {/* Connected live interface previews */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mt-3 lg:px-6 lg:-mt-7 relative z-20">
              <div className="rounded-xl bg-white/96 backdrop-blur-md border border-[#DCE7F5] p-3.5 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <span className="h-9 w-9 rounded-lg bg-[#EAF6FF] text-[#3F7CFF] inline-flex items-center justify-center shrink-0">
                    <Video size={16} strokeWidth={1.6} />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[11px] text-[#4B5B7C]">Doctor consultation</p>
                    <p className="text-sm font-medium text-[#0B1D3A] truncate">Live video workspace</p>
                  </div>
                </div>
                <span className="h-2 w-2 rounded-full bg-[#2FE0D0] shrink-0" />
              </div>

              <div className="rounded-xl bg-white/96 backdrop-blur-md border border-[#DCE7F5] p-3.5 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <span className="h-9 w-9 rounded-lg bg-[#EAF6FF] text-[#5B7CF0] inline-flex items-center justify-center shrink-0">
                    <ScanText size={16} strokeWidth={1.6} />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[11px] text-[#4B5B7C]">Patient records</p>
                    <p className="text-sm font-medium text-[#0B1D3A] truncate">Structured OCR vault</p>
                  </div>
                </div>
                <span className="text-[11px] font-medium text-[#3F7CFF] shrink-0">Synced</span>
              </div>

              <div className="rounded-xl bg-white/96 backdrop-blur-md border border-[#DCE7F5] p-3.5 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <span className="h-9 w-9 rounded-lg bg-[#EAF6FF] text-[#0B1D3A] inline-flex items-center justify-center shrink-0">
                    <FileCheck2 size={16} strokeWidth={1.6} />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[11px] text-[#4B5B7C]">Hospital &amp; documentation</p>
                    <p className="text-sm font-medium text-[#0B1D3A] truncate">Doctor-approved report</p>
                  </div>
                </div>
                <span className="text-[11px] font-medium text-[#0E1F3D] bg-[#D2DAFF]/60 px-2 py-0.5 rounded shrink-0">Draft</span>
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
  const progress = useSectionScrollProgress(sectionRef);

  const statementLine1 = "One ecosystem.";
  const statementLine2 = "Three worlds.";
  const statementLine3 = "One connected healthcare experience.";

  const nodeProgress = Math.min(1, Math.max(0, (progress - 0.45) / 0.4));

  return (
    <section
      ref={sectionRef}
      className="relative h-[200vh] bg-gradient-to-b from-[#EAF6FF] via-[#D2DAFF]/55 to-white"
    >
      <div className="sticky top-0 h-screen flex flex-col items-center justify-center px-4 sm:px-8 overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-1/2 bowl-glow opacity-75"
        />

        <div className="relative z-10 max-w-5xl mx-auto text-center space-y-10">
          <h2 className="font-display font-semibold tracking-[-0.035em] leading-[1.06] text-3xl sm:text-5xl lg:text-[64px]">
            <span className="block">
              <LetterReveal text={statementLine1} progress={progress * 1.15} highlightMode="statement" />
            </span>
            <span className="block">
              <LetterReveal text={statementLine2} progress={(progress - 0.12) * 1.25} highlightMode="statement" />
            </span>
            <span className="block mt-1">
              <LetterReveal text={statementLine3} progress={(progress - 0.24) * 1.35} highlightMode="statement" />
            </span>
          </h2>

          {/* Subtle progressive Patient · Doctor · Hospital link */}
          <div
            className="inline-flex flex-wrap items-center justify-center gap-3 sm:gap-5 px-5 py-3 rounded-full bg-white/85 backdrop-blur-md border border-[#DCE7F5] transition-[opacity,transform] duration-300"
            style={{
              opacity: nodeProgress,
              transform: `translate3d(0, ${((1 - nodeProgress) * 18).toFixed(1)}px, 0)`,
            }}
          >
            <span className="inline-flex items-center gap-2 text-xs sm:text-sm font-medium text-[#0B1D3A]">
              <User size={15} className="text-[#5B7CF0]" strokeWidth={1.7} />
              Patient
            </span>
            <span className="h-px w-8 sm:w-12 bg-[#3F7CFF]/50" />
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
  const entry = useViewportEntryProgress(sectionRef);
  const zoomScale = 1.14 - entry * 0.14;

  return (
    <section
      ref={sectionRef}
      className="w-full grid grid-cols-1 lg:grid-cols-[58.3%_41.7%] bg-[#0E1F3D] text-white overflow-hidden"
    >
      {/* Left side (58.3% on desktop) */}
      <div className="relative px-6 sm:px-12 lg:px-16 py-16 sm:py-24 lg:py-28 flex flex-col justify-between gap-12">
        <div
          aria-hidden="true"
          className="hidden lg:block absolute top-14 bottom-14 left-8 w-px bg-white/15"
        />

        <div className="lg:pl-4 space-y-6 max-w-2xl">
          <h2 className="font-display font-semibold tracking-[-0.03em] leading-[1.06] text-3xl sm:text-5xl lg:text-[54px]">
            <LetterReveal
              text="Healthcare that works together, so care moves forward."
              progress={Math.min(1, entry * 1.15)}
              highlightMode="white"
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

      {/* Right side (41.7% on desktop) */}
      <div className="relative min-h-[340px] sm:min-h-[460px] lg:min-h-[640px] overflow-hidden bg-[#0B1D3A]">
        <img
          src="/landing/patient-consultation.jpg"
          alt="Patient participating in a connected clinical telemedicine consultation"
          className="w-full h-full object-cover object-center"
          style={{
            transform: `scale(${zoomScale.toFixed(3)})`,
            transition: "transform 180ms linear",
            willChange: "transform",
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0E1F3D]/45 via-transparent to-transparent"
        />
      </div>
    </section>
  );
}

