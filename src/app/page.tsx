"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { MotionConfig } from "framer-motion";
import Logo from "@/components/shared/Logo";
import { SplashScreen } from "@/components/shared/SplashScreen";
import Footer from "@/components/landing/Footer";
import { GuestSosModal } from "@/components/emergency/GuestSosModal";
import { FloatingEmergencyScanButton } from "@/components/emergency/FloatingEmergencyScanButton";
import { BowlGlowCanvas } from "@/components/landing/BowlGlowCanvas";
import { DarkSplitSection } from "@/components/landing/DarkSplitSection";
import { EcosystemTrustShowcase } from "@/components/landing/EcosystemTrustShowcase";
import { ScrollReveal } from "@/components/landing/ScrollReveal";
import {
  paintRevealChars,
  REVEAL_COLORS,
  splitRevealChars,
  type RevealChar,
} from "@/components/landing/LetterReveal";
import { LANDING_NAV_ITEMS } from "@/components/landing/LandingData";
import {
  BenchmarksSection,
  ConsultationPreviewSection,
  EcosystemSection,
  FaqSection,
  RecordsAndEmergencySection,
  VerifiedDoctorsSection,
  WorkflowReportSection,
} from "@/components/landing/LandingSections";

const clamp = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v);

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

export default function LandingPage() {
  const [ready, setReady] = useState(false);
  const [rowOn, setRowOn] = useState(false);

  const h1Ref = useRef<HTMLHeadingElement | null>(null);
  const stmtSectionRef = useRef<HTMLElement | null>(null);
  const stmtRef = useRef<HTMLParagraphElement | null>(null);
  const h2Ref = useRef<HTMLHeadingElement | null>(null);
  const splitRef = useRef<HTMLElement | null>(null);
  const mediaRef = useRef<HTMLImageElement | null>(null);

  const openEmergencySos = () => {
    window.dispatchEvent(new CustomEvent("trigger-open-sos"));
  };

  useEffect(() => {
    const h1El = h1Ref.current;
    const stmtSectionEl = stmtSectionRef.current;
    const stmtEl = stmtRef.current;
    const h2El = h2Ref.current;
    const splitEl = splitRef.current;
    const mediaEl = mediaRef.current;

    if (!h1El || !stmtSectionEl || !stmtEl || !h2El || !splitEl || !mediaEl) return;

    const h1Chars: RevealChar[] = splitRevealChars(h1El);
    const stmtChars: RevealChar[] = splitRevealChars(stmtEl);
    const h2Chars: RevealChar[] = splitRevealChars(h2El);

    paintRevealChars(h1Chars, 0, 0.35, REVEAL_COLORS.ink, REVEAL_COLORS.accent, REVEAL_COLORS.white);
    paintRevealChars(stmtChars, 1, 0.1, REVEAL_COLORS.ink, REVEAL_COLORS.accent, REVEAL_COLORS.white);
    paintRevealChars(h2Chars, 1, 0.28, REVEAL_COLORS.ink, REVEAL_COLORS.accent, REVEAL_COLORS.white);
    setRowOn(true);

    const onScroll = () => {
      const vh = Math.max(window.innerHeight, 1);
      stmtEl.style.transform = "translateY(0px)";

      const splitTop = splitEl.getBoundingClientRect().top;
      const shipP = clamp(1 - splitTop / vh, 0, 1);
      const scale = 1.04 - 0.04 * shipP;
      mediaEl.style.transform = `scale(${scale.toFixed(4)})`;
    };

    let rafId = 0;
    const startRaf = requestAnimationFrame((startTime) => {
      setReady(true);
      const tick = (now: number) => {
        const pH1 = clamp((now - startTime) / 1250, 0, 1);
        paintRevealChars(
          h1Chars,
          pH1,
          0.35,
          REVEAL_COLORS.ink,
          REVEAL_COLORS.accent,
          REVEAL_COLORS.white
        );
        if (pH1 < 1) {
          rafId = requestAnimationFrame(tick);
        }
      };
      onScroll();
      rafId = requestAnimationFrame(tick);
    });

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });

    return () => {
      cancelAnimationFrame(startRaf);
      cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <div
      className={`min-h-screen flex flex-col bg-white text-[#0b1d3a] font-tight ${
        ready ? "hal-ready" : ""
      }`}
    >
      <SplashScreen />
      <BowlGlowCanvas />

      {/* Floating white pill navbar */}
      <header
        className="hal-nav on fixed z-50 top-3 md:top-5 left-[var(--hal-gut)] right-[var(--hal-gut)] h-[54px] md:h-[60px] rounded-full bg-white flex items-center justify-between pl-[18px] md:pl-[22px] pr-[6px] md:pr-[10px]"
      >
        <Logo href="#hero" imageClassName="h-7 w-7" textClassName="text-[17px] font-medium tracking-[-0.02em]" />

        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-[31px] absolute left-1/2 -translate-x-1/2 text-[14px] font-medium tracking-[-0.005em] whitespace-nowrap"
        >
          {[
            { label: "Platform", href: "#statement" },
            { label: "Solutions", href: "#clinical-features" },
            { label: "Workflow", href: "#workflow" },
            { label: "Verification", href: "#verified-doctors" },
            { label: "FAQ", href: "#faq" },
          ].map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="relative py-1 text-[#0b1d3a]/90 hover:text-[#2855FF] transition-all duration-200 hover:-translate-y-[1px] after:content-[''] after:absolute after:left-0 after:bottom-0 after:h-[2px] after:w-full after:rounded-full after:bg-gradient-to-r after:from-[#2855FF] after:to-[#2fe0d0] after:origin-left after:scale-x-0 hover:after:scale-x-100 after:transition-transform after:duration-250"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center shrink-0">
          <Link
            href="/login"
            className="relative py-1 text-[14px] font-medium whitespace-nowrap text-[#0b1d3a]/90 hover:text-[#2855FF] transition-all duration-200 hover:-translate-y-[1px] after:content-[''] after:absolute after:left-[6px] md:after:left-[14px] after:right-0 after:bottom-0 after:h-[2px] after:rounded-full after:bg-gradient-to-r after:from-[#2855FF] after:to-[#2fe0d0] after:origin-left after:scale-x-0 hover:after:scale-x-100 after:transition-transform after:duration-250 pl-[6px] md:pl-[14px] pr-0"
          >
            Login
          </Link>
          <div className="hal-navcta flex justify-end shrink-0">
            <Link href="/register" className="hal-btn w-[146px] flex-none justify-start">
              <span className="hal-lbl">Get started</span>
              <span className="hal-dot" aria-hidden="true">
                <ChevronIcon />
              </span>
            </Link>
          </div>
        </div>
      </header>

      <main className="relative z-10 flex-1 overflow-x-clip">
        <MotionConfig reducedMotion="user">
        {/* Scene 1: Bowl-glow Hero */}
        <section id="hero" className="relative w-full px-[var(--hal-gut)] pt-[13vh] md:pt-[15vh] pb-14 md:pb-20">
          <h1
            ref={h1Ref}
            className="max-w-7xl mx-auto font-normal text-[7.4vw] md:text-[clamp(34px,4.4vw,66px)] leading-[1.03] tracking-[-0.035em] md:whitespace-nowrap text-[#0b1d3a]"
          >
            Meet <span className="hl text-[#5b7cf0]">MediAI</span>, your AI teammate
            <br />
            for connected care
          </h1>

          <EcosystemTrustShowcase />
        </section>

        {/* Scene 2: Centered Statement (always readable on scroll) */}
        <section ref={stmtSectionRef} id="statement" className="relative h-[78vh] min-h-[420px] flex items-center justify-center pointer-events-none px-4">
          <ScrollReveal direction="up" distance={24}>
            <p
              ref={stmtRef}
              className="text-center font-normal text-[23px] md:text-[clamp(22px,2.8vw,42px)] leading-[1.18] tracking-[-0.03em] text-[#0b1d3a] max-w-[15em] md:max-w-none mx-auto md:whitespace-nowrap [&_br]:hidden md:[&_br]:inline"
            >
              MediAI is an AI healthcare platform
              <br /> that connects patients, tracks vitals, scans prescriptions,
              <br /> coordinates doctors, triggers SOS and handles everything
              <br /> in between to keep care moving
            </p>
          </ScrollReveal>
        </section>

        {/* Scene 3: Dark Split (MUI + unslop) */}
        <DarkSplitSection
          splitRef={splitRef}
          h2Ref={h2Ref}
          mediaRef={mediaRef}
          rowOn={rowOn}
        />

        {/* Below-the-fold interactive MediAI sections on solid background */}
        <div className="relative z-20 bg-white font-sans">
          <section
            id="clinical-features"
            className="py-16 sm:py-24 bg-[#F4F8FF]/60 border-b border-[#DCE7F5] space-y-16 sm:space-y-24"
          >
            <EcosystemSection />
            <ConsultationPreviewSection />
            <RecordsAndEmergencySection onOpenSos={openEmergencySos} />
          </section>

          <WorkflowReportSection />
          <VerifiedDoctorsSection />
          <BenchmarksSection />
          <FaqSection />
        </div>
        </MotionConfig>
      </main>

      <div className="relative z-20 bg-gradient-to-b from-[#F4F8FF] via-[#EAF5FF] to-[#DFECFF] py-10 px-4 overflow-hidden border-t border-[#DCE7F5]">
        <Footer />
      </div>

      <GuestSosModal />
      <FloatingEmergencyScanButton />
    </div>
  );
}
