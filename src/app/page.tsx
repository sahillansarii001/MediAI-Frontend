"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { MotionConfig } from "framer-motion";
import { Menu, X } from "lucide-react";
import Logo from "@/components/shared/Logo";
import { SplashScreen } from "@/components/shared/SplashScreen";
import Footer from "@/components/landing/Footer";
import { GuestSosModal } from "@/components/emergency/GuestSosModal";
import { FloatingEmergencyScanButton } from "@/components/emergency/FloatingEmergencyScanButton";
import { BowlGlowCanvas } from "@/components/landing/BowlGlowCanvas";
import { DarkSplitSection } from "@/components/landing/DarkSplitSection";
import { EcosystemTrustShowcase } from "@/components/landing/EcosystemTrustShowcase";
import { TypingStatement } from "@/components/landing/TypingStatement";
import { DoctorDiscoverySection } from "@/components/landing/DoctorDiscoverySection";
import { FinalCtaSection } from "@/components/landing/FinalCtaSection";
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

const STATEMENT_LINES = [
  "MediAI is an AI healthcare platform",
  "that connects patients, tracks vitals, scans prescriptions,",
  "coordinates doctors, triggers SOS and handles everything",
  "in between to keep care moving",
] as const;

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
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const h1Ref = useRef<HTMLHeadingElement | null>(null);
  const h2Ref = useRef<HTMLHeadingElement | null>(null);
  const splitRef = useRef<HTMLElement | null>(null);
  const mediaRef = useRef<HTMLImageElement | null>(null);

  const openEmergencySos = () => {
    window.dispatchEvent(new CustomEvent("trigger-open-sos"));
  };

  useEffect(() => {
    const h1El = h1Ref.current;
    const h2El = h2Ref.current;
    const splitEl = splitRef.current;
    const mediaEl = mediaRef.current;

    if (!h1El || !h2El || !splitEl || !mediaEl) return;

    const h1Chars: RevealChar[] = splitRevealChars(h1El);
    const h2Chars: RevealChar[] = splitRevealChars(h2El);

    paintRevealChars(h1Chars, 0, 0.35, REVEAL_COLORS.ink, REVEAL_COLORS.accent, REVEAL_COLORS.white);
    paintRevealChars(h2Chars, 1, 0.28, REVEAL_COLORS.ink, REVEAL_COLORS.accent, REVEAL_COLORS.white);
    setRowOn(true);

    const onScroll = () => {
      const vh = Math.max(window.innerHeight, 1);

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

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileMenuOpen]);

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
          className="hidden md:flex items-center gap-[28px] absolute left-1/2 -translate-x-1/2 text-[14px] font-medium tracking-[-0.005em] whitespace-nowrap"
        >
          {[
            { label: "Platform", href: "#statement" },
            { label: "Find Doctor", href: "#find-doctor" },
            { label: "Solutions", href: "#clinical-features" },
            { label: "Workflow", href: "#workflow" },
            { label: "Verification", href: "#verified-doctors" },
            { label: "FAQ", href: "#faq" },
          ].map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="relative py-1 text-[#0b1d3a]/90 hover:text-[#2855FF] transition-all duration-200 hover:-translate-y-[1px] after:content-[''] after:absolute after:left-0 after:bottom-0 after:h-[2px] after:w-full after:rounded-full after:bg-gradient-to-r after:from-[#2855FF] after:to-[#55D8F2] after:origin-left after:scale-x-0 hover:after:scale-x-100 after:transition-transform after:duration-250"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-1 shrink-0">
          <Link
            href="/login"
            className="hidden sm:inline-flex items-center min-h-[44px] relative py-1 text-[14px] font-medium whitespace-nowrap text-[#0b1d3a]/90 hover:text-[#2855FF] transition-all duration-200 hover:-translate-y-[1px] after:content-[''] after:absolute after:left-[6px] md:after:left-[14px] after:right-0 after:bottom-2.5 after:h-[2px] after:rounded-full after:bg-gradient-to-r after:from-[#2855FF] after:to-[#55D8F2] after:origin-left after:scale-x-0 hover:after:scale-x-100 after:transition-transform after:duration-250 pl-[6px] md:pl-[14px] pr-0"
          >
            Login
          </Link>
          <div className="hal-navcta hidden sm:flex justify-end shrink-0">
            <Link href="/register" className="hal-btn w-[146px] flex-none justify-start">
              <span className="hal-lbl">Get started</span>
              <span className="hal-dot" aria-hidden="true">
                <ChevronIcon />
              </span>
            </Link>
          </div>
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-full text-[#0b1d3a] hover:bg-[#F4F8FF] transition-colors cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </header>

      {/* Mobile navigation drawer */}
      {mobileMenuOpen && (
        <div
          id="mobile-nav-drawer"
          className="md:hidden fixed inset-x-[var(--hal-gut)] top-[72px] z-50 rounded-2xl bg-white border border-[#DCE7F5] shadow-[0_24px_48px_-16px_rgba(11,29,58,0.2)] p-4 space-y-1.5"
        >
          {[
            { label: "Platform", href: "#statement" },
            { label: "Find Doctor", href: "#find-doctor" },
            { label: "Solutions", href: "#clinical-features" },
            { label: "Workflow", href: "#workflow" },
            { label: "Verification", href: "#verified-doctors" },
            { label: "FAQ", href: "#faq" },
          ].map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center min-h-[44px] px-3 rounded-xl text-[15px] font-medium text-[#0b1d3a] hover:bg-[#F4F8FF] hover:text-[#2855FF] transition-colors"
            >
              {item.label}
            </a>
          ))}
          <div className="pt-2 mt-2 border-t border-[#EEF3FB] flex items-center gap-2.5">
            <Link
              href="/login"
              onClick={() => setMobileMenuOpen(false)}
              className="flex-1 inline-flex items-center justify-center min-h-[44px] rounded-full border border-[#DCE7F5] text-[14px] font-medium text-[#0b1d3a] hover:bg-[#F4F8FF]"
            >
              Login
            </Link>
            <Link
              href="/register"
              onClick={() => setMobileMenuOpen(false)}
              className="flex-1 inline-flex items-center justify-center min-h-[44px] rounded-full bg-[#2855FF] text-[14px] font-medium text-white hover:bg-[#1E44D9]"
            >
              Get started
            </Link>
          </div>
        </div>
      )}

      <main className="relative z-10 flex-1 overflow-x-clip">
        <MotionConfig reducedMotion="user">
        {/* Scene 1: Bowl-glow Hero */}
        <section id="hero" className="relative w-full px-[var(--hal-gut)] pt-[13vh] md:pt-[15vh] pb-14 md:pb-20">
          <div className="max-w-7xl mx-auto">
            <h1
              ref={h1Ref}
              className="font-normal text-[7.6vw] md:text-[clamp(36px,4.6vw,68px)] leading-[1.03] tracking-[-0.035em] text-[#0b1d3a]"
            >
              Healthcare, <span className="hl text-[#5b7cf0]">connected.</span>
              <br />
              Care, reimagined.
            </h1>

            <div className="mt-5 md:mt-6 flex flex-col md:flex-row md:items-center justify-between gap-5">
              <p className="text-[15.5px] md:text-[17px] leading-[1.55] text-[#4B5B7C] max-w-xl">
                Connect with trusted doctors, manage your medical records, and experience smarter healthcare through one intelligent platform.
              </p>
              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <Link href="/patient/doctor-recommendation" className="hal-btn min-h-[44px]">
                  <span>Find a Doctor</span>
                  <span className="hal-dot" aria-hidden="true">
                    <ChevronIcon />
                  </span>
                </Link>
                <a
                  href="#clinical-features"
                  className="inline-flex items-center justify-center min-h-[44px] rounded-full border border-[#DCE7F5] bg-white/90 hover:bg-[#F4F8FF] hover:border-[#2855FF] px-5 py-2.5 text-[13.5px] font-medium text-[#0b1d3a] transition-all duration-200"
                >
                  Explore MediAI
                </a>
              </div>
            </div>
          </div>

          <EcosystemTrustShowcase />
        </section>

        {/* Scene 2: Scroll-pinned Statement Typing Reveal */}
        <TypingStatement
          id="statement"
          lines={STATEMENT_LINES}
          className="text-center font-normal text-[23px] md:text-[clamp(22px,2.8vw,42px)] leading-[1.18] tracking-[-0.03em] text-[#0b1d3a] max-w-[15em] md:max-w-none mx-auto md:whitespace-nowrap [&_br]:hidden md:[&_br]:inline"
        />

        {/* Scene 3: Dark Split (MUI + unslop) */}
        <DarkSplitSection
          splitRef={splitRef}
          h2Ref={h2Ref}
          mediaRef={mediaRef}
          rowOn={rowOn}
        />

        {/* Below-the-fold interactive MediAI sections on solid background */}
        <div className="relative z-20 bg-white font-sans">
          <DoctorDiscoverySection />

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
          <FinalCtaSection onOpenSos={openEmergencySos} />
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
