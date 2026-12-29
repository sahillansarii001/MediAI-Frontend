"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion, useReducedMotion, useScroll, useTransform, AnimatePresence } from "framer-motion";
import { ArrowRight, CheckCircle2, FileText, Menu, ShieldCheck, Stethoscope, Video, X } from "lucide-react";
import Logo from "@/components/shared/Logo";

const NAV_ITEMS = [
  { label: "Ecosystem", href: "#ecosystem" },
  { label: "Find Doctor", href: "#find-doctor" },
  { label: "Consult", href: "#consultations" },
  { label: "Reports", href: "#workflow" },
  { label: "Records", href: "#records" },
  { label: "Emergency", href: "#emergency" },
] as const;

const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function NorMaNavbar() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <>
      <header className="hal-nav on fixed z-50 top-3 md:top-5 left-[var(--hal-gut)] right-[var(--hal-gut)] h-[56px] md:h-[60px] rounded-full bg-white/95 backdrop-blur-md border border-[#DCE7F5]/80 flex items-center justify-between pl-4 md:pl-6 pr-2">
        <Logo href="#hero" imageClassName="h-7 w-7" textClassName="text-[17px] font-semibold tracking-[-0.02em]" />

        <nav
          aria-label="Primary navigation"
          className="hidden lg:flex items-center gap-7 text-[14px] font-medium tracking-[-0.005em] whitespace-nowrap"
        >
          {NAV_ITEMS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="relative py-1.5 text-[#0b1d3a]/85 hover:text-[#2855FF] transition-colors duration-200 after:content-[''] after:absolute after:left-0 after:bottom-0 after:h-[2px] after:w-full after:rounded-full after:bg-[#2855FF] after:origin-left after:scale-x-0 hover:after:scale-x-100 after:transition-transform after:duration-200"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2 shrink-0">
          <Link
            href="/login"
            className="hidden sm:inline-flex items-center h-[40px] px-3.5 text-[14px] font-medium text-[#0b1d3a]/85 hover:text-[#2855FF] transition-colors"
          >
            Login
          </Link>
          <div className="hal-navcta hidden sm:flex justify-end shrink-0">
            <Link href="/register" className="hal-btn w-[146px] flex-none justify-start">
              <span className="hal-lbl">Get started</span>
              <span className="hal-dot" aria-hidden="true">
                <ArrowRight className="w-3 h-3 text-[#2855FF]" />
              </span>
            </Link>
          </div>

          <button
            type="button"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="lg:hidden inline-flex items-center justify-center w-11 h-11 rounded-full text-[#0b1d3a] hover:bg-[#F4F8FF] transition-colors"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </header>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.24, ease: EASE_OUT }}
            className="fixed inset-x-4 top-[78px] z-40 rounded-3xl bg-white border border-[#DCE7F5] p-5 shadow-[0_24px_48px_-16px_rgba(11,29,58,0.18)] lg:hidden"
          >
            <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
              {NAV_ITEMS.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center justify-between min-h-[44px] px-3 rounded-xl text-[15px] font-medium text-[#0b1d3a] hover:bg-[#F4F8FF] hover:text-[#2855FF] transition-colors"
                >
                  <span>{item.label}</span>
                  <ArrowRight className="w-4 h-4 opacity-50" />
                </a>
              ))}
            </nav>
            <div className="mt-4 pt-4 border-t border-[#DCE7F5] grid grid-cols-2 gap-3">
              <Link
                href="/login"
                onClick={() => setMobileOpen(false)}
                className="inline-flex items-center justify-center min-h-[44px] rounded-full border border-[#DCE7F5] text-[14px] font-medium text-[#0b1d3a] hover:bg-[#F4F8FF]"
              >
                Login
              </Link>
              <Link
                href="/register"
                onClick={() => setMobileOpen(false)}
                className="inline-flex items-center justify-center min-h-[44px] rounded-full bg-[#2855FF] text-[14px] font-medium text-white hover:bg-[#1E44D9]"
              >
                Get started
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

export function NorMaHeroSection() {
  const prefersReducedMotion = useReducedMotion();
  const heroRef = useRef<HTMLElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });

  const mediaY = useTransform(scrollYProgress, [0, 1], [0, 48]);
  const cardLeftY = useTransform(scrollYProgress, [0, 1], [0, -28]);
  const cardRightY = useTransform(scrollYProgress, [0, 1], [0, -44]);

  useEffect(() => {
    // Ensure heroRef stays mounted for scroll transforms
  }, []);

  return (
    <section
      id="hero"
      ref={heroRef}
      className="relative w-full px-[var(--hal-gut)] pt-28 sm:pt-32 lg:pt-36 pb-16 lg:pb-24 overflow-hidden"
    >
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Editorial Headline & CTAs */}
          <div className="lg:col-span-6 space-y-6">
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease: EASE_OUT }}
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#F4F8FF] border border-[#DCE7F5] text-[13px] font-medium text-[#1E44D9]"
            >
              <span className="w-2 h-2 rounded-full bg-[#2855FF]" />
              <span>AI-assisted healthcare coordination</span>
            </motion.div>

            <motion.h1
              initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.08, ease: EASE_OUT }}
              className="font-[var(--font-display)] font-semibold text-[clamp(38px,5.2vw,68px)] leading-[1.03] tracking-[-0.035em] text-[#0b1d3a]"
            >
              Healthcare, connected.{" "}
              <span className="text-[#2855FF]">Care, reimagined.</span>
            </motion.h1>

            <motion.p
              initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.16, ease: EASE_OUT }}
              className="text-[16.5px] sm:text-[18px] leading-[1.6] text-[#4B5B7C] max-w-[540px]"
            >
              Connect with trusted doctors, manage your medical records, and experience smarter healthcare through one intelligent platform.
            </motion.p>

            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.24, ease: EASE_OUT }}
              className="flex flex-wrap items-center gap-3.5 pt-2"
            >
              <Link
                href="/register?role=patient"
                className="group inline-flex items-center gap-3 min-h-[48px] pl-6 pr-5 rounded-full bg-[#2855FF] text-white text-[15px] font-medium hover:bg-[#1E44D9] transition-all duration-200 hover:-translate-y-0.5 shadow-[0_14px_28px_-12px_rgba(40,85,255,0.5)]"
              >
                <span>Find a Doctor</span>
                <span className="w-6 h-6 rounded-full bg-white/15 flex items-center justify-center group-hover:translate-x-0.5 transition-transform">
                  <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </Link>

              <a
                href="#ecosystem"
                className="inline-flex items-center gap-2 min-h-[48px] px-6 rounded-full bg-white border border-[#DCE7F5] text-[#0b1d3a] text-[15px] font-medium hover:border-[#2855FF]/40 hover:bg-[#F4F8FF] transition-all duration-200"
              >
                <span>Explore MediAI</span>
              </a>
            </motion.div>

            {/* Quiet clinical trust bar */}
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.7, delay: 0.34, ease: EASE_OUT }}
              className="pt-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-[13px] text-[#4B5B7C]"
            >
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-[#2855FF]" />
                Doctor-verified reports
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Video className="w-4 h-4 text-[#2855FF]" />
                Live chat, voice &amp; video
              </span>
              <span className="inline-flex items-center gap-1.5">
                <FileText className="w-4 h-4 text-[#2855FF]" />
                OCR records &amp; SOS
              </span>
            </motion.div>
          </div>

          {/* Layered Architectural Ecosystem Composition */}
          <div className="lg:col-span-6 relative">
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, delay: 0.14, ease: EASE_OUT }}
              style={prefersReducedMotion ? undefined : { y: mediaY }}
              className="relative rounded-[28px] overflow-hidden border border-[#DCE7F5] bg-[#F4F8FF] shadow-[0_28px_64px_-24px_rgba(11,29,58,0.18)]"
            >
              <div className="relative aspect-[4/3] w-full">
                <Image
                  src="/landing/hero-ecosystem.jpg"
                  alt="Doctor and patient connected through MediAI clinical consultation platform"
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0b1d3a]/55 via-transparent to-transparent" />
              </div>

              {/* Bottom integrated bar */}
              <div className="absolute bottom-4 left-4 right-4 rounded-2xl bg-white/95 backdrop-blur-md border border-[#DCE7F5] p-3.5 sm:p-4 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-[#EEF4FF] border border-[#D4E2FF] flex items-center justify-center text-[#2855FF] shrink-0">
                    <Stethoscope className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[13.5px] font-semibold text-[#0b1d3a] truncate">
                      Dr. Priya Nair · Cardiology
                    </p>
                    <p className="text-[12px] text-[#4B5B7C] truncate">
                      Matched from patient symptoms · Available now
                    </p>
                  </div>
                </div>
                <span className="shrink-0 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#E7F5EF] text-[#16865D] text-[11.5px] font-semibold">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#16865D]" />
                  Live
                </span>
              </div>
            </motion.div>

            {/* Floating Layer 1: OCR & Report Verification Status */}
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, x: -16 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.7, delay: 0.3, ease: EASE_OUT }}
              style={prefersReducedMotion ? undefined : { y: cardLeftY }}
              className="hidden sm:flex items-center gap-3 absolute -left-5 top-8 rounded-2xl bg-white border border-[#DCE7F5] px-4 py-3 shadow-[0_18px_40px_-16px_rgba(11,29,58,0.18)]"
            >
              <div className="w-8 h-8 rounded-lg bg-[#E7F5EF] text-[#16865D] flex items-center justify-center">
                <CheckCircle2 className="w-4 h-4" />
              </div>
              <div>
                <p className="text-[12.5px] font-semibold text-[#0b1d3a]">Report signed by MD</p>
                <p className="text-[11px] text-[#4B5B7C]">AI draft reviewed before release</p>
              </div>
            </motion.div>

            {/* Floating Layer 2: Real-time Connection */}
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.7, delay: 0.38, ease: EASE_OUT }}
              style={prefersReducedMotion ? undefined : { y: cardRightY }}
              className="hidden sm:block absolute -right-4 top-20 rounded-2xl bg-[#0b1d3a] text-white px-4 py-3 shadow-[0_18px_40px_-14px_rgba(11,29,58,0.35)] border border-white/10"
            >
              <p className="text-[11px] text-[#55D8F2] font-medium">Records &amp; OCR</p>
              <p className="text-[13px] font-semibold mt-0.5">3 prescriptions indexed</p>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}

