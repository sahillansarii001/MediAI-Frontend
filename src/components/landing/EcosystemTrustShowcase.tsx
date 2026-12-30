"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  Bell,
  Calendar,
  FileText,
  FolderHeart,
  Hospital,
  Mic,
  PhoneOff,
  ScanLine,
  ShieldCheck,
  Stethoscope,
  Video,
} from "lucide-react";
import Box from "@mui/material/Box";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";

type ZoneId = "patient" | "doctor" | "records" | "hospital";

interface EcosystemStep {
  id: ZoneId;
  index: string;
  title: string;
  subtitle: string;
  href: string;
}

const ECOSYSTEM_STEPS: EcosystemStep[] = [
  {
    id: "patient",
    index: "01",
    title: "Patient",
    subtitle: "Personal records, visits & reminders",
    href: "/register?role=patient",
  },
  {
    id: "doctor",
    index: "02",
    title: "Doctor",
    subtitle: "Video consultations & patient context",
    href: "/register?role=doctor",
  },
  {
    id: "records",
    index: "03",
    title: "Records",
    subtitle: "OCR vault & document management",
    href: "/patient/records",
  },
  {
    id: "hospital",
    index: "04",
    title: "Hospital",
    subtitle: "Departments & emergency dispatch",
    href: "/register?role=admin",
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
      setAutoIndex((prev) => (prev + 1) % ECOSYSTEM_STEPS.length);
    }, 2600);
    return () => clearInterval(timer);
  }, [hoveredZone]);

  const activeZone: ZoneId = hoveredZone ?? ECOSYSTEM_STEPS[autoIndex].id;

  return (
    <div className="w-full max-w-7xl mx-auto mt-16 md:mt-24 space-y-12 md:space-y-16">
      {/* Two-column editorial heading & Unified Platform glass card */}
      <div className="grid grid-cols-1 lg:grid-cols-[55fr_45fr] gap-8 lg:gap-12 items-center">
        <div className="space-y-4">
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
          className="hal-fade-up rounded-[24px] bg-white/40 backdrop-blur-md border border-white/70 ring-1 ring-[#DCE7F5]/55 shadow-[0_20px_50px_-24px_rgba(11,29,58,0.14)] p-6 sm:p-7 space-y-5"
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

      {/* Connected 4-Card Healthcare Ecosystem Flow (MUI + unslop) */}
      <Paper
        elevation={0}
        className="hal-fade-up"
        style={{ "--d": "1.28s" } as React.CSSProperties}
        sx={{
          position: "relative",
          mt: { xs: 4, md: 7 },
          borderRadius: "24px",
          bgcolor: "rgba(255, 255, 255, 0.48)",
          backdropFilter: "blur(14px)",
          border: "1px solid rgba(255, 255, 255, 0.78)",
          outline: "1px solid rgba(220, 231, 245, 0.72)",
          boxShadow: "0 24px 60px -26px rgba(11, 29, 58, 0.14)",
          p: { xs: 2.5, sm: 3.5, md: 4.5 },
        }}
      >
        <Box
          sx={{
            position: "relative",
            zIndex: 1,
            display: "grid",
            gridTemplateColumns: {
              xs: "1fr",
              md: "repeat(2, minmax(0, 1fr))",
              lg: "repeat(4, minmax(0, 1fr))",
            },
            gap: { xs: 2.5, lg: 3 },
          }}
        >
          {ECOSYSTEM_STEPS.map((step, idx) => {
            const isActive = activeZone === step.id;
            return (
              <Box
                key={step.id}
                onMouseEnter={() => setHoveredZone(step.id)}
                onMouseLeave={() => setHoveredZone(null)}
                sx={{ position: "relative", display: "flex", flexDirection: "column", gap: 1.75 }}
              >
                {/* Step Header */}
                <Stack direction="row" spacing={1.25} sx={{ alignItems: "flex-start", minHeight: 48 }}>
                  <Box
                    sx={{
                      width: 28,
                      height: 28,
                      borderRadius: "9999px",
                      display: "inline-flex",
                      alignItems: "center",
                      justifyContent: "center",
                      flexShrink: 0,
                      fontFamily: "var(--font-mono), monospace",
                      fontSize: 11,
                      fontWeight: 600,
                      fontVariantNumeric: "tabular-nums",
                      bgcolor: isActive ? "#2855FF" : "#EEF4FF",
                      color: isActive ? "#FFFFFF" : "#1E44D9",
                      border: "1px solid",
                      borderColor: isActive ? "#2855FF" : "#D4E2FF",
                      boxShadow: isActive ? "0 6px 16px -4px rgba(40, 85, 255, 0.45)" : "none",
                      transition: "all 220ms ease",
                    }}
                  >
                    {step.index}
                  </Box>
                  <Box sx={{ minWidth: 0 }}>
                    <Typography sx={{ fontSize: 15.5, fontWeight: 600, color: "#0B1D3A", letterSpacing: "-0.015em", lineHeight: 1.25 }}>
                      {step.title}
                    </Typography>
                    <Typography sx={{ fontSize: 12.5, color: "#4B5B7C", lineHeight: 1.45, mt: 0.35 }}>
                      {step.subtitle}
                    </Typography>
                  </Box>
                </Stack>

                {/* Card Surface */}
                <Paper
                  elevation={0}
                  sx={{
                    flex: 1,
                    p: 2,
                    borderRadius: "18px",
                    bgcolor: "rgba(255, 255, 255, 0.94)",
                    border: "1px solid",
                    borderColor: isActive ? "#2855FF" : "#DCE7F5",
                    boxShadow: isActive
                      ? "0 18px 36px -18px rgba(40, 85, 255, 0.28)"
                      : "0 8px 20px -16px rgba(11, 29, 58, 0.12)",
                    transform: isActive ? "translateY(-2px)" : "translateY(0)",
                    transition: "border-color 220ms ease, box-shadow 220ms ease, transform 240ms ease",
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                    minHeight: 212,
                  }}
                >
                  {step.id === "patient" && (
                    <Stack spacing={1.5} sx={{ height: "100%", justifyContent: "space-between" }}>
                      <Stack direction="row" sx={{ alignItems: "center", justifyContent: "space-between" }}>
                        <Stack direction="row" spacing={0.75} sx={{ alignItems: "center" }}>
                          <Image src="/logo-icon.png" alt="MediAI" width={18} height={18} className="h-[18px] w-[18px] object-contain" />
                          <Typography sx={{ fontSize: 12.5, fontWeight: 600, color: "#0B1D3A" }}>MediAI</Typography>
                        </Stack>
                        <Box sx={{ px: 1, py: 0.25, borderRadius: "999px", bgcolor: "#EEF4FF", fontSize: 10.5, fontWeight: 600, color: "#1E44D9" }}>
                          Patient
                        </Box>
                      </Stack>

                      <Box
                        sx={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          borderRadius: "12px",
                          bgcolor: "#F4F8FF",
                          border: "1px solid #DCE7F5",
                          px: 1.5,
                          py: 1.1,
                        }}
                      >
                        <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
                          <Box
                            sx={{
                              width: 24,
                              height: 24,
                              borderRadius: "8px",
                              bgcolor: "#2855FF",
                              color: "#FFFFFF",
                              display: "inline-flex",
                              alignItems: "center",
                              justifyContent: "center",
                            }}
                          >
                            <FolderHeart size={13} strokeWidth={1.7} />
                          </Box>
                          <Typography sx={{ fontSize: 12, fontWeight: 500, color: "#0B1D3A" }}>
                            My Health Records
                          </Typography>
                        </Stack>
                        <ArrowRight size={13} color="#4B5B7C" strokeWidth={1.7} />
                      </Box>

                      <Box sx={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: 1 }}>
                        {[
                          { label: "Doctors", Icon: Stethoscope },
                          { label: "Visits", Icon: Calendar },
                          { label: "Reminders", Icon: Bell },
                        ].map(({ label, Icon }) => (
                          <Stack
                            key={label}
                            spacing={0.5}
                            sx={{
                              borderRadius: "10px",
                              bgcolor: "#F8FAFF",
                              border: "1px solid #E6EEF8",
                              py: 1,
                              px: 0.75,
                              alignItems: "center",
                              textAlign: "center",
                            }}
                          >
                            <Icon size={14} color="#2855FF" strokeWidth={1.6} />
                            <Typography sx={{ fontSize: 10.5, fontWeight: 500, color: "#475569" }}>
                              {label}
                            </Typography>
                          </Stack>
                        ))}
                      </Box>
                    </Stack>
                  )}

                  {step.id === "doctor" && (
                    <Stack
                      spacing={1.5}
                      sx={{
                        height: "100%",
                        justifyContent: "space-between",
                        borderRadius: "12px",
                        bgcolor: "#F4F8FF",
                        border: "1px solid #D4E2FF",
                        p: 1.5,
                      }}
                    >
                      <Stack direction="row" sx={{ alignItems: "center", justifyContent: "space-between" }}>
                        <Stack
                          direction="row"
                          spacing={0.75}
                          sx={{
                            alignItems: "center",
                            px: 1,
                            py: 0.25,
                            borderRadius: "999px",
                            bgcolor: "#FFFFFF",
                            border: "1px solid #DCE7F5",
                          }}
                        >
                          <Box sx={{ width: 6, height: 6, borderRadius: "9999px", bgcolor: "#10B981" }} />
                          <Typography sx={{ fontSize: 10.5, fontWeight: 500, color: "#0B1D3A" }}>
                            Live Consultation
                          </Typography>
                        </Stack>
                        <Typography sx={{ fontSize: 10.5, fontWeight: 600, color: "#1E44D9" }}>
                          Context Synced
                        </Typography>
                      </Stack>

                      <Stack spacing={0.5} sx={{ alignItems: "center", textAlign: "center", py: 0.75 }}>
                        <Box
                          sx={{
                            width: 44,
                            height: 44,
                            borderRadius: "9999px",
                            bgcolor: "#FFFFFF",
                            border: "1px solid #BFD6FF",
                            color: "#2855FF",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            mb: 0.5,
                          }}
                        >
                          <Stethoscope size={20} strokeWidth={1.6} />
                        </Box>
                        <Typography sx={{ fontSize: 12.5, fontWeight: 600, color: "#0B1D3A" }}>
                          Specialist Video Room
                        </Typography>
                        <Typography sx={{ fontSize: 11, color: "#4B5B7C" }}>
                          Vitals &amp; history attached
                        </Typography>
                      </Stack>

                      <Stack direction="row" spacing={1.25} sx={{ justifyContent: "center" }}>
                        <Box sx={{ width: 28, height: 28, borderRadius: "9999px", bgcolor: "#FFFFFF", border: "1px solid #DCE7F5", display: "flex", alignItems: "center", justifyContent: "center", color: "#0B1D3A" }}>
                          <Mic size={12} strokeWidth={1.7} />
                        </Box>
                        <Box sx={{ width: 28, height: 28, borderRadius: "9999px", bgcolor: "#2855FF", display: "flex", alignItems: "center", justifyContent: "center", color: "#FFFFFF" }}>
                          <Video size={12} strokeWidth={1.7} />
                        </Box>
                        <Box sx={{ width: 28, height: 28, borderRadius: "9999px", bgcolor: "#DC2626", display: "flex", alignItems: "center", justifyContent: "center", color: "#FFFFFF" }}>
                          <PhoneOff size={12} strokeWidth={1.7} />
                        </Box>
                      </Stack>
                    </Stack>
                  )}

                  {step.id === "records" && (
                    <Stack spacing={1.5} sx={{ height: "100%", justifyContent: "space-between" }}>
                      <Stack direction="row" sx={{ alignItems: "center", justifyContent: "space-between" }}>
                        <Stack direction="row" spacing={0.75} sx={{ alignItems: "center" }}>
                          <ScanLine size={14} color="#2855FF" strokeWidth={1.75} />
                          <Typography sx={{ fontSize: 12, fontWeight: 600, color: "#0B1D3A" }}>
                            OCR &amp; Clinical Vault
                          </Typography>
                        </Stack>
                        <Box sx={{ px: 1, py: 0.25, borderRadius: "999px", bgcolor: "#EEF4FF", fontSize: 10.5, fontWeight: 600, color: "#1E44D9" }}>
                          Verified
                        </Box>
                      </Stack>

                      <Box sx={{ borderRadius: "12px", bgcolor: "#F8FAFF", border: "1px solid #E6EEF8", p: 1.5 }}>
                        <Stack direction="row" sx={{ alignItems: "center", justifyContent: "space-between", mb: 1.25 }}>
                          <Typography sx={{ fontSize: 11.5, fontWeight: 500, color: "#0B1D3A" }}>
                            Observations &amp; Assessment
                          </Typography>
                          <FileText size={13} color="#2855FF" strokeWidth={1.6} />
                        </Stack>
                        <Stack spacing={0.75}>
                          <Box sx={{ height: 7, width: "100%", borderRadius: "999px", bgcolor: "#DCE7F5" }} />
                          <Box sx={{ height: 7, width: "84%", borderRadius: "999px", bgcolor: "#E6EEF8" }} />
                          <Box sx={{ height: 7, width: "68%", borderRadius: "999px", bgcolor: "#E6EEF8" }} />
                        </Stack>
                      </Box>

                      <Stack direction="row" spacing={1}>
                        <Box sx={{ flex: 1, textAlign: "center", py: 0.85, borderRadius: "9px", bgcolor: "#F4F8FF", border: "1px solid #DCE7F5", fontSize: 11, fontWeight: 500, color: "#0B1D3A" }}>
                          Review
                        </Box>
                        <Box sx={{ flex: 1, textAlign: "center", py: 0.85, borderRadius: "9px", bgcolor: "#2855FF", fontSize: 11, fontWeight: 500, color: "#FFFFFF" }}>
                          Share Report
                        </Box>
                      </Stack>
                    </Stack>
                  )}

                  {step.id === "hospital" && (
                    <Stack spacing={1.5} sx={{ height: "100%", justifyContent: "space-between" }}>
                      <Stack direction="row" sx={{ alignItems: "center", justifyContent: "space-between" }}>
                        <Stack direction="row" spacing={0.75} sx={{ alignItems: "center" }}>
                          <Hospital size={14} color="#2855FF" strokeWidth={1.75} />
                          <Typography sx={{ fontSize: 12, fontWeight: 600, color: "#0B1D3A" }}>
                            Hospital &amp; Dispatch
                          </Typography>
                        </Stack>
                        <Box sx={{ px: 1, py: 0.25, borderRadius: "999px", bgcolor: "#FEF2F2", border: "1px solid #FECACA", fontSize: 10, fontWeight: 600, color: "#DC2626" }}>
                          SOS Ready
                        </Box>
                      </Stack>

                      <Stack spacing={1}>
                        <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", borderRadius: "11px", bgcolor: "#F8FAFF", border: "1px solid #E6EEF8", px: 1.5, py: 1 }}>
                          <Typography sx={{ fontSize: 11.5, fontWeight: 500, color: "#0B1D3A" }}>
                            Departments &amp; Triage
                          </Typography>
                          <Box sx={{ width: 7, height: 7, borderRadius: "9999px", bgcolor: "#10B981" }} />
                        </Box>
                        <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", borderRadius: "11px", bgcolor: "#F8FAFF", border: "1px solid #E6EEF8", px: 1.5, py: 1 }}>
                          <Typography sx={{ fontSize: 11.5, fontWeight: 500, color: "#0B1D3A" }}>
                            Emergency Dispatch
                          </Typography>
                          <Typography sx={{ fontSize: 10.5, fontWeight: 600, color: "#2855FF" }}>
                            Live GPS
                          </Typography>
                        </Box>
                        <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", borderRadius: "11px", bgcolor: "#F8FAFF", border: "1px solid #E6EEF8", px: 1.5, py: 1 }}>
                          <Stack direction="row" spacing={0.75} sx={{ alignItems: "center" }}>
                            <ShieldCheck size={13} color="#2855FF" strokeWidth={1.7} />
                            <Typography sx={{ fontSize: 11.5, fontWeight: 500, color: "#0B1D3A" }}>
                              Doctor Verification
                            </Typography>
                          </Stack>
                          <Typography sx={{ fontSize: 10.5, fontWeight: 600, color: "#4B5B7C" }}>
                            Active
                          </Typography>
                        </Box>
                      </Stack>
                    </Stack>
                  )}
                </Paper>

                {/* Desktop horizontal connector arrow between cards */}
                {idx < ECOSYSTEM_STEPS.length - 1 && (
                  <Box
                    aria-hidden="true"
                    sx={{
                      display: { xs: "none", lg: "flex" },
                      position: "absolute",
                      right: -24,
                      top: "62%",
                      transform: "translateY(-50%)",
                      zIndex: 2,
                      width: 26,
                      height: 26,
                      borderRadius: "9999px",
                      alignItems: "center",
                      justifyContent: "center",
                      border: "1px solid",
                      borderColor: isActive ? "#2855FF" : "#DCE7F5",
                      bgcolor: isActive ? "#2855FF" : "#FFFFFF",
                      color: isActive ? "#FFFFFF" : "#2855FF",
                      boxShadow: isActive ? "0 6px 16px -4px rgba(40, 85, 255, 0.45)" : "0 2px 6px rgba(11, 29, 58, 0.08)",
                      transition: "all 240ms ease",
                    }}
                  >
                    <ArrowRight size={13} strokeWidth={2} />
                  </Box>
                )}
              </Box>
            );
          })}
        </Box>

        {/* Central MediAI Connection Arc & Hub Pill */}
        <Box sx={{ position: "relative", mt: 3.5, pt: 1, display: "flex", flexDirection: "column", alignItems: "center" }}>
          <svg
            viewBox="0 0 900 44"
            fill="none"
            aria-hidden="true"
            className="hidden md:block w-full max-w-4xl h-10 -mb-5 pointer-events-none"
          >
            <path
              d="M 80 4 Q 450 56 820 4"
              stroke="url(#hubArcGrad)"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <defs>
              <linearGradient id="hubArcGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#60A5FA" stopOpacity="0.15" />
                <stop offset="50%" stopColor="#2855FF" stopOpacity="0.65" />
                <stop offset="100%" stopColor="#60A5FA" stopOpacity="0.15" />
              </linearGradient>
            </defs>
          </svg>

          <Paper
            elevation={0}
            sx={{
              position: "relative",
              zIndex: 1,
              display: "inline-flex",
              alignItems: "center",
              gap: 1.5,
              borderRadius: "999px",
              bgcolor: "rgba(255, 255, 255, 0.96)",
              backdropFilter: "blur(10px)",
              border: "1px solid #DCE7F5",
              px: 2.5,
              py: 1.1,
              boxShadow: "0 12px 30px -16px rgba(40, 85, 255, 0.25)",
            }}
          >
            <Box
              sx={{
                width: 30,
                height: 30,
                borderRadius: "9999px",
                bgcolor: "#EEF4FF",
                border: "1px solid #D4E2FF",
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
              }}
            >
              <Image src="/logo-icon.png" alt="MediAI" width={19} height={19} className="h-[19px] w-[19px] object-contain" />
            </Box>
            <Stack direction="row" spacing={1} sx={{ alignItems: "center", flexWrap: "wrap", rowGap: 0.25 }}>
              <Typography sx={{ fontSize: 13, fontWeight: 600, color: "#0B1D3A" }}>
                MediAI Central Hub
              </Typography>
              <Typography sx={{ fontSize: 13, color: "#94A3B8" }} aria-hidden="true">
                |
              </Typography>
              <Typography sx={{ fontSize: 13, color: "#4B5B7C" }}>
                Connecting Patient, Doctor, Records &amp; Hospital in real time
              </Typography>
            </Stack>
          </Paper>
        </Box>
      </Paper>
    </div>
  );
}
