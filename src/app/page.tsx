"use client";

import { MotionConfig } from "framer-motion";
import { SplashScreen } from "@/components/shared/SplashScreen";
import Footer from "@/components/landing/Footer";
import { GuestSosModal } from "@/components/emergency/GuestSosModal";
import { FloatingEmergencyScanButton } from "@/components/emergency/FloatingEmergencyScanButton";
import { NorMaNavbar, NorMaHeroSection } from "@/components/landing/NorMaHeroSection";
import { NorMaEcosystemSection } from "@/components/landing/NorMaEcosystemSection";
import {
  NorMaEmergencyScanSection,
  NorMaHowItWorksSection,
  NorMaFeatureHubSection,
  NorMaTrustCompareSection,
  NorMaFinalCtaSection,
} from "@/components/landing/NorMaStoryAndHubSections";
import { NorMaInteractiveSections } from "@/components/landing/NorMaInteractiveSections";
import { NorMaCareToolsSections } from "@/components/landing/NorMaCareToolsSections";
import { FaqSection } from "@/components/landing/LandingSections";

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
          {/* Section 2: Nor.ma-inspired framed editorial Hero */}
          <NorMaHeroSection />

          {/* Section 3: Connected Healthcare Storytelling */}
          <NorMaEcosystemSection />

          {/* Section 4: Opt-in Emergency Scan & Responder Medical ID */}
          <NorMaEmergencyScanSection />

          {/* Section 5: Progressive 3-Step How It Works */}
          <NorMaHowItWorksSection />

          {/* Section 6: Interactive Core Features Hub (all MediAI capabilities) */}
          <NorMaFeatureHubSection />

          {/* Section 7: Trust, Security & Comparison Matrix */}
          <NorMaTrustCompareSection />

          {/* Section 8: Interactive Product Demonstrations (Match, Consult, OCR, Reminders, SOS) */}
          <NorMaInteractiveSections />
          <NorMaCareToolsSections onOpenSos={openEmergencySos} />

          {/* FAQ */}
          <FaqSection />

          {/* Section 9: Final CTA */}
          <NorMaFinalCtaSection />
        </MotionConfig>
      </main>

      {/* Section 10: Footer */}
      <div className="relative z-20 bg-gradient-to-b from-[#F4F8FF] via-[#EAF5FF] to-[#DFECFF] py-10 px-4 overflow-hidden border-t border-[#DCE7F5]">
        <Footer />
      </div>

      <GuestSosModal />
      <FloatingEmergencyScanButton />
    </div>
  );
}
