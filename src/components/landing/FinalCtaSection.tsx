"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, ShieldAlert, ShieldCheck } from "lucide-react";

interface FinalCtaSectionProps {
  onOpenSos: () => void;
}

export function FinalCtaSection({ onOpenSos }: FinalCtaSectionProps) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <section
      aria-labelledby="final-cta-heading"
      className="py-16 sm:py-24 px-[var(--hal-gut)] bg-white"
    >
      <motion.div
        initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.25 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="max-w-7xl mx-auto rounded-[28px] bg-[#0b1d3a] text-white border border-[#1d2f4f] overflow-hidden"
      >
        <div className="p-8 sm:p-12 lg:p-16 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <div className="lg:col-span-7 space-y-4">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-[12px] font-medium text-[#93C5FD]">
              <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Trusted care · Verified doctors · Encrypted records</span>
            </div>

            <h2
              id="final-cta-heading"
              className="font-tight text-[clamp(30px,3.8vw,52px)] leading-[1.06] tracking-[-0.03em] font-normal text-white"
            >
              Healthcare, connected.
              <br />
              Ready when you are.
            </h2>

            <p className="text-[15.5px] leading-[1.6] text-white/75 max-w-xl">
              Connect with verified doctors, organize your prescriptions with OCR, and keep emergency support one tap away—all inside one clinical platform.
            </p>
          </div>

          <div className="lg:col-span-5 flex flex-col sm:flex-row lg:flex-col xl:flex-row lg:justify-end gap-3">
            <Link
              href="/register"
              className="inline-flex items-center justify-center gap-2.5 min-h-[48px] rounded-full bg-[#2855FF] hover:bg-[#1E44D9] text-white text-[14.5px] font-medium px-6 py-3 transition-all duration-200 hover:-translate-y-0.5 active:scale-[0.98]"
            >
              <span>Get started with MediAI</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>

            <button
              type="button"
              onClick={onOpenSos}
              className="inline-flex items-center justify-center gap-2 min-h-[48px] rounded-full border border-white/20 bg-white/5 hover:bg-white/10 text-white text-[14.5px] font-medium px-6 py-3 transition-all duration-200 cursor-pointer"
            >
              <ShieldAlert className="w-4 h-4 text-[#FCA5A5]" aria-hidden="true" />
              <span>Emergency SOS</span>
            </button>
          </div>
        </div>
      </motion.div>
    </section>
  );
}

