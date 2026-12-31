"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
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
import {
  paintRevealChars,
  REVEAL_COLORS,
  splitRevealChars,
  type RevealChar,
} from "@/components/landing/LetterReveal";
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

const NAV_LINKS = [
  { label: "Platform", href: "#statement" },
  { label: "Solutions", href: "#clinical-features" },
  { label: "Workflow", href: "#workflow" },
  { label: "Verification", href: "#verified-doctors" },
  { label: "FAQ", href: "#faq" },
] as const;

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
  const [glassNav, setGlassNav] = useState(false);

  const h1Ref = useRef<HTMLHeadingElement | null>(null);
  const h2Ref = useRef<HTMLHeadingElement | null>(null);
  const splitRef = useRef<HTMLElement | null>(null);
  const mediaRef = useRef<HTMLImageElement | null>(null);

  const openEmergencySos = () => {
    window.dispatchEvent(new CustomEvent("trigger-open-sos"));
  };

  useEffect(() => {
    if (!mobileMenuOpen) return;

    const prevHtmlOverflow = document.documentElement.style.overflow;
    const prevBodyOverflow = document.body.style.overflow;
    const prevBodyTouchAction = document.body.style.touchAction;

    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";
    document.body.style.touchAction = "none";

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.body.style.overflow = prevBodyOverflow;
      document.body.style.touchAction = prevBodyTouchAction;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [mobileMenuOpen]);

  useEffect(() => {
    const h1El = h1Ref.current;
    const h2El = h2Ref.current;
    const splitEl = splitRef.current;
    const mediaEl = mediaRef.current;

    if (!h1El || !h2El || !splitEl || !mediaEl) return;

    const originalH1 = h1El.innerHTML;
    const originalH2 = h2El.innerHTML;

    const h1Chars: RevealChar[] = splitRevealChars(h1El);
    const h2Chars: RevealChar[] = splitRevealChars(h2El);

    paintRevealChars(h1Chars, 0, 0.35, REVEAL_COLORS.ink, REVEAL_COLORS.accent, REVEAL_COLORS.white);
    paintRevealChars(h2Chars, 1, 0.28, REVEAL_COLORS.ink, REVEAL_COLORS.accent, REVEAL_COLORS.white);
    setRowOn(true);

    const onScroll = () => {
      const vh = Math.max(window.innerHeight, 1);

      const statementEl = document.getElementById("statement");
      if (statementEl) {
        const rect = statementEl.getBoundingClientRect();
        const scrollableDistance = Math.max(statementEl.offsetHeight - vh, 1);
        const rawProgress = clamp(-rect.top / scrollableDistance, 0, 1);
        setGlassNav(rawProgress >= 0.94);
      }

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
      h1El.innerHTML = originalH1;
      h2El.innerHTML = originalH2;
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

      {/* Floating white pill navbar -> liquid glass after hero */}
      <header
        className={`hal-nav on fixed z-50 top-3 md:top-5 inset-x-(--hal-gut) h-13 md:h-13.5 rounded-full flex items-center justify-between pl-4.5 md:pl-5.5 pr-1.5 transition-[background-color,border-color,box-shadow,backdrop-filter] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          glassNav
            ? "bg-white/45 backdrop-blur-xl backdrop-saturate-150 border border-white/75 shadow-[0_12px_36px_-10px_rgba(11,29,58,0.18),inset_0_1px_1px_rgba(255,255,255,0.9),inset_0_-1px_1px_rgba(255,255,255,0.35)]"
            : "bg-white border border-transparent"
        }`}
      >
        <Logo href="#hero" imageClassName="h-7 w-7" textClassName="text-[17px] font-medium tracking-[-0.02em]" />

        <nav
          aria-label="Primary navigation"
          className="hidden lg:flex items-center gap-6 xl:gap-8 xl:absolute xl:left-1/2 xl:-translate-x-1/2 text-[14px] font-medium tracking-[-0.005em] whitespace-nowrap"
        >
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="relative py-1 text-[#0b1d3a]/90 hover:text-[#2855FF] transition-all duration-200 hover:-translate-y-px after:content-[''] after:absolute after:left-0 after:bottom-0 after:h-0.5 after:w-full after:rounded-full after:bg-linear-to-r after:from-[#2855FF] after:to-[#55D8F2] after:origin-left after:scale-x-0 hover:after:scale-x-100 after:transition-transform after:duration-250"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center shrink-0">
          <Link
            href="/login"
            className="hidden md:inline-block relative py-1 text-[14px] font-medium whitespace-nowrap text-[#0b1d3a]/90 hover:text-cobalt transition-all duration-200 hover:-translate-y-px after:content-[''] after:absolute after:left-1.5 md:after:left-3 after:right-0 after:bottom-0 after:h-0.5 after:rounded-full after:bg-linear-to-r after:from-cobalt after:to-cyan-signal after:origin-left after:scale-x-0 hover:after:scale-x-100 after:transition-transform after:duration-250 pl-1.5 md:pl-3 pr-0"
          >
            Login
          </Link>
          <div className="hal-navcta hidden md:flex justify-end shrink-0">
            <Link href="/register" className="hal-btn w-34.5 flex-none justify-start">
              <span className="hal-lbl">Get started</span>
              <span className="hal-dot" aria-hidden="true">
                <ChevronIcon />
              </span>
            </Link>
          </div>
          <button
            type="button"
            aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="lg:hidden ml-2 inline-flex items-center justify-center w-10 h-10 rounded-full text-[#0b1d3a] hover:bg-[#F4F8FF] transition-colors"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </header>

      <AnimatePresence>
        {mobileMenuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              onClick={() => setMobileMenuOpen(false)}
              aria-hidden="true"
              className="fixed inset-0 z-40 bg-[#0b1d3a]/20 backdrop-blur-[2px] touch-none lg:hidden"
            />
            <motion.div
              initial={{ opacity: 0, y: -10, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.98 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="fixed inset-x-(--hal-gut) top-[72px] z-50 rounded-3xl bg-white/95 backdrop-blur-xl border border-[#DCE7F5] p-4 shadow-[0_24px_48px_-16px_rgba(11,29,58,0.18)] lg:hidden"
            >
              <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
                {NAV_LINKS.map((item) => (
                  <a
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className="px-3.5 py-2.5 rounded-xl text-[15px] font-medium text-[#0b1d3a] hover:bg-[#F4F8FF] hover:text-[#2855FF] transition-colors"
                  >
                    {item.label}
                  </a>
                ))}
              </nav>
              <div className="md:hidden mt-3 pt-3 border-t border-[#E6EEF8] flex items-center gap-2.5">
                <Link
                  href="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex-1 inline-flex items-center justify-center h-10 rounded-full border border-[#DCE7F5] text-[14px] font-medium text-[#0b1d3a] hover:bg-[#F4F8FF] transition-colors"
                >
                  Login
                </Link>
                <Link
                  href="/register"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex-1 inline-flex items-center justify-center h-10 rounded-full bg-[#2855FF] text-[14px] font-medium text-white hover:bg-[#1E40AF] transition-colors"
                >
                  Get started
                </Link>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <main className="relative z-10 flex-1 overflow-x-clip">
        <MotionConfig reducedMotion="user">
        {/* Scene 1: Bowl-glow Hero */}
        <section id="hero" className="relative w-full px-(--hal-gut) pt-[16vh] md:pt-[19vh] pb-14 md:pb-20">
          <h1
            ref={h1Ref}
            className="max-w-7xl mx-auto font-normal text-[7.4vw] md:text-[clamp(34px,4.4vw,66px)] leading-[1.03] tracking-[-0.035em] md:whitespace-nowrap text-[#0b1d3a]"
          >
            Meet <span className="hl text-[#122666]">MediAI</span>, your AI teammate
            <br />
            for connected care
          </h1>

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
          <section
            id="clinical-features"
            className="py-16 sm:py-24 bg-surface-subtle/60 border-b border-border-hairline space-y-16 sm:space-y-24"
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

      <div className="relative z-20 bg-linear-to-b from-surface-subtle via-surface-tint to-[#DFECFF] py-10 px-4 overflow-hidden border-t border-border-hairline">
        <Footer />
      </div>

      <GuestSosModal />
      <FloatingEmergencyScanButton />
    </div>
  );
}
