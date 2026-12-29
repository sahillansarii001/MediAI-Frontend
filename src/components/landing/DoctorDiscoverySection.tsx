"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  CalendarCheck,
  CheckCircle2,
  MessageSquare,
  Phone,
  Sparkles,
  Stethoscope,
  Video,
} from "lucide-react";

interface SpecialtyRoute {
  id: string;
  concern: string;
  specialty: string;
  rationale: string;
  doctor: {
    name: string;
    role: string;
    experience: string;
    hospital: string;
    nextSlot: string;
    modes: readonly ("Chat" | "Voice" | "Video")[];
    verifiedNote: string;
    image?: string;
    initials: string;
  };
}

const SPECIALTY_ROUTES: SpecialtyRoute[] = [
  {
    id: "general",
    concern: "Persistent fever & fatigue",
    specialty: "General Medicine",
    rationale:
      "Routes initial multi-symptom concerns to a primary care physician for structured evaluation.",
    doctor: {
      name: "Dr. Priya Nair",
      role: "Senior General Physician",
      experience: "11 yrs experience",
      hospital: "MediAI Clinical Network",
      nextSlot: "Today, 14:30",
      modes: ["Video", "Voice", "Chat"],
      verifiedNote: "Medical registration & ID verified",
      image: "/landing/doctor-priya-nair.jpg",
      initials: "PN",
    },
  },
  {
    id: "cardiology",
    concern: "Blood pressure & chest check-in",
    specialty: "Cardiology",
    rationale:
      "Matches cardiovascular history and blood-pressure logs with a verified cardiologist.",
    doctor: {
      name: "Dr. Rajesh Sharma",
      role: "Consultant Cardiologist",
      experience: "14 yrs experience",
      hospital: "City Heart & Vascular Center",
      nextSlot: "Today, 16:00",
      modes: ["Video", "Voice"],
      verifiedNote: "Board credential & ID verified",
      initials: "RS",
    },
  },
  {
    id: "dermatology",
    concern: "Skin rash or irritation",
    specialty: "Dermatology",
    rationale:
      "Connects dermatology concerns to specialists equipped for photo-assisted review and follow-up.",
    doctor: {
      name: "Dr. Ananya Verma",
      role: "Clinical Dermatologist",
      experience: "9 yrs experience",
      hospital: "Apex Skin & Care Clinic",
      nextSlot: "Tomorrow, 10:15",
      modes: ["Video", "Chat"],
      verifiedNote: "Medical registration & ID verified",
      initials: "AV",
    },
  },
  {
    id: "pulmonology",
    concern: "Recurring cough & breathing",
    specialty: "Pulmonology",
    rationale:
      "Routes respiratory symptoms to a specialist while keeping prior prescriptions accessible.",
    doctor: {
      name: "Dr. Kabir Mehta",
      role: "Respiratory Specialist",
      experience: "12 yrs experience",
      hospital: "Metro Pulmonary Institute",
      nextSlot: "Today, 17:45",
      modes: ["Video", "Voice", "Chat"],
      verifiedNote: "Medical registration & ID verified",
      initials: "KM",
    },
  },
];

const MODE_ICON = {
  Video,
  Voice: Phone,
  Chat: MessageSquare,
} as const;

export function DoctorDiscoverySection() {
  const prefersReducedMotion = useReducedMotion();
  const [selectedId, setSelectedId] = useState<string>(SPECIALTY_ROUTES[0].id);

  const activeRoute =
    SPECIALTY_ROUTES.find((r) => r.id === selectedId) || SPECIALTY_ROUTES[0];

  return (
    <section
      id="find-doctor"
      aria-labelledby="find-doctor-heading"
      className="py-16 sm:py-24 px-[var(--hal-gut)] bg-white border-b border-[#DCE7F5]"
    >
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left editorial column + symptom-to-specialty selector */}
          <div className="lg:col-span-5 space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#DCE7F5] bg-[#F4F8FF] px-3.5 py-1.5 text-[12px] font-medium text-[#2855FF]">
              <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
              <span>AI specialty routing · Not a medical diagnosis</span>
            </div>

            <div className="space-y-3">
              <h2
                id="find-doctor-heading"
                className="font-tight text-[clamp(28px,3.2vw,44px)] leading-[1.08] tracking-[-0.03em] font-medium text-[#0b1d3a]"
              >
                Find the right doctor for how you feel
              </h2>
              <p className="text-[15.5px] leading-[1.6] text-[#4B5B7C]">
                Describe your symptoms and MediAI recommends the most relevant medical specialty and verified doctors—helping you book faster without replacing clinical judgment.
              </p>
            </div>

            <div className="space-y-2.5" role="group" aria-label="Select a health concern to preview specialty routing">
              <p className="text-[12.5px] font-medium text-[#4B5B7C]">
                Try a patient concern
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2">
                {SPECIALTY_ROUTES.map((route) => {
                  const isSelected = route.id === activeRoute.id;
                  return (
                    <button
                      key={route.id}
                      type="button"
                      onClick={() => setSelectedId(route.id)}
                      aria-pressed={isSelected}
                      className={`group w-full min-h-[44px] text-left rounded-xl border px-4 py-3 transition-all duration-200 flex items-center justify-between gap-3 cursor-pointer ${
                        isSelected
                          ? "border-[#2855FF] bg-[#F4F8FF] shadow-[0_8px_24px_-14px_rgba(40,85,255,0.45)]"
                          : "border-[#DCE7F5] bg-white hover:border-[#B7CCEE] hover:bg-[#F8FAFF]"
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="text-[14px] font-medium text-[#0b1d3a] truncate">
                          {route.concern}
                        </div>
                        <div className="text-[12px] text-[#4B5B7C] mt-0.5">
                          Routed to{" "}
                          <span
                            className={
                              isSelected
                                ? "text-[#2855FF] font-medium"
                                : "text-[#101B36] font-medium"
                            }
                          >
                            {route.specialty}
                          </span>
                        </div>
                      </div>
                      <ArrowRight
                        className={`w-4 h-4 shrink-0 transition-transform duration-200 ${
                          isSelected
                            ? "text-[#2855FF] translate-x-0.5"
                            : "text-[#94A3B8] group-hover:translate-x-0.5 group-hover:text-[#2855FF]"
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right layered product preview */}
          <div className="lg:col-span-7">
            <div className="rounded-[24px] border border-[#DCE7F5] bg-[#F4F8FF]/70 p-3 sm:p-4">
              <div className="rounded-[18px] border border-[#E2ECF9] bg-white p-5 sm:p-7 shadow-[0_18px_45px_-24px_rgba(11,29,58,0.16)]">
                {/* Routing header */}
                <div className="flex flex-wrap items-center justify-between gap-3 pb-5 border-b border-[#EEF3FB]">
                  <div className="flex items-center gap-2.5">
                    <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#EAF5FF] border border-[#D4E2FF] text-[#2855FF]">
                      <Stethoscope className="w-4.5 h-4.5" aria-hidden="true" />
                    </span>
                    <div>
                      <div className="text-[12px] text-[#4B5B7C]">
                        Recommended specialty
                      </div>
                      <div className="text-[15px] font-semibold text-[#0b1d3a]">
                        {activeRoute.specialty}
                      </div>
                    </div>
                  </div>

                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E7F5EF] border border-[#BCE5D2] px-3 py-1 text-[12px] font-medium text-[#16865D]">
                    <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                    Verified Clinician Match
                  </span>
                </div>

                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeRoute.id}
                    initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={prefersReducedMotion ? undefined : { opacity: 0, y: -8 }}
                    transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                    className="pt-5 space-y-5"
                  >
                    <p className="text-[13.5px] leading-[1.55] text-[#4B5B7C] bg-[#F8FAFF] border border-[#E5EEFB] rounded-xl px-4 py-3">
                      {activeRoute.rationale}
                    </p>

                    {/* Doctor profile card */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5 rounded-2xl border border-[#DCE7F5] p-4 sm:p-5 bg-white">
                      <div className="flex items-start sm:items-center gap-4">
                        {activeRoute.doctor.image ? (
                          <div className="relative h-16 w-16 rounded-2xl overflow-hidden border border-[#DCE7F5] shrink-0 bg-[#EAF5FF]">
                            <Image
                              src={activeRoute.doctor.image}
                              alt={`${activeRoute.doctor.name}, ${activeRoute.doctor.role}`}
                              fill
                              className="object-cover"
                              sizes="64px"
                            />
                          </div>
                        ) : (
                          <div className="h-16 w-16 rounded-2xl border border-[#D4E2FF] bg-[#EEF4FF] text-[#2855FF] font-semibold text-lg flex items-center justify-center shrink-0">
                            {activeRoute.doctor.initials}
                          </div>
                        )}

                        <div className="min-w-0">
                          <h3 className="text-[17px] font-semibold text-[#0b1d3a] tracking-[-0.01em]">
                            {activeRoute.doctor.name}
                          </h3>
                          <p className="text-[13.5px] text-[#4B5B7C]">
                            {activeRoute.doctor.role} · {activeRoute.doctor.experience}
                          </p>
                          <p className="text-[12px] text-[#16865D] font-medium mt-1">
                            {activeRoute.doctor.verifiedNote}
                          </p>
                        </div>
                      </div>

                      <div className="sm:text-right shrink-0 space-y-1.5">
                        <div className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-[#0b1d3a]">
                          <CalendarCheck className="w-3.5 h-3.5 text-[#2855FF]" aria-hidden="true" />
                          <span>Next: {activeRoute.doctor.nextSlot}</span>
                        </div>
                        <div className="flex sm:justify-end flex-wrap gap-1.5">
                          {activeRoute.doctor.modes.map((mode) => {
                            const ModeIcon = MODE_ICON[mode];
                            return (
                              <span
                                key={mode}
                                className="inline-flex items-center gap-1 rounded-md border border-[#DCE7F5] bg-[#F8FAFF] px-2 py-0.5 text-[11.5px] font-medium text-[#4B5B7C]"
                              >
                                <ModeIcon className="w-3 h-3 text-[#2855FF]" aria-hidden="true" />
                                {mode}
                              </span>
                            );
                          })}
                        </div>
                      </div>
                    </div>

                    {/* Action footer */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
                      <span className="text-[12px] text-[#4B5B7C]">
                        {activeRoute.doctor.hospital} · Doctor reviews all consultation reports before sharing
                      </span>
                      <Link
                        href="/patient/doctor-recommendation"
                        className="inline-flex items-center justify-center gap-2 min-h-[44px] rounded-full bg-[#2855FF] hover:bg-[#1E44D9] text-white text-[13.5px] font-medium px-5 py-2.5 transition-all duration-200 hover:-translate-y-0.5 active:scale-[0.98]"
                      >
                        <span>Find a Doctor</span>
                        <ArrowRight className="w-4 h-4" aria-hidden="true" />
                      </Link>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

