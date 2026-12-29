"use client";

import { MotionConfig } from "framer-motion";
import { SplashScreen } from "@/components/shared/SplashScreen";
import Footer from "@/components/landing/Footer";
import { GuestSosModal } from "@/components/emergency/GuestSosModal";
import { FloatingEmergencyScanButton } from "@/components/emergency/FloatingEmergencyScanButton";
import { NormaLanding } from "@/components/landing/NormaLanding";

export default function LandingPage() {
  const openEmergencySos = () => {
    window.dispatchEvent(new CustomEvent("trigger-open-sos"));
  };

  return (
    <MotionConfig reducedMotion="user">
      <SplashScreen />
      <NormaLanding onOpenSos={openEmergencySos} />
      <Footer />
      <GuestSosModal />
      <FloatingEmergencyScanButton />
    </MotionConfig>
  );
}
