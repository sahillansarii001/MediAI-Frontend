"use client";

import { useState } from "react";
import Image from "next/image";
import { motion, useReducedMotion, AnimatePresence } from "framer-motion";
import { Activity, Building2, Stethoscope, UserRound } from "lucide-react";
import { ECOSYSTEM_WORKSPACES } from "./LandingData";

const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];

const WORKSPACE_ICONS = {
  patient: UserRound,
  doctor: Stethoscope,
  hospital: Building2,
} as const;

export function NorMaEcosystemSection() {
  const prefersReducedMotion = useReducedMotion();
  const [activeId, setActiveId] = useState<"patient" | "doctor" | "hospital">("patient");

  const activeWorkspace =
    ECOSYSTEM_WORKSPACES.find((w) => w.id === activeId) ?? ECOSYSTEM_WORKSPACES[0];

  return (
    <section
      id="ecosystem"
      className="relative py-20 sm:py-28 px-[var(--hal-gut)] bg-[#F4F8FF]/70 border-y border-[#DCE7F5]"
    >
      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.65, ease: EASE_OUT }}
          className="max-w-2xl mb-12 sm:mb-16"
        >
          <p className="text-[13px] font-semibold text-[#2855FF] mb-3">
            Healthcare, connected
          </p>
          <h2 className="font-[var(--font-display)] font-semibold text-[clamp(30px,3.8vw,48px)] leading-[1.08] tracking-[-0.03em] text-[#0b1d3a]">
            Patients, doctors, and hospitals in one continuous loop
          </h2>
          <p className="mt-4 text-[16px] leading-[1.6] text-[#4B5B7C]">
            Every role works from the same live clinical context — from symptom-based specialist matching to verified consultation records.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          {/* Interactive Selector Rail */}
          <div className="lg:col-span-5 flex flex-col justify-between gap-3">
            {ECOSYSTEM_WORKSPACES.map((ws) => {
              const Icon = WORKSPACE_ICONS[ws.id];
              const isActive = ws.id === activeId;
              return (
                <button
                  key={ws.id}
                  type="button"
                  onClick={() => setActiveId(ws.id)}
                  className={`text-left w-full rounded-2xl p-5 border transition-all duration-250 cursor-pointer ${
                    isActive
                      ? "bg-white border-[#2855FF]/40 shadow-[0_16px_36px_-18px_rgba(40,85,255,0.28)]"
                      : "bg-white/60 border-[#DCE7F5] hover:bg-white hover:border-[#2855FF]/25"
                  }`}
                >
                  <div className="flex items-start gap-4">
                    <div
                      className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                        isActive
                          ? "bg-[#2855FF] text-white"
                          : "bg-[#EEF4FF] text-[#2855FF]"
                      }`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[12px] font-mono text-[#4B5B7C]">
                          {ws.step} · {ws.label}
                        </span>
                        {isActive && (
                          <span className="w-2 h-2 rounded-full bg-[#2855FF]" />
                        )}
                      </div>
                      <h3 className="text-[18px] font-semibold text-[#0b1d3a] mt-1 tracking-[-0.01em]">
                        {ws.title}
                      </h3>
                      <p className="text-[14px] leading-[1.55] text-[#4B5B7C] mt-1.5">
                        {ws.description}
                      </p>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Sculptural Visual Stage + Live Inspector */}
          <div className="lg:col-span-7 relative rounded-[28px] bg-[#0b1d3a] text-white overflow-hidden border border-[#1d2f4f] min-h-[420px] flex flex-col justify-between p-6 sm:p-8">
            <Image
              src="/landing/ecosystem-installation-v4.jpg"
              alt="MediAI connected healthcare environment"
              fill
              sizes="(max-width: 1024px) 100vw, 58vw"
              className="object-cover opacity-35"
            />
            <div className="absolute inset-0 bg-gradient-to-tr from-[#0b1d3a] via-[#0b1d3a]/85 to-[#2855FF]/20" />

            <div className="relative z-10 flex items-center justify-between gap-4">
              <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-[12px] font-medium text-[#55D8F2]">
                <Activity className="w-3.5 h-3.5" />
                {activeWorkspace.inspectorLabel}
              </span>
              <span className="text-[12px] font-mono text-white/60">
                Real-time sync
              </span>
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={activeWorkspace.id}
                initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReducedMotion ? undefined : { opacity: 0, y: -8 }}
                transition={{ duration: 0.3, ease: EASE_OUT }}
                className="relative z-10 space-y-6 mt-10"
              >
                <div>
                  <h3 className="font-[var(--font-display)] text-[26px] sm:text-[32px] font-semibold leading-[1.15] tracking-[-0.025em]">
                    {activeWorkspace.title}
                  </h3>
                  <p className="mt-2.5 text-[15px] leading-[1.6] text-white/80 max-w-lg">
                    {activeWorkspace.inspectorSummary}
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 p-4">
                    <p className="text-[12px] text-white/65">
                      {activeWorkspace.cardPrimaryLabel}
                    </p>
                    <p className="text-[17px] font-semibold text-white mt-1">
                      {activeWorkspace.cardPrimaryValue}
                    </p>
                  </div>
                  <div className="rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 p-4">
                    <p className="text-[12px] text-white/65">
                      {activeWorkspace.cardSecondaryLabel}
                    </p>
                    <p className="text-[17px] font-semibold text-white mt-1">
                      {activeWorkspace.cardSecondaryValue}
                    </p>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}

