"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowDown, ArrowUp, Menu, X } from "lucide-react";
import Logo from "@/components/shared/Logo";
import { GuestSosModal } from "@/components/emergency/GuestSosModal";
import { FloatingEmergencyScanButton } from "@/components/emergency/FloatingEmergencyScanButton";
import { LANDING_NAV_ITEMS } from "@/components/landing/LandingData";
import {
  BenchmarksSection,
  ConsultationPreviewSection,
  EcosystemSection,
  FaqSection,
  HeroEcosystemStage,
  RecordsAndEmergencySection,
  VerifiedDoctorsSection,
  WorkflowReportSection,
} from "@/components/landing/LandingSections";

export default function LandingPage() {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const openEmergencySos = () => {
    window.dispatchEvent(new CustomEvent("trigger-open-sos"));
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#101B36]">
      <header className="sticky top-0 z-40 w-full bg-white/95 backdrop-blur-md border-b border-[#DCE7F5]">
        <div className="max-w-7xl mx-auto h-16 px-4 sm:px-8 flex items-center justify-between gap-4">
          <Logo href="/" />

          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center gap-6 text-sm font-medium text-[#4B5B7C]"
          >
            {LANDING_NAV_ITEMS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="hover:text-[#101B36] transition-colors duration-150"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <Link
              href="/login"
              className="hidden sm:inline-flex text-sm font-medium text-[#4B5B7C] hover:text-[#101B36] px-2 py-1.5 transition-colors duration-150"
            >
              Sign in
            </Link>
            <Link
              href="/register"
              className="inline-flex items-center justify-center h-9 px-4 rounded-lg bg-[#2855FF] hover:bg-[#1E44D9] text-white text-sm font-medium transition-colors duration-150"
            >
              Register
            </Link>
            <button
              type="button"
              onClick={() => setMobileNavOpen((prev) => !prev)}
              aria-label="Toggle navigation menu"
              aria-expanded={mobileNavOpen}
              className="lg:hidden inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#DCE7F5] bg-[#F4F8FF] text-[#101B36]"
            >
              {mobileNavOpen ? <X size={18} strokeWidth={1.6} /> : <Menu size={18} strokeWidth={1.6} />}
            </button>
          </div>
        </div>

        {mobileNavOpen && (
          <div className="lg:hidden border-t border-[#DCE7F5] bg-white px-4 sm:px-8 py-4 space-y-2">
            <nav className="flex flex-col space-y-1 text-sm font-medium text-[#101B36]">
              {LANDING_NAV_ITEMS.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileNavOpen(false)}
                  className="px-3 py-2 rounded-lg hover:bg-[#F4F8FF]"
                >
                  {item.label}
                </a>
              ))}
            </nav>
            <div className="pt-3 border-t border-[#DCE7F5] flex items-center gap-2">
              <Link
                href="/login"
                onClick={() => setMobileNavOpen(false)}
                className="flex-1 h-9 rounded-lg border border-[#DCE7F5] text-sm font-medium text-[#101B36] inline-flex items-center justify-center"
              >
                Sign in
              </Link>
              <Link
                href="/register"
                onClick={() => setMobileNavOpen(false)}
                className="flex-1 h-9 rounded-lg bg-[#2855FF] text-white text-sm font-medium inline-flex items-center justify-center"
              >
                Register
              </Link>
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">
        <section
          id="hero"
          className="relative bg-[#F4F8FF] border-b border-[#DCE7F5] pt-12 pb-16 sm:pt-16 sm:pb-20 medical-grid"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-8 space-y-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
              <div className="lg:col-span-8 space-y-4">
                <p className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-white border border-[#DCE7F5] text-xs font-medium text-[#1A42DB]">
                  <span className="h-2 w-2 rounded-full bg-[#2855FF]" />
                  Connected healthcare platform
                </p>

                <h1 className="font-display text-4xl sm:text-5xl lg:text-[60px] font-semibold tracking-tight leading-[1.06] text-[#101B36]">
                  Healthcare, without disconnection
                </h1>
              </div>

              <div className="lg:col-span-4 space-y-5">
                <p className="text-base text-[#4B5B7C] leading-relaxed">
                  MediAI brings patients, doctors, and hospitals together in one connected care experience.
                </p>
                <div className="flex flex-wrap items-center gap-3">
                  <a
                    href="#clinical-features"
                    className="h-10 px-5 rounded-lg bg-[#2855FF] hover:bg-[#1E44D9] text-white text-sm font-medium inline-flex items-center gap-2 transition-colors duration-150"
                  >
                    Explore MediAI
                    <ArrowDown size={15} strokeWidth={1.6} />
                  </a>
                  <a
                    href="#workflow"
                    className="h-10 px-5 rounded-lg bg-white border border-[#DCE7F5] hover:border-[#2855FF] text-[#101B36] text-sm font-medium inline-flex items-center transition-colors duration-150"
                  >
                    See workflow
                  </a>
                </div>
              </div>
            </div>

            <HeroEcosystemStage />
          </div>
        </section>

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
      </main>

      <footer className="bg-[#101B36] text-white">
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
