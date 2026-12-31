"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

let hasPlayedSplash = false;

export function SplashScreen() {
  const prefersReducedMotion = useReducedMotion();
  const [visible, setVisible] = useState(() => !hasPlayedSplash);

  useEffect(() => {
    if (!visible) return;
    if (prefersReducedMotion) {
      hasPlayedSplash = true;
      setVisible(false);
      return;
    }

    const tDone = window.setTimeout(() => {
      hasPlayedSplash = true;
      setVisible(false);
    }, 2050);

    return () => {
      window.clearTimeout(tDone);
    };
  }, [visible, prefersReducedMotion]);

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
          {/* Atmospheric cobalt radial glow */}
          <motion.div
            aria-hidden="true"
            initial={{ opacity: 0.3, scale: 0.85 }}
            animate={{ opacity: [0.4, 0.85, 0.65], scale: [0.9, 1.08, 1] }}
            transition={{ duration: 1.8, ease: [0.22, 0.7, 0.2, 1] }}
            className="pointer-events-none absolute h-[520px] w-[520px] rounded-full"
            style={{
              background:
                "radial-gradient(circle, rgba(85,216,242,0.14) 0%, rgba(40,85,255,0.24) 38%, rgba(8,20,40,0) 72%)",
            }}
          />

          {/* Centerpiece: ECG sweep + Logo + Wordmark */}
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
                  <stop offset="40%" stopColor="#55D8F2" />
                  <stop offset="70%" stopColor="#5b7cf0" />
                  <stop offset="100%" stopColor="#55D8F2" stopOpacity="0" />
                </linearGradient>
              </defs>
            </svg>

            {/* Logo hub */}
            <div className="relative mb-6 flex items-center justify-center">
              <motion.div
                initial={{ scale: 0.6, opacity: 0, rotate: -10 }}
                animate={{ scale: 1, opacity: 1, rotate: 0 }}
                transition={{ type: "spring", stiffness: 280, damping: 20, delay: 0.15 }}
                className="relative flex h-28 w-28 sm:h-32 sm:w-32 items-center justify-center"
              >
                <Image
                  src="/logo-icon.png"
                  alt="MediAI"
                  width={116}
                  height={116}
                  className="h-24 w-24 sm:h-28 sm:w-28 object-contain drop-shadow-[0_14px_32px_rgba(47,224,208,0.45)]"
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
                Medi<span className="text-[#55D8F2]">AI</span>
              </div>
              <p className="mt-2 text-xs sm:text-sm tracking-[0.18em] uppercase text-[#C8D7EC]/80">
                Connected Healthcare Intelligence
              </p>
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

