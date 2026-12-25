"use client";

import { useEffect } from "react";
import Link from "next/link";
import { ArrowUp } from "lucide-react";
import Logo from "@/components/shared/Logo";
import { GuestSosModal } from "@/components/emergency/GuestSosModal";
import { FloatingNavbar, HALDEN_NAV_ITEMS } from "@/components/landing/FloatingNavbar";
import {
  ConnectedStatementScene,
  DarkSplitScene,
  HeroAndBowlScene,
} from "@/components/landing/CinematicScenes";
import {
  BenchmarksSection,
  ClinicalFeaturesEditorial,
  FaqSection,
  VerifiedDoctorsSection,
  WorkflowSection,
} from "@/components/landing/LandingSections";

export default function LandingPage() {
  useEffect(() => {
    if (typeof window !== "undefined" && !window.location.hash) {
      if ("scrollRestoration" in window.history) {
        window.history.scrollRestoration = "manual";
      }
      window.scrollTo({ top: 0, behavior: "auto" });
    }
  }, []);

  const openEmergencySos = () => {
    window.dispatchEvent(new CustomEvent("trigger-open-sos"));
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#0B1D3A]">
      <FloatingNavbar />

      <main className="flex-1">
        <HeroAndBowlScene />
        <ConnectedStatementScene />
        <DarkSplitScene />
        <ClinicalFeaturesEditorial onOpenSos={openEmergencySos} />
        <WorkflowSection />
        <VerifiedDoctorsSection />
        <BenchmarksSection />
        <FaqSection />
      </main>

      <footer className="bg-[#0B1D3A] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 py-14 space-y-10">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10">
            <div className="lg:col-span-5 space-y-4">
              <Logo href="#hero" variant="light" />
              <p className="text-sm text-[#C8D7EC] max-w-sm leading-relaxed">
                MediAI connects patients, doctors, and hospitals through consultations, structured OCR records, and physician-approved clinical documentation.
              </p>
            </div>

            <div className="lg:col-span-3 space-y-2.5 text-sm">
              <h3 className="font-mono text-xs tracking-[0.12em] text-[#2FE0D0] mb-3">
                SECTIONS
              </h3>
              {HALDEN_NAV_ITEMS.map((item) => (
                <a
                  key={item.id}
                  href={item.href}
                  className="block text-[#C8D7EC] hover:text-white transition-colors"
                >
                  {item.label}
                </a>
              ))}
            </div>

            <div className="lg:col-span-4 space-y-2.5 text-sm">
              <h3 className="font-mono text-xs tracking-[0.12em] text-[#2FE0D0] mb-3">
                PLATFORM
              </h3>
              <Link href="/login" className="block text-[#C8D7EC] hover:text-white transition-colors">
                Sign in
              </Link>
              <Link href="/register" className="block text-[#C8D7EC] hover:text-white transition-colors">
                Create account
              </Link>
              <Link href="/emergency-scan" className="block text-[#C8D7EC] hover:text-white transition-colors">
                Emergency face scan
              </Link>
              <Link href="/testimonials" className="block text-[#C8D7EC] hover:text-white transition-colors">
                Testimonials
              </Link>
            </div>
          </div>

          <div className="pt-8 border-t border-white/15 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#C8D7EC]">
            <span>© 2026 MediAI. All rights reserved.</span>
            <a
              href="#hero"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-white/20 hover:bg-white/10 text-white transition-colors"
            >
              <span>Back to top</span>
              <ArrowUp size={14} strokeWidth={1.6} />
            </a>
          </div>
        </div>
      </footer>

      <GuestSosModal showFloatingButton={false} />
    </div>
  );
}
