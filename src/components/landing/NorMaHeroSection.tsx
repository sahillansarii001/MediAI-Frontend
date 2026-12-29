"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion, useReducedMotion, AnimatePresence } from "framer-motion";
import { ArrowRight, HelpCircle, Layers, Menu, Play, ScanFace, ShieldCheck, Sparkles, Stethoscope, Video, X } from "lucide-react";
import Logo from "@/components/shared/Logo";

const NAV_ITEMS = [
  { label: "How it works", href: "#how-it-works", icon: Sparkles },
  { label: "Emergency Scan", href: "#emergency-scan", icon: ScanFace },
  { label: "Features", href: "#feature-hub", icon: Layers },
  { label: "Trust", href: "#trust", icon: ShieldCheck },
  { label: "FAQ", href: "#faq", icon: HelpCircle },
] as const;

const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function NorMaNavbar() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <>
      {/* Nor.ma-inspired 3-pill floating navbar */}
      <header className="fixed z-50 top-6 md:top-8 left-0 right-0 px-6 sm:px-10 lg:px-14 pointer-events-none">
        <div className="max-w-[1340px] mx-auto flex items-center justify-between gap-3">
          {/* Left pill: MediAI Brand */}
          <div className="pointer-events-auto h-[46px] px-4 rounded-full bg-[#0e1f3d]/82 backdrop-blur-xl border border-white/18 shadow-[0_12px_30px_-14px_rgba(11,29,58,0.45)] flex items-center">
            <Logo
              href="#hero"
              variant="light"
              imageClassName="h-6 w-6"
              textClassName="text-[16px] font-semibold tracking-[-0.02em]"
            />
          </div>

          {/* Center pill: Navigation Links */}
          <nav
            aria-label="Primary navigation"
            className="pointer-events-auto hidden lg:flex items-center gap-1 h-[46px] px-2 rounded-full bg-[#0e1f3d]/82 backdrop-blur-xl border border-white/18 shadow-[0_12px_30px_-14px_rgba(11,29,58,0.45)] text-[13.5px] font-medium whitespace-nowrap"
          >
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <a
                  key={item.href}
                  href={item.href}
                  className="inline-flex items-center gap-1.5 h-[34px] px-3.5 rounded-full text-[#EAF5FF]/90 hover:text-white hover:bg-white/12 transition-colors duration-200"
                >
                  <Icon className="w-3.5 h-3.5 text-[#55D8F2]" />
                  <span>{item.label}</span>
                </a>
              );
            })}
          </nav>

          {/* Right pill: Login + Get started */}
          <div className="pointer-events-auto flex items-center gap-1.5 h-[46px] pl-4 pr-1.5 rounded-full bg-[#0e1f3d]/82 backdrop-blur-xl border border-white/18 shadow-[0_12px_30px_-14px_rgba(11,29,58,0.45)] shrink-0">
            <Link
              href="/login"
              className="hidden sm:inline-flex items-center h-[34px] px-2.5 text-[13.5px] font-medium text-[#EAF5FF]/90 hover:text-white transition-colors"
            >
              Login
            </Link>
            <Link
              href="/register"
              className="hidden sm:inline-flex items-center gap-1.5 h-[34px] px-4 rounded-full bg-white text-[#0b1d3a] text-[13.5px] font-semibold hover:bg-[#EAF5FF] transition-colors"
            >
              <span>Get started</span>
            </Link>

            <button
              type="button"
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileOpen}
              onClick={() => setMobileOpen((prev) => !prev)}
              className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded-full text-white hover:bg-white/12 transition-colors"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.24, ease: EASE_OUT }}
            className="fixed inset-x-4 top-[82px] z-40 rounded-3xl bg-white border border-[#DCE7F5] p-5 shadow-[0_24px_48px_-16px_rgba(11,29,58,0.18)] lg:hidden"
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

  return (
    <section
      id="hero"
      className="relative w-full px-3 sm:px-5 pt-3 sm:pt-4 pb-10 sm:pb-14 bg-white"
    >
      {/* Nor.ma-inspired full-bleed framed editorial hero in MediAI's brand navy & cobalt */}
      <div className="relative max-w-[1400px] mx-auto rounded-[28px] overflow-hidden border border-[#DCE7F5] bg-[#0b1d3a] min-h-[600px] sm:min-h-[660px] lg:min-h-[720px] flex flex-col justify-between px-6 sm:px-10 lg:px-14 pt-22 sm:pt-24 pb-8 sm:pb-12 shadow-[0_32px_72px_-28px_rgba(11,29,58,0.35)]">
        {/* Background visual + editorial scrim */}
        <div className="absolute inset-0 pointer-events-none">
          <Image
            src="/landing/hero-ecosystem.jpg"
            alt="MediAI connected clinical ecosystem"
            fill
            priority
            sizes="(max-width: 1400px) 100vw, 1400px"
            className="object-cover object-center opacity-55 scale-[1.02]"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(115deg, rgba(11,29,58,0.92) 0%, rgba(16,27,54,0.78) 52%, rgba(38,42,114,0.72) 100%)",
            }}
          />
        </div>

        {/* Top pill bar */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: EASE_OUT }}
          className="relative z-10 flex flex-wrap items-center gap-2.5"
        >
          <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/12 backdrop-blur-md border border-white/18 text-[12.5px] font-medium text-[#EAF5FF]">
            <span className="w-2 h-2 rounded-full bg-[#55D8F2]" />
            Connected Healthcare Platform
          </span>
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/15 text-[12.5px] font-medium text-white/85">
            Patients · Doctors · Hospitals
          </span>
        </motion.div>

        {/* Center asymmetric editorial split (Nor.ma composition) */}
        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center my-auto py-8 sm:py-10">
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.72, delay: 0.08, ease: EASE_OUT }}
            className="lg:col-span-7"
          >
            <h1 className="font-[var(--font-display)] font-medium text-[clamp(36px,5.1vw,68px)] leading-[1.03] tracking-[-0.035em]">
              <span className="block text-[#B8CCF5]">Healthcare, connected.</span>
              <span className="block text-white mt-1">Care, in one place.</span>
            </h1>
          </motion.div>

          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.68, delay: 0.16, ease: EASE_OUT }}
            className="lg:col-span-5 space-y-5"
          >
            <p className="text-[15.5px] sm:text-[17px] leading-[1.6] text-[#DCE7F5]">
              Connect with verified doctors over chat, voice, and video, turn conversations into doctor-reviewed reports, scan prescriptions with OCR, and trigger Emergency SOS when seconds matter.
            </p>

            <div className="flex flex-wrap items-center gap-3">
              <Link
                href="/register?role=patient"
                className="group inline-flex items-center gap-2.5 min-h-[46px] px-6 rounded-full bg-white text-[#0b1d3a] text-[14.5px] font-semibold hover:bg-[#EAF5FF] transition-all duration-200 hover:-translate-y-0.5 shadow-[0_14px_30px_-12px_rgba(0,0,0,0.4)]"
              >
                <span>Get started</span>
                <ArrowRight className="w-4 h-4 text-[#2855FF] group-hover:translate-x-0.5 transition-transform" />
              </Link>
              <a
                href="#feature-hub"
                className="inline-flex items-center gap-2 min-h-[46px] px-5 rounded-full bg-white/12 backdrop-blur-md border border-white/20 text-white text-[14.5px] font-medium hover:bg-white/20 transition-all duration-200"
              >
                <span>Explore features</span>
              </a>
            </div>
          </motion.div>
        </div>

        {/* Bottom-left docked interactive story preview card (Nor.ma signature) */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.24, ease: EASE_OUT }}
          className="relative z-10 flex flex-col lg:flex-row lg:items-end justify-between gap-4"
        >
          <div className="max-w-[540px] rounded-2xl bg-[#0e1f3d]/85 backdrop-blur-xl border border-white/15 p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4">
            <div className="relative w-24 h-16 rounded-xl overflow-hidden shrink-0 border border-white/15 hidden sm:block">
              <Image
                src="/landing/patient-consultation.jpg"
                alt="Live doctor consultation preview"
                fill
                sizes="96px"
                className="object-cover"
              />
            </div>
            <div className="min-w-0 flex-1 pr-10 sm:pr-0">
              <p className="text-[14px] font-semibold text-white leading-snug">
                Care that stays continuous.
              </p>
              <p className="text-[12.5px] text-[#B8CCF5] mt-0.5 line-clamp-2">
                From AI doctor matching to doctor-verified reports &amp; reminders.
              </p>
            </div>
            <a
              href="#how-it-works"
              className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-4 rounded-full bg-white text-[#0b1d3a] text-[13px] font-semibold shrink-0 self-start sm:self-auto hover:bg-[#EAF5FF] transition-colors"
            >
              <Play className="w-3.5 h-3.5 text-[#2855FF] fill-[#2855FF]" />
              <span>See flow</span>
            </a>
          </div>

          <div className="hidden lg:flex items-center gap-5 text-[12.5px] text-[#DCE7F5]/90 shrink-0">
            <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
              <ShieldCheck className="w-4 h-4 text-[#55D8F2]" />
              Doctor-verified reports
            </span>
            <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
              <Video className="w-4 h-4 text-[#55D8F2]" />
              Chat, voice &amp; video
            </span>
            <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
              <Stethoscope className="w-4 h-4 text-[#55D8F2]" />
              Opt-in Emergency Scan
            </span>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
