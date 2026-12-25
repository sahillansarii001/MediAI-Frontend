"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowUp } from "lucide-react";
import Logo from "@/components/shared/Logo";
import { GuestSosModal } from "@/components/emergency/GuestSosModal";
import { FloatingEmergencyScanButton } from "@/components/emergency/FloatingEmergencyScanButton";
import { BowlGlowCanvas } from "@/components/landing/BowlGlowCanvas";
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
        stroke="#0b1d3a"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function LandingPage() {
  const [ready, setReady] = useState(false);
  const [navOn, setNavOn] = useState(false);
  const [rowOn, setRowOn] = useState(false);

  const h1Ref = useRef<HTMLHeadingElement | null>(null);
  const stmtRef = useRef<HTMLParagraphElement | null>(null);
  const h2Ref = useRef<HTMLHeadingElement | null>(null);
  const splitRef = useRef<HTMLElement | null>(null);
  const mediaRef = useRef<HTMLImageElement | null>(null);

  const openEmergencySos = () => {
    window.dispatchEvent(new CustomEvent("trigger-open-sos"));
  };

  useEffect(() => {
    const h1El = h1Ref.current;
    const stmtEl = stmtRef.current;
    const h2El = h2Ref.current;
    const splitEl = splitRef.current;
    const mediaEl = mediaRef.current;

    if (!h1El || !stmtEl || !h2El || !splitEl || !mediaEl) return;

    const h1Chars: RevealChar[] = splitRevealChars(h1El);
    const stmtChars: RevealChar[] = splitRevealChars(stmtEl);
    const h2Chars: RevealChar[] = splitRevealChars(h2El);

    paintRevealChars(h1Chars, 0, 0.35, REVEAL_COLORS.ink, REVEAL_COLORS.accent, REVEAL_COLORS.white);
    paintRevealChars(stmtChars, 0, 0.16, REVEAL_COLORS.ink, REVEAL_COLORS.accent, REVEAL_COLORS.white);
    paintRevealChars(h2Chars, 0, 0.35, REVEAL_COLORS.white, REVEAL_COLORS.darkAccent, REVEAL_COLORS.darkGhost);

    const onScroll = () => {
      const vh = Math.max(window.innerHeight, 1);
      const q = window.scrollY / vh;

      const sRise = clamp((q - 0.69) / 0.74, 0, 1);
      const yOff = 0.205 * Math.pow(1 - sRise, 2) * vh;
      stmtEl.style.transform = `translateY(${yOff.toFixed(1)}px)`;

      const pStmt = clamp((q - 0.56) / 2.03, 0, 1);
      paintRevealChars(
        stmtChars,
        pStmt,
        0.16,
        REVEAL_COLORS.ink,
        REVEAL_COLORS.accent,
        REVEAL_COLORS.white
      );
      setNavOn(pStmt > 0.4);

      const splitTop = splitEl.getBoundingClientRect().top;
      const p2 = clamp((0.8 - splitTop / vh) / 0.65, 0, 1);
      paintRevealChars(
        h2Chars,
        p2,
        0.35,
        REVEAL_COLORS.white,
        REVEAL_COLORS.darkAccent,
        REVEAL_COLORS.darkGhost
      );
      setRowOn(p2 > 0.92);

      const shipP = clamp(1 - splitTop / vh, 0, 1);
      const scale = 1.08 - 0.08 * shipP;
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
      <BowlGlowCanvas />

      {/* Floating white pill navbar */}
      <header
        className={`hal-nav fixed z-50 top-3 md:top-5 left-[var(--hal-gut)] right-[var(--hal-gut)] h-[54px] md:h-[60px] rounded-full bg-white flex items-center justify-between pl-[18px] md:pl-[22px] pr-[6px] md:pr-[10px] ${
          navOn ? "on" : ""
        }`}
      >
        <Logo href="#hero" imageClassName="h-7 w-7" textClassName="text-[17px] font-medium tracking-[-0.02em]" />

        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-[31px] absolute left-1/2 -translate-x-1/2 text-[14px] font-medium tracking-[-0.005em] whitespace-nowrap"
        >
          <a href="#statement" className="opacity-[0.92] hover:opacity-55 transition-opacity duration-200">
            Platform
          </a>
          <a href="#clinical-features" className="opacity-[0.92] hover:opacity-55 transition-opacity duration-200">
            Solutions
          </a>
          <a href="#workflow" className="opacity-[0.92] hover:opacity-55 transition-opacity duration-200">
            Workflow
          </a>
          <a href="#verified-doctors" className="opacity-[0.92] hover:opacity-55 transition-opacity duration-200">
            Doctors
          </a>
          <a href="#faq" className="opacity-[0.92] hover:opacity-55 transition-opacity duration-200">
            FAQ
          </a>
        </nav>

        <div className="flex items-center shrink-0">
          <Link
            href="/login"
            className={`text-[14px] font-medium whitespace-nowrap transition-[padding,opacity] duration-300 hover:opacity-60 ${
              navOn ? "pl-[6px] md:pl-[14px] pr-0" : "px-[6px] md:px-[14px]"
            }`}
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

      <main className="relative z-10 flex-1">
        {/* Scene 1: Bowl-glow Hero */}
        <section id="hero" className="relative h-screen min-h-[640px] w-full">
          <h1
            ref={h1Ref}
            className="absolute left-[var(--hal-gut)] right-[var(--hal-gut)] md:right-auto top-[17vh] md:top-[21.5vh] font-normal text-[7.4vw] md:text-[clamp(34px,4.65vw,70px)] leading-[1.03] tracking-[-0.035em] md:whitespace-nowrap text-[#0b1d3a]"
          >
            Meet <span className="hl text-[#5b7cf0]">MediAI</span>, your AI teammate
            <br />
            for connected care
          </h1>

          <p
            className="hal-fade-up absolute left-[var(--hal-gut)] top-[44vh] md:top-[58vh] text-[clamp(15px,1.28vw,19px)] tracking-[-0.015em] text-[#1d2f4f]"
            style={{ "--d": "1.15s" } as React.CSSProperties}
          >
            Patients, doctors, and hospitals trust MediAI
          </p>

          <Link
            href="/register"
            className="hal-btn hal-btn-lg hal-fade-up absolute left-[var(--hal-gut)] bottom-[6vh] md:bottom-[7.5vh]"
            style={{ "--d": "1.3s" } as React.CSSProperties}
          >
            <span>Get started</span>
            <span className="hal-dot" aria-hidden="true">
              <ChevronIcon />
            </span>
          </Link>

          {/* 4x2 Healthcare Partner / Capability Wordmarks */}
          <div
            className="absolute left-0 right-0 md:left-auto w-full md:w-1/2 top-[50vh] bottom-[18vh] md:top-[55vh] md:bottom-0 grid grid-cols-4 grid-rows-2"
            aria-label="MediAI clinical ecosystem pillars"
          >
            {[
              {
                delay: "1.25s",
                content: (
                  <span className="inline-flex items-center gap-[7px] text-[11px] md:text-[13px] font-semibold tracking-[0.06em] whitespace-nowrap">
                    <svg className="h-5 w-auto" viewBox="0 0 28 20" fill="none" aria-hidden="true">
                      <path d="M2 10h5l2.5-5 4 10 2.5-5H26" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    <span className="hidden md:inline">VITALS</span>
                  </span>
                ),
              },
              {
                delay: "1.32s",
                content: (
                  <span className="font-[Georgia,serif] font-bold italic text-[12px] md:text-[15px] tracking-[0.02em] whitespace-nowrap">
                    MediCare
                  </span>
                ),
              },
              {
                delay: "1.39s",
                content: (
                  <span className="inline-flex items-center gap-[7px] text-[11px] md:text-[13px] font-semibold tracking-[0.06em] whitespace-nowrap">
                    <svg className="h-5 w-auto" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                      <rect x="2" y="8" width="4" height="10" rx="1" />
                      <rect x="8" y="3" width="4" height="15" rx="1" />
                      <rect x="14" y="6" width="4" height="12" rx="1" />
                    </svg>
                    <span className="hidden md:inline">REPORTS</span>
                  </span>
                ),
              },
              {
                delay: "1.46s",
                content: (
                  <span className="inline-flex items-center gap-[7px] text-[11px] font-medium tracking-[0.22em] whitespace-nowrap">
                    <svg className="h-5 w-auto" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                      <path d="M10 3v14M3 10h14" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
                    </svg>
                    <span className="hidden md:inline">TRIAGE</span>
                  </span>
                ),
              },
              {
                delay: "1.42s",
                content: (
                  <span className="text-[11px] md:text-[15px] font-extrabold tracking-[-0.02em] border-2 border-current rounded-[4px] px-[5px] md:px-[7px] py-[2px] leading-tight whitespace-nowrap">
                    TELEMED
                  </span>
                ),
              },
              {
                delay: "1.49s",
                content: (
                  <span className="inline-flex items-center gap-[7px] text-[11px] md:text-[13px] font-semibold tracking-[0.06em] whitespace-nowrap">
                    <svg className="h-5 w-auto" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                      <path d="M5 3v14M15 3v14M5 10h10" stroke="currentColor" strokeWidth="2.6" strokeLinecap="square" />
                    </svg>
                    <span className="hidden md:inline">HOSPITALS</span>
                  </span>
                ),
              },
              {
                delay: "1.56s",
                content: (
                  <span className="inline-flex items-center gap-[7px] text-[15px] font-medium whitespace-nowrap">
                    <svg className="h-5 w-auto" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                      <circle cx="10" cy="10" r="7" stroke="currentColor" strokeWidth="2" />
                      <circle cx="10" cy="10" r="2.4" fill="currentColor" />
                    </svg>
                    <span className="hidden md:inline">ocrvault</span>
                  </span>
                ),
              },
              {
                delay: "1.63s",
                content: (
                  <span className="inline-flex items-center gap-[7px] text-[11px] font-semibold tracking-[0.2em] whitespace-nowrap">
                    <svg className="h-5 w-auto" viewBox="0 0 22 20" fill="currentColor" aria-hidden="true">
                      <path d="M11 2 19 6v5c0 4.5-3.4 7.8-8 9-4.6-1.2-8-4.5-8-9V6l8-4Z" />
                    </svg>
                    <span className="hidden md:inline">SOS CARE</span>
                  </span>
                ),
              },
            ].map((item, idx) => (
              <div
                key={idx}
                className="hal-fade-up relative flex items-center justify-center text-[#3e4d68] p-2 before:content-[''] before:absolute before:left-0 before:top-0 before:bottom-0 before:w-px before:bg-gradient-to-b before:from-[#0b1d3a]/[0.08] before:to-[#0b1d3a]/[0.05] nth-[n+5]:after:content-[''] nth-[n+5]:after:absolute nth-[n+5]:after:top-0 nth-[n+5]:after:left-0 nth-[n+5]:after:right-0 nth-[n+5]:after:h-px nth-[n+5]:after:bg-[#0b1d3a]/[0.06]"
                style={{ "--d": item.delay } as React.CSSProperties}
              >
                {item.content}
              </div>
            ))}
          </div>
        </section>

        {/* Scene 2: Pinned Statement */}
        <section id="statement" className="relative h-[306vh] -mt-[31vh] pointer-events-none">
          <div className="sticky top-0 h-screen">
            <p
              ref={stmtRef}
              className="absolute top-[41.5vh] left-0 right-0 text-center font-normal text-[23px] md:text-[clamp(20px,2.8vw,42px)] leading-[1.16] tracking-[-0.03em] text-[#0b1d3a] max-w-[15em] md:max-w-none mx-auto px-4 md:px-0 md:whitespace-nowrap will-change-transform [&_br]:hidden md:[&_br]:inline"
            >
              MediAI is an AI healthcare platform
              <br /> that connects patients, tracks vitals, scans prescriptions,
              <br /> coordinates doctors, triggers SOS and handles everything
              <br /> in between to keep care moving
            </p>
          </div>
        </section>

        {/* Scene 3: Dark Split */}
        <section
          ref={splitRef}
          id="split"
          className="relative z-20 bg-[#0e1f3d] text-white min-h-screen grid grid-cols-1 md:grid-cols-[58.3%_41.7%] grid-rows-[auto_70vh] md:grid-rows-none"
        >
          <div className="relative pl-[var(--hal-gut)] md:pb-[10vh] before:content-[''] before:absolute before:left-[var(--hal-gut)] before:top-0 before:bottom-0 before:w-px before:bg-white/[0.12]">
            <h2
              ref={h2Ref}
              className="font-normal text-[clamp(32px,3.15vw,48px)] leading-[1.08] tracking-[-0.03em] pt-[16vh] md:pt-[21vh] pr-[6vw] md:pr-0 pl-[6vw] md:pl-[6.2vw]"
            >
              Connected care that works
              <br />
              like clinicians do
            </h2>

            <div
              className={`hal-row mt-[6.4vh] border-t border-white/[0.12] grid grid-cols-1 md:grid-cols-[1fr_1.05fr] gap-6 pt-[3vh] pr-[6vw] pb-[6vh] md:pb-0 pl-[6vw] md:pl-[6.2vw] ${
                rowOn ? "on" : ""
              }`}
            >
              <h3 className="font-normal text-[clamp(17px,1.4vw,21px)] tracking-[-0.015em]">
                Patients &amp; clinicians
              </h3>
              <p className="text-[clamp(13px,1.1vw,16px)] leading-[1.38] text-white/50 max-w-[20em]">
                <strong className="text-white font-medium">
                  Triage faster. Document less. Stop chasing records.
                </strong>{" "}
                MediAI runs scheduling, OCR vaults, video consults, and physician-approved drafts — so your team stays focused on care and safety.
              </p>
            </div>
          </div>

          <div className="relative overflow-hidden bg-[#091426]">
            <img
              ref={mediaRef}
              src="/landing/hero-ecosystem.jpg"
              alt="Connected hospital clinical wing, physician telemedicine suite, and patient care space"
              className="absolute inset-0 w-full h-full object-cover origin-[50%_60%] scale-[1.08] will-change-transform"
            />
          </div>
        </section>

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
      </main>

      <footer className="relative z-20 bg-[#101B36] text-white font-sans">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 py-14 space-y-10">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10">
            <div className="lg:col-span-5 space-y-4">
              <Logo href="#hero" variant="light" />
              <p className="text-sm text-[#C8D7EC] max-w-sm leading-relaxed">
                One connected healthcare platform uniting patients, doctors, and hospitals through consultations, OCR records, and physician-approved documentation.
              </p>
            </div>

            <div className="lg:col-span-3 space-y-2.5 text-sm">
              <h3 className="font-medium text-[#55D8F2] text-xs mb-3">Sections</h3>
              {LANDING_NAV_ITEMS.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  className="block text-[#C8D7EC] hover:text-white transition-colors duration-150"
                >
                  {item.label}
                </a>
              ))}
            </div>

            <div className="lg:col-span-4 space-y-2.5 text-sm">
              <h3 className="font-medium text-[#55D8F2] text-xs mb-3">Access</h3>
              <Link href="/login" className="block text-[#C8D7EC] hover:text-white transition-colors duration-150">
                Sign in
              </Link>
              <Link href="/register" className="block text-[#C8D7EC] hover:text-white transition-colors duration-150">
                Create account
              </Link>
              <Link href="/emergency-scan" className="block text-[#C8D7EC] hover:text-white transition-colors duration-150">
                Emergency face scan
              </Link>
              <Link href="/testimonials" className="block text-[#C8D7EC] hover:text-white transition-colors duration-150">
                Testimonials
              </Link>
            </div>
          </div>

          <div className="pt-8 border-t border-white/15 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#C8D7EC]">
            <span>© 2026 MediAI. All rights reserved.</span>
            <a
              href="#hero"
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-white/20 hover:bg-white/10 text-white transition-colors duration-150"
            >
              <span>Back to top</span>
              <ArrowUp size={14} strokeWidth={1.6} />
            </a>
          </div>
        </div>
      </footer>

      <GuestSosModal />
      <FloatingEmergencyScanButton />
    </div>
  );
}
