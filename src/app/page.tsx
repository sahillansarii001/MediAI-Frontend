"use client";

import { MotionConfig } from "framer-motion";
import { SplashScreen } from "@/components/shared/SplashScreen";
import Footer from "@/components/landing/Footer";
import { GuestSosModal } from "@/components/emergency/GuestSosModal";
import { FloatingEmergencyScanButton } from "@/components/emergency/FloatingEmergencyScanButton";
import {
  NorMaHeroSection,
  NorMaNavbar,
} from "@/components/landing/NorMaHeroSection";
import { NorMaEcosystemSection } from "@/components/landing/NorMaEcosystemSection";
import { NorMaInteractiveSections } from "@/components/landing/NorMaInteractiveSections";
import { NorMaCareToolsSections } from "@/components/landing/NorMaCareToolsSections";
import { FinalCtaSection } from "@/components/landing/FinalCtaSection";

export default function LandingPage() {
  const openEmergencySos = () => {
    window.dispatchEvent(new CustomEvent("trigger-open-sos"));
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#0b1d3a] font-sans">
      <SplashScreen />
      <NorMaNavbar />

      <main className="relative z-10 flex-1 overflow-x-clip">
        <MotionConfig reducedMotion="user">
          <NorMaHeroSection />
          <NorMaEcosystemSection />
          <NorMaInteractiveSections />
          <NorMaCareToolsSections onOpenSos={openEmergencySos} />
          <FinalCtaSection onOpenSos={openEmergencySos} />
        </MotionConfig>
      </main>

      <div className="relative z-20 bg-[#F4F8FF] py-10 px-4 overflow-hidden border-t border-[#DCE7F5]">
        <Footer />
      </div>

      <GuestSosModal />
      <FloatingEmergencyScanButton />
    </div>
  );
}
