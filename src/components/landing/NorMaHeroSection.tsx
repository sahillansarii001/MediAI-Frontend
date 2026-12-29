"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion, useReducedMotion, useScroll, useTransform, AnimatePresence } from "framer-motion";
import { ArrowRight, Menu, X } from "lucide-react";
import Logo from "@/components/shared/Logo";

const NAV_ITEMS = [
  { label: "Ecosystem", href: "#ecosystem" },
  { label: "Find Doctor", href: "#find-doctor" },
  { label: "Consult", href: "#consultations" },
  { label: "Reports", href: "#workflow" },
  { label: "Records", href: "#records" },
  { label: "Emergency", href: "#emergency" },
] as const;

const HERO_PILLARS = [
  {
    title: "Direct consultations",
    detail: "Choose chat, voice, or HD video after doctor approval.",
  },
  {
    title: "Prescription vault",
    detail: "Scan printed or handwritten notes into structured records.",
  },
  {
    title: "Emergency response",
    detail: "Trigger SOS dispatch and responder Medical ID in one tap.",
  },
] as const;

const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function NorMaNavbar() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <>
      <header className="hal-nav on fixed z-50 top-3 md:top-5 inset-x-(--hal-gut) h-13 md:h-13.5 rounded-full bg-white/95 backdrop-blur-md border border-border-hairline/80 flex items-center justify-between pl-4 md:pl-6 pr-1.5">
        <Logo href="#hero" imageClassName="h-7 w-7" textClassName="text-[17px] font-semibold tracking-[-0.02em]" />

        <nav
          aria-label="Primary navigation"
          className="hidden lg:flex items-center gap-5 xl:gap-7 text-[14px] font-medium tracking-[-0.005em] whitespace-nowrap"
        >
          {NAV_ITEMS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="relative py-1.5 text-[#0b1d3a]/85 hover:text-cobalt transition-colors duration-200 after:content-[''] after:absolute after:left-0 after:bottom-0 after:h-0.5 after:w-full after:rounded-full after:bg-cobalt after:origin-left after:scale-x-0 hover:after:scale-x-100 after:transition-transform after:duration-200"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-1 shrink-0">
          <Link
            href="/login"
            className="hidden sm:inline-flex items-center h-10 px-3 text-[14px] font-medium text-[#0b1d3a]/85 hover:text-cobalt transition-colors"
          >
            Login
          </Link>
          <div className="hal-navcta hidden sm:flex justify-end shrink-0">
            <Link href="/register" className="hal-btn w-34.5 flex-none justify-start">
              <span className="hal-lbl">Get started</span>
              <span className="hal-dot" aria-hidden="true">
                <ArrowRight className="w-3 h-3 text-cobalt" />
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

  const mediaY = useTransform(scrollYProgress, [0, 1], [0, 28]);

  return (
    <section
      id="hero"
      ref={heroRef}
      className="relative w-full px-[var(--hal-gut)] pt-28 sm:pt-32 lg:pt-36 pb-14 lg:pb-20 overflow-hidden bg-white"
      style={{
        backgroundImage:
          "radial-gradient(64% 58% at 50% 0%, #DCF2FC 0%, #EAEFFF 42%, rgba(255,255,255,0) 78%)",
      }}
    >
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-5 space-y-6">
            <motion.h1
              initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, ease: EASE_OUT }}
              className="font-display font-semibold text-[clamp(36px,4.3vw,58px)] leading-[1.04] tracking-[-0.035em] text-[#0b1d3a]"
            >
              Connected care from first symptom to signed report
            </motion.h1>

            <motion.p
              initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.08, ease: EASE_OUT }}
              className="text-[16px] sm:text-[17.5px] leading-[1.6] text-[#4B5B7C] max-w-[44ch]"
            >
              Consult verified doctors by chat, voice, or video, scan prescriptions into structured records, and reach emergency support in one tap.
            </motion.p>

            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.16, ease: EASE_OUT }}
              className="flex flex-wrap items-center gap-3.5 pt-1"
            >
              <Link
                href="/register?role=patient"
                className="group inline-flex items-center gap-2.5 min-h-[48px] pl-6 pr-5 rounded-full bg-[#2855FF] text-white text-[15px] font-medium hover:bg-[#1E44D9] transition-colors duration-200 shadow-[0_14px_28px_-14px_rgba(40,85,255,0.55)]"
              >
                <span>Find a doctor</span>
                <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5" />
              </Link>

              <a
                href="#ecosystem"
                className="inline-flex items-center min-h-[48px] px-6 rounded-full bg-white/90 border border-[#CFE0F5] text-[#0b1d3a] text-[15px] font-medium hover:border-[#2855FF]/40 hover:bg-white transition-colors duration-200"
              >
                Explore platform
              </a>
            </motion.div>
          </div>

          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.1, ease: EASE_OUT }}
            style={prefersReducedMotion ? undefined : { y: mediaY }}
            className="lg:col-span-7"
          >
            <div className="relative aspect-16/9 w-full rounded-[24px] overflow-hidden border border-[#D4E4F5] bg-[#EAF5FF] shadow-[0_32px_72px_-32px_rgba(11,29,58,0.24)]">
              <Image
                src="/landing/hero-ecosystem.jpg"
                alt="Isometric clinical diagram connecting diagnostics, care coordination desk, and patient room through MediAI"
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 58vw"
                className="object-cover"
              />
            </div>
          </motion.div>
        </div>

        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.65, delay: 0.24, ease: EASE_OUT }}
          className="mt-12 lg:mt-14 pt-6 border-t border-[#DCE7F5]/90 grid grid-cols-1 sm:grid-cols-3 gap-6 lg:gap-10"
        >
          {HERO_PILLARS.map((item) => (
            <div key={item.title} className="space-y-1">
              <p className="text-[14px] font-semibold tracking-[-0.01em] text-[#0b1d3a]">
                {item.title}
              </p>
              <p className="text-[13.5px] leading-[1.55] text-[#4B5B7C] max-w-[34ch]">
                {item.detail}
              </p>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
