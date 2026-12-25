"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Calendar, FileText, Hospital, Video } from "lucide-react";
import Box from "@mui/material/Box";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";

type ZoneId = "patient" | "doctor" | "records" | "hospital";

interface EcosystemZone {
  id: ZoneId;
  index: string;
  label: string;
  detail: string;
  badge: string;
  posClass: string;
  icon: typeof Calendar;
  pathD: string;
}

const ECOSYSTEM_ZONES: EcosystemZone[] = [
  {
    id: "patient",
    index: "01",
    label: "Patient",
    detail: "Personal records · Visits · Reminders",
    badge: "Synced",
    posClass: "md:left-[2.5%] md:top-[8%]",
    icon: Calendar,
    pathD: "M 575 378 L 718 446",
  },
  {
    id: "doctor",
    index: "02",
    label: "Doctor",
    detail: "Video consultation · Patient context",
    badge: "Live",
    posClass: "md:right-[2.5%] md:top-[8%]",
    icon: Video,
    pathD: "M 1025 378 L 882 446",
  },
  {
    id: "records",
    index: "03",
    label: "Records",
    detail: "OCR vault · Draft for review",
    badge: "OCR",
    posClass: "md:left-[2.5%] md:bottom-[8%]",
    icon: FileText,
    pathD: "M 580 564 L 722 496",
  },
  {
    id: "hospital",
    index: "04",
    label: "Hospital",
    detail: "Departments · Emergency dispatch",
    badge: "Active",
    posClass: "md:right-[2.5%] md:bottom-[8%]",
    icon: Hospital,
    pathD: "M 1020 564 L 878 496",
  },
];

function ChevronIcon() {
  return (
    <svg viewBox="0 0 12 12" fill="none" aria-hidden="true">
      <path
        d="M4.5 2.5 8 6l-3.5 3.5"
        stroke="#0b1d3a"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function EcosystemTrustShowcase() {
  const [activeZone, setActiveZone] = useState<ZoneId | null>(null);

  return (
    <div className="w-full max-w-7xl mx-auto mt-16 md:mt-24 space-y-12 md:space-y-16">
      {/* Separate editorial heading & CTA block */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-end">
        <div className="lg:col-span-7 space-y-3.5">
          <p
            className="hal-fade-up text-[11px] font-semibold tracking-[0.12em] uppercase text-[#1A42DB]"
            style={{ "--d": "1.05s" } as React.CSSProperties}
          >
            Connected healthcare ecosystem
          </p>

          <h2
            className="hal-fade-up text-[clamp(30px,3.4vw,50px)] font-medium leading-[1.06] tracking-[-0.03em] text-[#0b1d3a]"
            style={{ "--d": "1.12s" } as React.CSSProperties}
          >
            One ecosystem. Three worlds.{" "}
            <span className="text-[#2855FF]">One connection.</span>
          </h2>
        </div>

        <div
          className="hal-fade-up lg:col-span-5 space-y-6"
          style={{ "--d": "1.2s" } as React.CSSProperties}
        >
          <p className="text-[15px] leading-[1.55] text-[#1d2f4f]/80 max-w-md">
            One intelligent platform connecting patients, doctors and hospitals through seamless healthcare experiences.
          </p>

          <div className="flex flex-wrap items-center gap-5">
            <Link
              href="/register"
              className="hal-btn hal-btn-lg !h-[50px] !text-[15px] !pl-6 !pr-14"
            >
              <span>Get Started</span>
              <span className="hal-dot" aria-hidden="true">
                <ChevronIcon />
              </span>
            </Link>

            <a
              href="#workflow"
              className="inline-flex items-center gap-1.5 text-[14px] font-medium text-[#1d2f4f] hover:text-[#2855FF] transition-colors duration-150"
            >
              <span>Explore how it works</span>
              <ArrowRight size={15} strokeWidth={1.7} />
            </a>
          </div>
        </div>
      </div>

      {/* Main 3D connected healthcare installation */}
      <div
        className="hal-fade-up relative mt-8 md:mt-14 rounded-[24px] overflow-hidden border border-[#DCE7F5]/90 bg-[#EAF5FF] shadow-[0_28px_70px_-24px_rgba(11,29,58,0.18)]"
        style={{ "--d": "1.28s" } as React.CSSProperties}
      >
        <div className="relative aspect-[16/9] w-full">
          <Image
            src="/landing/ecosystem-installation.jpg"
            alt="3D connected healthcare ecosystem showing patient room, doctor telemedicine suite, medical records archive, and hospital wing connected to a central MediAI hub"
            fill
            priority
            sizes="(max-width: 1280px) 100vw, 1280px"
            className="object-cover"
          />

          {/* Glowing animated pathway overlay aligned to recessed floor tracks */}
          <svg
            viewBox="0 0 1600 900"
            className="hidden md:block pointer-events-none absolute inset-0 w-full h-full"
            aria-hidden="true"
          >
            <style>{`
              @keyframes pathwayFlow {
                to { stroke-dashoffset: -48; }
              }
              .eco-flow {
                stroke-dasharray: 10 14;
                animation: pathwayFlow 2.2s linear infinite;
                transition: opacity 220ms ease, stroke-width 220ms ease, stroke 220ms ease;
              }
              @media (prefers-reduced-motion: reduce) {
                .eco-flow { animation: none; }
              }
            `}</style>
            {ECOSYSTEM_ZONES.map((zone) => {
              const isActive = activeZone === zone.id;
              return (
                <g key={zone.id}>
                  <path
                    d={zone.pathD}
                    fill="none"
                    stroke={isActive ? "#2855FF" : "#55D8F2"}
                    strokeWidth={isActive ? 10 : 5}
                    strokeLinecap="round"
                    opacity={isActive ? 0.45 : activeZone ? 0.08 : 0.25}
                  />
                  <path
                    d={zone.pathD}
                    fill="none"
                    stroke={isActive ? "#2855FF" : "#55D8F2"}
                    strokeWidth={isActive ? 4 : 2.5}
                    strokeLinecap="round"
                    opacity={isActive ? 1 : activeZone ? 0.22 : 0.85}
                    className="eco-flow"
                  />
                </g>
              );
            })}
          </svg>

          {/* Floating circular dimensional MediAI hub inside the central pedestal */}
          <div
            className={`absolute left-1/2 top-[49%] -translate-x-1/2 -translate-y-1/2 z-20 flex h-12 w-12 sm:h-16 sm:w-16 md:h-[74px] md:w-[74px] rounded-full items-center justify-center bg-white/90 backdrop-blur-md border transition-[border-color,box-shadow,transform] duration-300 ${
              activeZone
                ? "border-[#2855FF] shadow-[0_0_0_8px_rgba(85,216,242,0.22),0_18px_36px_-10px_rgba(40,85,255,0.45)] scale-105"
                : "border-[#55D8F2]/80 shadow-[0_0_0_6px_rgba(85,216,242,0.16),0_16px_32px_-12px_rgba(11,29,58,0.28)]"
            }`}
            aria-label="Central MediAI connection hub"
          >
            <Image
              src="/logo-icon.png"
              alt="MediAI hub"
              width={40}
              height={40}
              className="h-7 w-7 sm:h-9 sm:w-9 md:h-10 md:w-10 object-contain"
            />
          </div>

          {/* Desktop/Tablet compact floating pins (MUI + unslop) */}
          {ECOSYSTEM_ZONES.map((zone) => {
            const Icon = zone.icon;
            const isActive = activeZone === zone.id;
            return (
              <Paper
                key={zone.id}
                component="button"
                type="button"
                elevation={0}
                onMouseEnter={() => setActiveZone(zone.id)}
                onMouseLeave={() => setActiveZone(null)}
                onFocus={() => setActiveZone(zone.id)}
                onBlur={() => setActiveZone(null)}
                className={`hidden md:flex ${zone.posClass}`}
                sx={{
                  position: "absolute",
                  zIndex: 20,
                  alignItems: "center",
                  gap: 1.5,
                  p: 1.25,
                  pr: 1.75,
                  textAlign: "left",
                  borderRadius: "12px",
                  border: "1px solid",
                  borderColor: isActive ? "#2855FF" : "rgba(11, 29, 58, 0.09)",
                  bgcolor: isActive ? "#ffffff" : "rgba(255, 255, 255, 0.9)",
                  backdropFilter: "blur(12px)",
                  boxShadow: isActive
                    ? "0 12px 28px -12px rgba(40, 85, 255, 0.28)"
                    : "0 6px 18px -10px rgba(11, 29, 58, 0.14)",
                  transform: isActive ? "translateY(-1px)" : "none",
                  transition: "border-color 180ms ease, background-color 180ms ease, box-shadow 180ms ease, transform 180ms ease",
                  cursor: "default",
                  outline: "none",
                  "&:focus-visible": {
                    boxShadow: "0 0 0 2px #2855FF",
                  },
                }}
              >
                <Box
                  sx={{
                    display: "inline-flex",
                    height: 32,
                    width: 32,
                    alignItems: "center",
                    justifyContent: "center",
                    borderRadius: "8px",
                    flexShrink: 0,
                    bgcolor: isActive ? "#2855FF" : "#F4F8FF",
                    color: isActive ? "#ffffff" : "#4B5B7C",
                    transition: "background-color 180ms ease, color 180ms ease",
                  }}
                >
                  <Icon size={16} strokeWidth={1.5} />
                </Box>
                <Box sx={{ lineHeight: 1.25 }}>
                  <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
                    <Typography
                      component="span"
                      sx={{
                        fontFamily: "var(--font-mono), monospace",
                        fontSize: 11,
                        fontWeight: 500,
                        color: "#4B5B7C",
                        fontVariantNumeric: "tabular-nums",
                      }}
                    >
                      {zone.index}
                    </Typography>
                    <Typography
                      component="span"
                      sx={{
                        fontFamily: "var(--font-inter-tight), sans-serif",
                        fontSize: 13.5,
                        fontWeight: 500,
                        color: "#0b1d3a",
                        letterSpacing: "-0.01em",
                      }}
                    >
                      {zone.label}
                    </Typography>
                    <Box
                      component="span"
                      aria-hidden="true"
                      sx={{
                        width: 5,
                        height: 5,
                        borderRadius: "9999px",
                        bgcolor: isActive ? "#2855FF" : "#16865D",
                      }}
                    />
                  </Stack>
                  <Typography
                    sx={{
                      fontFamily: "var(--font-inter-tight), sans-serif",
                      fontSize: 12,
                      color: "#4B5B7C",
                      mt: 0.25,
                      whiteSpace: "nowrap",
                    }}
                  >
                    {zone.detail}
                  </Typography>
                </Box>
              </Paper>
            );
          })}
        </div>

        {/* Mobile vertical connected list (zero overlap / overflow) */}
        <div className="md:hidden grid grid-cols-1 sm:grid-cols-2 gap-2.5 p-3.5 bg-white/85 backdrop-blur-md border-t border-[#DCE7F5]">
          {ECOSYSTEM_ZONES.map((zone) => {
            const Icon = zone.icon;
            return (
              <div
                key={zone.id}
                className="flex items-center gap-3 rounded-xl bg-white border border-[#DCE7F5] px-3 py-2.5"
              >
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#EAF5FF] text-[#2855FF] shrink-0">
                  <Icon size={15} strokeWidth={1.7} />
                </span>
                <div className="min-w-0 leading-tight">
                  <div className="flex items-center gap-1.5">
                    <span className="font-mono text-[10px] text-[#4B5B7C] tabular-nums">
                      {zone.index}
                    </span>
                    <span className="text-[13px] font-medium text-[#0b1d3a]">
                      {zone.label}
                    </span>
                  </div>
                  <p className="text-[11px] text-[#4B5B7C] truncate mt-0.5">
                    {zone.detail}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
