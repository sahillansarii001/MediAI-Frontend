"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

let hasPlayedSplash = false;

const STATUS_STEPS = [
  "CALIBRATING CLINICAL WORKSPACE",
  "SYNCING ENCRYPTED RECORDS",
  "MEDiAI READY",
] as const;

export function SplashScreen() {
  const prefersReducedMotion = useReducedMotion();
  const [visible, setVisible] = useState(() => !hasPlayedSplash);
  const [statusIdx, setStatusIdx] = useState(0);

  useEffect(() => {
    if (!visible) return;
    if (prefersReducedMotion) {
      hasPlayedSplash = true;
      setVisible(false);
      return;
    }

    const t1 = window.setTimeout(() => setStatusIdx(1), 650);
    const t2 = window.setTimeout(() => setStatusIdx(2), 1300);
    const tDone = window.setTimeout(() => {
      hasPlayedSplash = true;
      setVisible(false);
    }, 2050);

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(tDone);
    };
  }, [visible, prefersReducedMotion]);

  const dismiss = () => {
    hasPlayedSplash = true;
    setVisible(false);
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          role="dialog"
          aria-label="MediAI loading intro"
          initial={{ opacity: 1 }}
          exit={{
            opacity: 0,
            scale: 1.03,
            filter: "blur(8px)",
            transition: { duration: 0.52, ease: [0.22, 0.7, 0.2, 1] },
          }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden bg-[#081428] text-white select-none"
        >
          {/* Subtle architectural grid */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              backgroundSize: "52px 52px",
              backgroundImage:
                "linear-gradient(to right, rgba(255,255,255,0.035) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.035) 1px, transparent 1px)",
            }}
          />

          {/* Atmospheric cobalt & cyan radial glow */}
          <motion.div
            aria-hidden="true"
            initial={{ opacity: 0.3, scale: 0.85 }}
            animate={{ opacity: [0.4, 0.85, 0.65], scale: [0.9, 1.08, 1] }}
            transition={{ duration: 1.8, ease: [0.22, 0.7, 0.2, 1] }}
            className="pointer-events-none absolute h-[520px] w-[520px] rounded-full"
            style={{
              background:
                "radial-gradient(circle, rgba(47,224,208,0.18) 0%, rgba(40,85,255,0.22) 38%, rgba(8,20,40,0) 72%)",
            }}
          />

          {/* Rotating concentric telemetry rings */}
          <motion.div
            aria-hidden="true"
            initial={{ opacity: 0, scale: 0.7, rotate: -40 }}
            animate={{ opacity: 1, scale: 1, rotate: 45 }}
            transition={{ duration: 1.9, ease: [0.22, 0.7, 0.2, 1] }}
            className="pointer-events-none absolute h-[340px] w-[340px] sm:h-[400px] sm:w-[400px] rounded-full border border-dashed border-[#2fe0d0]/25"
          />
          <motion.div
            aria-hidden="true"
            initial={{ opacity: 0, scale: 0.75, rotate: 30 }}
            animate={{ opacity: 1, scale: 1, rotate: -35 }}
            transition={{ duration: 1.9, ease: [0.22, 0.7, 0.2, 1] }}
            className="pointer-events-none absolute h-[250px] w-[250px] sm:h-[296px] sm:w-[296px] rounded-full border border-[#5b7cf0]/30"
          />

          {/* Centerpiece: ECG sweep + Shockwave + Logo + Wordmark */}
          <div className="relative z-10 flex flex-col items-center px-6">
            {/* ECG trace behind logo */}
            <svg
              viewBox="0 0 360 64"
              className="pointer-events-none absolute -top-12 left-1/2 -translate-x-1/2 w-[300px] sm:w-[360px] h-16 opacity-80"
              fill="none"
              aria-hidden="true"
            >
              <motion.path
                d="M0 32 L110 32 L128 32 L140 12 L154 52 L168 6 L184 58 L198 22 L210 32 L360 32"
                stroke="url(#splashEcgGrad)"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: [0, 1, 0.45] }}
                transition={{ duration: 1.25, ease: [0.22, 0.7, 0.2, 1] }}
              />
              <defs>
                <linearGradient id="splashEcgGrad" x1="0" y1="0" x2="360" y2="0" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#2855FF" stopOpacity="0" />
                  <stop offset="40%" stopColor="#2fe0d0" />
                  <stop offset="70%" stopColor="#5b7cf0" />
                  <stop offset="100%" stopColor="#2fe0d0" stopOpacity="0" />
                </linearGradient>
              </defs>
            </svg>

            {/* Logo hub with shockwave ring */}
            <div className="relative mb-6 flex items-center justify-center">
              <motion.div
                aria-hidden="true"
                initial={{ scale: 0.65, opacity: 0.85 }}
                animate={{ scale: 2.1, opacity: 0 }}
                transition={{ duration: 1.15, delay: 0.25, ease: [0.22, 0.7, 0.2, 1] }}
                className="absolute h-20 w-20 rounded-2xl border border-[#2fe0d0]/70"
              />
              <motion.div
                initial={{ scale: 0.6, opacity: 0, rotate: -10 }}
                animate={{ scale: 1, opacity: 1, rotate: 0 }}
                transition={{ type: "spring", stiffness: 280, damping: 20, delay: 0.15 }}
                className="relative flex h-20 w-20 items-center justify-center rounded-2xl bg-white shadow-[0_20px_50px_-10px_rgba(47,224,208,0.4)] ring-1 ring-white/40"
              >
                <Image
                  src="/logo-icon.png"
                  alt="MediAI"
                  width={48}
                  height={48}
                  className="h-12 w-12 object-contain"
                  priority
                />
              </motion.div>
            </div>

            {/* Wordmark + tagline */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.35, ease: [0.22, 0.7, 0.2, 1] }}
              className="text-center"
            >
              <div className="font-display text-4xl sm:text-5xl font-semibold tracking-[-0.035em] text-white">
                Medi<span className="text-[#2fe0d0]">AI</span>
              </div>
              <p className="mt-2 text-xs sm:text-sm tracking-[0.18em] uppercase text-[#C8D7EC]/80">
                Connected Healthcare Intelligence
              </p>
            </motion.div>

            {/* Progress bar & telemetry status */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.5, ease: [0.22, 0.7, 0.2, 1] }}
              className="mt-8 w-64 sm:w-72"
            >
              <div className="h-[3px] w-full overflow-hidden rounded-full bg-white/10">
                <motion.div
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ duration: 1.65, delay: 0.2, ease: [0.22, 0.7, 0.2, 1] }}
                  style={{ transformOrigin: "left" }}
                  className="h-full w-full rounded-full bg-gradient-to-r from-[#2855FF] via-[#5b7cf0] to-[#2fe0d0]"
                />
              </div>

              <div className="mt-3 flex items-center justify-center gap-2 font-mono text-[10.5px] tracking-[0.14em] text-[#2fe0d0]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#2fe0d0] animate-pulse" />
                <span>{STATUS_STEPS[statusIdx]}</span>
              </div>
            </motion.div>
          </div>

          {/* Skip button */}
          <button
            type="button"
            onClick={dismiss}
            className="absolute bottom-6 right-6 z-20 rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-xs font-medium text-white/75 backdrop-blur-md transition-all duration-200 hover:border-[#2fe0d0]/50 hover:bg-white/10 hover:text-white active:scale-95 cursor-pointer"
          >
            Skip intro →
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

