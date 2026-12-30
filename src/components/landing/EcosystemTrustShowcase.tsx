"use client";

import { useState, useEffect } from "react";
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
        stroke="#2855FF"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function EcosystemTrustShowcase() {
  const [hoveredZone, setHoveredZone] = useState<ZoneId | null>(null);
  const [autoIndex, setAutoIndex] = useState(0);

  useEffect(() => {
    if (hoveredZone !== null) return;
    const timer = setInterval(() => {
      setAutoIndex((prev) => (prev + 1) % ECOSYSTEM_ZONES.length);
    }, 2200);
    return () => clearInterval(timer);
  }, [hoveredZone]);

  const activeZone: ZoneId = hoveredZone ?? ECOSYSTEM_ZONES[autoIndex].id;

  return (
    <div className="w-full max-w-7xl mx-auto mt-16 md:mt-24 space-y-12 md:space-y-16">
      {/* Two-column editorial heading & Unified Platform glass card */}
      <div className="grid grid-cols-1 lg:grid-cols-[55fr_45fr] gap-8 lg:gap-12 items-center">
        <div className="space-y-4">
          <p
            className="hal-fade-up text-[11px] font-semibold tracking-[0.12em] uppercase text-[#1A42DB]"
            style={{ "--d": "1.05s" } as React.CSSProperties}
          >
            CONNECTED HEALTHCARE ECOSYSTEM
          </p>

          <h2
            className="hal-fade-up text-[clamp(30px,3.35vw,48px)] font-medium leading-[1.08] tracking-[-0.03em] text-[#0b1d3a]"
            style={{ "--d": "1.12s" } as React.CSSProperties}
          >
            One ecosystem. Three worlds.
            <br className="hidden sm:inline" />{" "}
            <span className="text-[#2855FF]">One connection.</span>
          </h2>

          <svg
            viewBox="0 0 440 40"
            fill="none"
            aria-hidden="true"
            className="hal-fade-up w-full max-w-[360px] h-8 overflow-visible"
            style={{ "--d": "1.18s" } as React.CSSProperties}
          >
            <defs>
              <linearGradient id="ecosystemWaveFade" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#60A5FA" stopOpacity="0" />
                <stop offset="20%" stopColor="#60A5FA" stopOpacity="0.85" />
                <stop offset="52%" stopColor="#BFDBFE" stopOpacity="1" />
                <stop offset="82%" stopColor="#60A5FA" stopOpacity="0.85" />
                <stop offset="100%" stopColor="#60A5FA" stopOpacity="0" />
              </linearGradient>
              <filter id="ecosystemWaveGlow" x="-10%" y="-80%" width="120%" height="260%">
                <feGaussianBlur stdDeviation="3.5" result="blur" />
              </filter>
            </defs>
            <path
              d="M 4 22 C 95 4, 175 4, 240 20 C 305 36, 375 34, 436 16"
              stroke="url(#ecosystemWaveFade)"
              strokeWidth="6"
              strokeLinecap="round"
              filter="url(#ecosystemWaveGlow)"
              opacity="0.7"
            />
            <path
              d="M 4 22 C 95 4, 175 4, 240 20 C 305 36, 375 34, 436 16"
              stroke="url(#ecosystemWaveFade)"
              strokeWidth="2.25"
              strokeLinecap="round"
            />
          </svg>
        </div>

        <div
          className="hal-fade-up rounded-[24px] bg-white/75 backdrop-blur-md border border-white/80 ring-1 ring-[#DCE7F5]/75 shadow-[0_20px_50px_-24px_rgba(11,29,58,0.16)] p-6 sm:p-7 space-y-5"
          style={{ "--d": "1.2s" } as React.CSSProperties}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EEF4FF] border border-[#D4E2FF] text-[11px] font-semibold tracking-[0.06em] uppercase text-[#1E44D9]">
              <span aria-hidden="true">✦</span> UNIFIED PLATFORM
            </span>
            <span className="text-[12.5px] font-medium text-[#475569]">
              Patients · Doctors · Hospitals
            </span>
          </div>

          <p className="text-[15px] leading-[1.6] text-[#1d2f4f]/85">
            One intelligent platform connecting patients, doctors and hospitals through seamless healthcare experiences.
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-1">
            <Link
              href="/register"
              className="hal-btn hal-btn-lg !h-[48px] !text-[14.5px] !pl-6 !pr-14"
            >
              <span>Get Started</span>
              <span className="hal-dot" aria-hidden="true">
                <ChevronIcon />
              </span>
            </Link>

            <a
              href="#workflow"
              className="inline-flex items-center gap-1.5 text-[14px] font-medium text-[#0b1d3a] hover:text-[#2855FF] transition-colors duration-150 whitespace-nowrap"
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
            src="/landing/ecosystem-installation-v4.jpg"
            alt="3D connected healthcare ecosystem showing patient room, doctor telemedicine suite, medical records archive, and hospital wing connected to a central MediAI hub"
            fill
            priority
            sizes="(max-width: 1280px) 100vw, 1280px"
            className="object-cover"
          />

          {/* Interactive room hover hotspots so hovering any 3D room starts its animation */}
          {(
            [
              { id: "patient" as ZoneId, className: "left-[14%] top-[6%] w-[32%] h-[42%]" },
              { id: "doctor" as ZoneId, className: "right-[14%] top-[6%] w-[32%] h-[42%]" },
              { id: "records" as ZoneId, className: "left-[14%] bottom-[6%] w-[32%] h-[42%]" },
              { id: "hospital" as ZoneId, className: "right-[14%] bottom-[6%] w-[32%] h-[42%]" },
            ] as const
          ).map((hotspot) => {
            const isActive = activeZone === hotspot.id;
            return (
              <div
                key={hotspot.id}
                onMouseEnter={() => setHoveredZone(hotspot.id)}
                onMouseLeave={() => setHoveredZone(null)}
                aria-hidden="true"
                className={`hidden md:block absolute z-10 rounded-3xl cursor-pointer transition-all duration-300 ${hotspot.className}`}
                style={{
                  background: isActive
                    ? "radial-gradient(circle, rgba(40,85,255,0.14) 0%, rgba(85,216,242,0.08) 45%, rgba(40,85,255,0) 72%)"
                    : "transparent",
                }}
              />
            );
          })}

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
              @keyframes ecoHubRing {
                0% { transform: translate(-50%, -50%) scale(0.85); opacity: 0.55; }
                100% { transform: translate(-50%, -50%) scale(1.75); opacity: 0; }
              }
              @keyframes ecoFloat {
                0%, 100% { transform: translateY(0px); }
                50% { transform: translateY(-4px); }
              }
              .eco-flow {
                stroke-dasharray: 10 14;
                animation: pathwayFlow 1.6s linear infinite;
                transition: opacity 260ms ease, stroke-width 260ms ease, stroke 260ms ease;
              }
              .eco-hub-ring {
                animation: ecoHubRing 2.6s cubic-bezier(0.22, 0.7, 0.2, 1) infinite;
              }
              .eco-hub-ring-delay {
                animation: ecoHubRing 2.6s cubic-bezier(0.22, 0.7, 0.2, 1) 1.3s infinite;
              }
              .eco-float {
                animation: ecoFloat 4.8s ease-in-out infinite;
              }
              @media (prefers-reduced-motion: reduce) {
                .eco-flow, .eco-hub-ring, .eco-hub-ring-delay, .eco-float { animation: none; }
              }
            `}</style>
            {ECOSYSTEM_ZONES.map((zone, idx) => {
              const isActive = activeZone === zone.id;
              return (
                <g key={zone.id}>
                  <path
                    d={zone.pathD}
                    fill="none"
                    stroke={isActive ? "#2855FF" : "#55D8F2"}
                    strokeWidth={isActive ? 11 : 5}
                    strokeLinecap="round"
                    opacity={isActive ? 0.42 : 0.16}
                    style={{ transition: "opacity 280ms ease, stroke-width 280ms ease, stroke 280ms ease" }}
                  />
                  <path
                    d={zone.pathD}
                    fill="none"
                    stroke={isActive ? "#2855FF" : "#55D8F2"}
                    strokeWidth={isActive ? 4 : 2.5}
                    strokeLinecap="round"
                    opacity={isActive ? 1 : 0.55}
                    className="eco-flow"
                  />
                  <circle
                    r={isActive ? 5.5 : 3.5}
                    fill={isActive ? "#2855FF" : "#55D8F2"}
                    opacity={isActive ? 1 : 0.75}
                  >
                    <animateMotion
                      dur={isActive ? "1.35s" : "2.4s"}
                      begin={`${idx * 0.4}s`}
                      repeatCount="indefinite"
                      path={zone.pathD}
                    />
                  </circle>
                </g>
              );
            })}
          </svg>

          {/* Expanding pulse rings behind central MediAI hub */}
          <span
            aria-hidden="true"
            className="eco-hub-ring pointer-events-none absolute left-1/2 top-[47.5%] z-10 h-16 w-16 sm:h-20 sm:w-20 md:h-[88px] md:w-[88px] rounded-full border border-[#2855FF]/40"
          />
          <span
            aria-hidden="true"
            className="eco-hub-ring-delay pointer-events-none absolute left-1/2 top-[47.5%] z-10 h-16 w-16 sm:h-20 sm:w-20 md:h-[88px] md:w-[88px] rounded-full border border-[#55D8F2]/50"
          />

          {/* Floating circular dimensional MediAI hub inside the central pedestal */}
          <div
            className="absolute left-1/2 top-[47.5%] -translate-x-1/2 -translate-y-1/2 z-20 flex h-12 w-12 sm:h-16 sm:w-16 md:h-[74px] md:w-[74px] rounded-full items-center justify-center bg-white/95 backdrop-blur-md border border-[#2855FF]/70 shadow-[0_0_0_8px_rgba(40,85,255,0.14),0_18px_36px_-10px_rgba(40,85,255,0.38)] transition-[border-color,box-shadow,transform] duration-300"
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
          {ECOSYSTEM_ZONES.map((zone, idx) => {
            const Icon = zone.icon;
            const isActive = activeZone === zone.id;
            return (
              <Paper
                key={zone.id}
                component="button"
                type="button"
                elevation={0}
                onMouseEnter={() => setHoveredZone(zone.id)}
                onMouseLeave={() => setHoveredZone(null)}
                onFocus={() => setHoveredZone(zone.id)}
                onBlur={() => setHoveredZone(null)}
                className={`hidden md:flex eco-float ${zone.posClass}`}
                style={{ animationDelay: `${idx * 0.7}s` }}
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
                    ? "0 14px 32px -10px rgba(40, 85, 255, 0.34)"
                    : "0 6px 18px -10px rgba(11, 29, 58, 0.14)",
                  scale: isActive ? "1.02" : "1",
                  transition: "border-color 240ms ease, background-color 240ms ease, box-shadow 240ms ease, scale 280ms cubic-bezier(0.34, 1.56, 0.64, 1)",
                  cursor: "pointer",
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
                    transition: "background-color 220ms ease, color 220ms ease, transform 240ms ease",
                    transform: isActive ? "scale(1.06)" : "scale(1)",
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
                        color: isActive ? "#2855FF" : "#4B5B7C",
                        fontVariantNumeric: "tabular-nums",
                        transition: "color 220ms ease",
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
                      className={isActive ? "animate-pulse" : undefined}
                      sx={{
                        width: 6,
                        height: 6,
                        borderRadius: "9999px",
                        bgcolor: isActive ? "#2855FF" : "#94A3B8",
                        transition: "background-color 220ms ease",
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
