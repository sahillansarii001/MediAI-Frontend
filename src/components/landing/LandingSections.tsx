"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  Check,
  ChevronDown,
  FileCheck2,
  Hospital,
  Lock,
  MessageSquare,
  Mic,
  MicOff,
  Phone,
  PhoneOff,
  Route,
  ScanText,
  ShieldAlert,
  ShieldCheck,
  Stethoscope,
  User,
  UserCheck,
  Video,
  VideoOff,
  ArrowRight,
} from "lucide-react";
import Accordion from "@mui/material/Accordion";
import AccordionDetails from "@mui/material/AccordionDetails";
import AccordionSummary from "@mui/material/AccordionSummary";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Divider from "@mui/material/Divider";
import IconButton from "@mui/material/IconButton";
import LinearProgress from "@mui/material/LinearProgress";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Tooltip from "@mui/material/Tooltip";
import Typography from "@mui/material/Typography";
import {
  CLINICAL_BENCHMARKS,
  DOCTOR_VERIFICATION_STAGES,
  ECOSYSTEM_WORKSPACES,
  LANDING_FAQ_ITEMS,
  type BenchmarkItem,
  type VerificationStage,
} from "@/components/landing/LandingData";
import { ScrollReveal } from "@/components/landing/ScrollReveal";

export function HeroEcosystemStage() {
  return (
    <div className="relative space-y-4">
      <div className="relative rounded-2xl overflow-hidden border border-[#DCE7F5] bg-[#EAF5FF] frame-shadow">
        <img
          src="/landing/hero-ecosystem.jpg"
          alt="Connected hospital clinical wing, physician telemedicine suite, and patient care space"
          className="w-full h-72 sm:h-80 lg:h-[420px] object-cover object-center"
        />

        <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/95 border border-[#DCE7F5] text-[#101B36] text-xs font-medium absolute bottom-5 left-6">
          <span className="h-2 w-2 rounded-full bg-[#2855FF]" />
          <span>Hospital infrastructure</span>
        </div>

        <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#262A72]/95 border border-white/20 text-white text-xs font-medium absolute top-5 left-1/2 -translate-x-1/2">
          <span className="h-2 w-2 rounded-full bg-[#2855FF]" />
          <span>Doctor telemedicine studio</span>
        </div>

        <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/95 border border-[#DCE7F5] text-[#101B36] text-xs font-medium absolute bottom-5 right-6">
          <span className="h-2 w-2 rounded-full bg-[#16865D]" />
          <span>Patient care space</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 lg:px-6 lg:-mt-8 relative z-10">
        <div className="rounded-xl bg-white border border-[#DCE7F5] p-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-[#EAF5FF] text-[#2855FF] shrink-0">
              <Video size={17} strokeWidth={1.6} />
            </span>
            <div className="min-w-0">
              <p className="text-xs text-[#4B5B7C]">Live consultation</p>
              <p className="text-sm font-medium text-[#101B36] truncate">
                HD video with Dr. Vance
              </p>
            </div>
          </div>
          <span className="text-xs font-medium text-[#0E6243] bg-[#E7F5EF] px-2.5 py-1 rounded-md shrink-0">
            Active
          </span>
        </div>

        <div className="rounded-xl bg-white border border-[#DCE7F5] p-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-[#EAF5FF] text-[#262A72] shrink-0">
              <ScanText size={17} strokeWidth={1.6} />
            </span>
            <div className="min-w-0">
              <p className="text-xs text-[#4B5B7C]">Medical records</p>
              <p className="text-sm font-medium text-[#101B36] truncate">
                Lipid panel OCR
              </p>
            </div>
          </div>
          <span className="text-xs font-medium text-[#1A42DB] bg-[#EAF5FF] px-2.5 py-1 rounded-md shrink-0">
            Synced
          </span>
        </div>

        <div className="rounded-xl bg-white border border-[#DCE7F5] p-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-[#EAF5FF] text-[#2855FF] shrink-0">
              <FileCheck2 size={17} strokeWidth={1.6} />
            </span>
            <div className="min-w-0">
              <p className="text-xs text-[#4B5B7C]">Consultation report</p>
              <p className="text-sm font-medium text-[#101B36] truncate">
                Awaiting doctor approval
              </p>
            </div>
          </div>
          <span className="text-xs font-medium text-[#262A72] bg-[#F4F8FF] border border-[#DCE7F5] px-2.5 py-1 rounded-md shrink-0">
            Draft
          </span>
        </div>
      </div>
    </div>
  );
}

const WORKSPACE_META = {
  patient: {
    icon: User,
    rows: [
      { label: "Next appointment", value: "Today, 14:30", note: "Confirmed" },
      { label: "Medication reminder", value: "Atorvastatin 10mg", note: "20:00" },
      { label: "Medical vault", value: "OCR records synced", note: "Encrypted" },
    ],
  },
  doctor: {
    icon: Stethoscope,
    rows: [
      { label: "Active consultation", value: "Elena Martinez", note: "HD video" },
      { label: "Draft report #409", value: "Awaiting sign-off", note: "Draft" },
      { label: "Patient context", value: "2 OCR records attached", note: "Ready" },
    ],
  },
  hospital: {
    icon: Hospital,
    rows: [
      { label: "Cardiology unit", value: "78% capacity", note: "Normal" },
      { label: "Ambulance fleet", value: "Active dispatch", note: "Ready" },
      { label: "Doctor roster", value: "Verified on-call staff", note: "Synced" },
    ],
  },
} as const;

export function EcosystemSection() {
  const [selectedId, setSelectedId] = useState<"patient" | "doctor" | "hospital">("patient");
  const [hoverId, setHoverId] = useState<"patient" | "doctor" | "hospital" | null>(null);

  useEffect(() => {
    if (hoverId !== null) return;
    const order: Array<"patient" | "doctor" | "hospital"> = [
      "patient",
      "doctor",
      "hospital",
    ];
    const timer = setInterval(() => {
      setSelectedId((prev) => order[(order.indexOf(prev) + 1) % order.length]);
    }, 2400);
    return () => clearInterval(timer);
  }, [hoverId]);

  const activeId = hoverId ?? selectedId;
  const active = ECOSYSTEM_WORKSPACES.find((w) => w.id === activeId) ?? ECOSYSTEM_WORKSPACES[0];
  const meta = WORKSPACE_META[active.id];
  const ActiveIcon = meta.icon;

  return (
    <Box className="max-w-7xl mx-auto px-4 sm:px-8">
      <Box>
      <ScrollReveal direction="up">
      <Box sx={{ maxWidth: 640, mb: 5 }}>
        <Typography
          component="p"
          sx={{
            fontFamily: "var(--font-mono), monospace",
            fontSize: 12,
            fontWeight: 500,
            color: "#2855FF",
            mb: 1.5,
            fontVariantNumeric: "tabular-nums",
          }}
        >
          01 Clinical features
        </Typography>
        <Typography
          component="h2"
          sx={{
            fontFamily: "var(--font-display), sans-serif",
            fontSize: "clamp(28px, 3vw, 40px)",
            fontWeight: 600,
            lineHeight: 1.12,
            letterSpacing: "-0.025em",
            color: "#101B36",
          }}
        >
          One ecosystem across patients, doctors, and hospitals
        </Typography>
      </Box>
      </ScrollReveal>

      {/* Master-detail switcher: 3 ruled selector rows + 1 wide preview panel */}
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", lg: "40% 60%" },
          gap: { xs: 3, lg: 5 },
          alignItems: "stretch",
        }}
      >
        <ScrollReveal direction="left">
        <Box>
          <Divider sx={{ borderColor: "#DCE7F5" }} />
          {ECOSYSTEM_WORKSPACES.map((workspace) => {
            const isSelected = workspace.id === activeId;
            const RowIcon = WORKSPACE_META[workspace.id].icon;
            return (
              <Box key={workspace.id}>
                <Box
                  component="button"
                  type="button"
                  onClick={() => setSelectedId(workspace.id)}
                  onMouseEnter={() => setHoverId(workspace.id)}
                  onMouseLeave={() => setHoverId(null)}
                  sx={{
                    position: "relative",
                    width: "100%",
                    textAlign: "left",
                    border: 0,
                    py: 2.5,
                    px: 2,
                    borderRadius: "12px",
                    bgcolor: "transparent",
                    cursor: "pointer",
                    display: "grid",
                    gridTemplateColumns: "32px 1fr",
                    gap: 2,
                    alignItems: "start",
                    "&:hover": {
                      bgcolor: isSelected ? "transparent" : "rgba(255,255,255,0.6)",
                    },
                  }}
                >
                  {isSelected && (
                    <motion.div
                      layoutId="ecoRowHighlight"
                      transition={{ duration: 0.42, ease: [0.22, 0.7, 0.2, 1] }}
                      style={{
                        position: "absolute",
                        inset: 0,
                        borderRadius: 12,
                        backgroundColor: "#FFFFFF",
                        boxShadow: "0 10px 26px -18px rgba(16, 27, 54, 0.22)",
                        zIndex: 0,
                      }}
                    >
                      <Box
                        sx={{
                          position: "absolute",
                          left: 0,
                          top: 16,
                          bottom: 16,
                          width: 2.5,
                          borderRadius: "2px",
                          bgcolor: "#2855FF",
                        }}
                      />
                    </motion.div>
                  )}

                  <Box
                    sx={{
                      position: "relative",
                      zIndex: 1,
                      width: 32,
                      height: 32,
                      borderRadius: "8px",
                      display: "inline-flex",
                      alignItems: "center",
                      justifyContent: "center",
                      bgcolor: isSelected ? "#2855FF" : "#FFFFFF",
                      border: "1px solid",
                      borderColor: isSelected ? "#2855FF" : "#DCE7F5",
                      color: isSelected ? "#FFFFFF" : "#4B5B7C",
                      transition: "background-color 360ms cubic-bezier(0.22, 0.7, 0.2, 1), color 360ms cubic-bezier(0.22, 0.7, 0.2, 1), border-color 360ms cubic-bezier(0.22, 0.7, 0.2, 1)",
                    }}
                  >
                    <RowIcon size={16} strokeWidth={1.5} />
                  </Box>

                  <Box sx={{ position: "relative", zIndex: 1 }}>
                    <Stack direction="row" spacing={1} sx={{ alignItems: "baseline", mb: 0.5 }}>
                      <Typography
                        component="span"
                        sx={{
                          fontFamily: "var(--font-mono), monospace",
                          fontSize: 11,
                          color: isSelected ? "#2855FF" : "#4B5B7C",
                          fontVariantNumeric: "tabular-nums",
                        }}
                      >
                        {workspace.step}
                      </Typography>
                      <Typography
                        component="span"
                        sx={{
                          fontFamily: "var(--font-display), sans-serif",
                          fontSize: 16,
                          fontWeight: 600,
                          color: "#101B36",
                        }}
                      >
                        {workspace.label}
                      </Typography>
                    </Stack>
                    <Typography
                      sx={{
                        fontSize: 13.5,
                        lineHeight: 1.5,
                        color: "#4B5B7C",
                      }}
                    >
                      {workspace.description}
                    </Typography>
                  </Box>
                </Box>
                <Divider sx={{ borderColor: "#DCE7F5" }} />
              </Box>
            );
          })}
        </Box>
        </ScrollReveal>

        <ScrollReveal direction="right" delay={0.08}>
        <Paper
          elevation={0}
          sx={{
            p: { xs: 3, sm: 4 },
            height: "100%",
            minHeight: { lg: 364 },
            borderRadius: "16px",
            border: "1px solid #DCE7F5",
            bgcolor: "#FFFFFF",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
          }}
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={active.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.34, ease: [0.22, 0.7, 0.2, 1] }}
              style={{
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                gap: 24,
                height: "100%",
              }}
            >
          <Box>
            <Stack direction="row" spacing={1.5} sx={{ alignItems: "center", justifyContent: "space-between", mb: 2 }}>
              <Stack direction="row" spacing={1.25} sx={{ alignItems: "center" }}>
                <Box
                  sx={{
                    width: 36,
                    height: 36,
                    borderRadius: "8px",
                    bgcolor: "#F4F8FF",
                    border: "1px solid #DCE7F5",
                    color: "#2855FF",
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <ActiveIcon size={17} strokeWidth={1.5} />
                </Box>
                <Box>
                  <Typography
                    sx={{
                      fontFamily: "var(--font-display), sans-serif",
                      fontSize: 19,
                      fontWeight: 600,
                      color: "#101B36",
                      lineHeight: 1.2,
                    }}
                  >
                    {active.title}
                  </Typography>
                  <Typography
                    sx={{
                      fontFamily: "var(--font-mono), monospace",
                      fontSize: 11.5,
                      color: "#4B5B7C",
                      mt: 0.25,
                    }}
                  >
                    {active.inspectorLabel}
                  </Typography>
                </Box>
              </Stack>

              <Stack direction="row" spacing={0.75} sx={{ alignItems: "center" }}>
                <Box sx={{ width: 6, height: 6, borderRadius: "9999px", bgcolor: "#16865D" }} />
                <Typography sx={{ fontSize: 12, color: "#4B5B7C", fontWeight: 500 }}>
                  Connected
                </Typography>
              </Stack>
            </Stack>

            <Typography sx={{ fontSize: 14, lineHeight: 1.55, color: "#4B5B7C", maxWidth: "52ch" }}>
              {active.inspectorSummary}
            </Typography>
          </Box>

          <Box
            sx={{
              borderRadius: "12px",
              border: "1px solid #DCE7F5",
              bgcolor: "#F4F8FF",
              overflow: "hidden",
            }}
          >
            {meta.rows.map((row, idx) => (
              <Box key={row.label}>
                <Box
                  sx={{
                    px: 2.5,
                    py: 1.75,
                    display: "grid",
                    gridTemplateColumns: "1fr auto",
                    gap: 2,
                    alignItems: "center",
                  }}
                >
                  <Box>
                    <Typography sx={{ fontSize: 12, color: "#4B5B7C" }}>
                      {row.label}
                    </Typography>
                    <Typography
                      sx={{
                        fontSize: 14.5,
                        fontWeight: 500,
                        color: "#101B36",
                        fontVariantNumeric: "tabular-nums",
                      }}
                    >
                      {row.value}
                    </Typography>
                  </Box>
                  <Typography
                    sx={{
                      fontFamily: "var(--font-mono), monospace",
                      fontSize: 11.5,
                      color: "#4B5B7C",
                    }}
                  >
                    {row.note}
                  </Typography>
                </Box>
                {idx < meta.rows.length - 1 && (
                  <Divider sx={{ borderColor: "#DCE7F5" }} />
                )}
              </Box>
            ))}

            {typeof active.capacityPercent === "number" && (
              <Box sx={{ px: 2.5, pb: 2, pt: 0.5 }}>
                <LinearProgress
                  variant="determinate"
                  value={active.capacityPercent}
                  sx={{
                    height: 6,
                    borderRadius: 999,
                    bgcolor: "#DCE7F5",
                    "& .MuiLinearProgress-bar": {
                      bgcolor: "#2855FF",
                      borderRadius: 999,
                    },
                  }}
                />
              </Box>
            )}
          </Box>
            </motion.div>
          </AnimatePresence>
        </Paper>
        </ScrollReveal>
      </Box>
      </Box>
    </Box>
  );
}

export function ConsultationPreviewSection() {
  const [mode, setMode] = useState<"HD video" | "HD voice" | "Live chat">("HD video");
  const [micOn, setMicOn] = useState(true);
  const [camOn, setCamOn] = useState(true);
  const [isSwitcherHovered, setIsSwitcherHovered] = useState(false);
  const prefersReducedMotion = useReducedMotion();

  const modes = [
    { id: "HD video" as const, label: "Video", icon: Video },
    { id: "HD voice" as const, label: "Voice", icon: Phone },
    { id: "Live chat" as const, label: "Chat", icon: MessageSquare },
  ];

  useEffect(() => {
    if (isSwitcherHovered) return;
    const order: Array<"HD video" | "HD voice" | "Live chat"> = [
      "HD video",
      "HD voice",
      "Live chat",
    ];
    const timer = setInterval(() => {
      setMode((prev) => order[(order.indexOf(prev) + 1) % order.length]);
    }, 2400);
    return () => clearInterval(timer);
  }, [isSwitcherHovered]);

  return (
    <Box className="max-w-7xl mx-auto px-4 sm:px-8">
      <ScrollReveal direction="up">
      <Box sx={{ maxWidth: 620, mb: 4 }}>
        <Typography
          component="h3"
          sx={{
            fontFamily: "var(--font-display), sans-serif",
            fontSize: "clamp(26px, 2.6vw, 34px)",
            fontWeight: 600,
            letterSpacing: "-0.025em",
            lineHeight: 1.15,
            color: "#101B36",
            mb: 1,
          }}
        >
          Every conversation brings care closer
        </Typography>
        <Typography sx={{ fontSize: 15, lineHeight: 1.55, color: "#4B5B7C" }}>
          Switch between HD video, voice, and live chat with patient records and notes in the same workspace.
        </Typography>
      </Box>
      </ScrollReveal>

      <ScrollReveal direction="up" delay={0.08}>
      <Paper
        elevation={0}
        sx={{
          p: { xs: 2, sm: 3 },
          borderRadius: "20px",
          border: "1px solid #DCE7F5",
          bgcolor: "#FFFFFF",
        }}
      >
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr", lg: "1.65fr 1fr" },
            gap: { xs: 2.5, lg: 3 },
            alignItems: "stretch",
          }}
        >
          {/* Consultation stage (Video / Voice / Chat) */}
          <Box
            sx={{
              position: "relative",
              borderRadius: "14px",
              overflow: "hidden",
              border: "1px solid #DCE7F5",
              bgcolor: mode === "Live chat" ? "#F8FAFF" : "#0b1d3a",
              minHeight: { xs: 320, lg: 404 },
              transition: "background-color 480ms cubic-bezier(0.22, 0.7, 0.2, 1)",
            }}
          >
            {/* HD Video layer */}
            <Box
              aria-hidden={mode !== "HD video"}
              sx={{
                position: "absolute",
                inset: 0,
                opacity: mode === "HD video" ? 1 : 0,
                transform: mode === "HD video" ? "scale(1)" : "scale(0.985)",
                pointerEvents: mode === "HD video" ? "auto" : "none",
                transition:
                  "opacity 480ms cubic-bezier(0.22, 0.7, 0.2, 1), transform 480ms cubic-bezier(0.22, 0.7, 0.2, 1)",
              }}
            >
                <Box
                  component="img"
                  src="/landing/patient-consultation.jpg"
                  alt="Patient in an HD video consultation"
                  sx={{
                    position: "absolute",
                    inset: 0,
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                    opacity: camOn ? 1 : 0.22,
                    filter: camOn ? "none" : "blur(6px)",
                    transition: "opacity 320ms ease, filter 320ms ease",
                  }}
                />

                {!camOn && (
                  <Stack
                    spacing={1}
                    sx={{
                      position: "absolute",
                      inset: 0,
                      alignItems: "center",
                      justifyContent: "center",
                      color: "#FFFFFF",
                      zIndex: 1,
                    }}
                  >
                    <Box
                      sx={{
                        width: 56,
                        height: 56,
                        borderRadius: "9999px",
                        bgcolor: "rgba(255,255,255,0.12)",
                        border: "1px solid rgba(255,255,255,0.22)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <VideoOff size={22} strokeWidth={1.5} />
                    </Box>
                    <Typography sx={{ fontSize: 14, fontWeight: 500 }}>Camera paused</Typography>
                  </Stack>
                )}

                {/* Doctor picture-in-picture matching the clinician on screen */}
                <Paper
                  elevation={0}
                  sx={{
                    position: "absolute",
                    top: 14,
                    right: 14,
                    zIndex: 2,
                    width: { xs: 108, sm: 136 },
                    borderRadius: "10px",
                    overflow: "hidden",
                    border: "1px solid rgba(255,255,255,0.85)",
                    bgcolor: "#FFFFFF",
                    boxShadow: "0 10px 24px -10px rgba(11, 29, 58, 0.45)",
                  }}
                >
                  <Box
                    component="img"
                    src="/landing/doctor-priya-nair.jpg"
                    alt="Dr. Priya Nair picture-in-picture"
                    sx={{
                      width: "100%",
                      height: { xs: 76, sm: 92 },
                      objectFit: "cover",
                      objectPosition: "center 18%",
                      display: "block",
                    }}
                  />
                  <Typography
                    sx={{
                      px: 1.25,
                      py: 0.6,
                      fontSize: 11.5,
                      fontWeight: 500,
                      color: "#101B36",
                      whiteSpace: "nowrap",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                    }}
                  >
                    Dr. P. Nair
                  </Typography>
                </Paper>
            </Box>

            {/* HD Voice layer */}
            <Box
              aria-hidden={mode !== "HD voice"}
              sx={{
                position: "absolute",
                inset: 0,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                px: 3,
                pb: 6,
                color: "#FFFFFF",
                background:
                  "radial-gradient(circle at 50% 38%, rgba(47,224,208,0.16) 0%, rgba(40,85,255,0.14) 36%, #0b1d3a 78%)",
                opacity: mode === "HD voice" ? 1 : 0,
                transform: mode === "HD voice" ? "scale(1)" : "scale(0.985)",
                pointerEvents: mode === "HD voice" ? "auto" : "none",
                transition:
                  "opacity 480ms cubic-bezier(0.22, 0.7, 0.2, 1), transform 480ms cubic-bezier(0.22, 0.7, 0.2, 1)",
              }}
            >
                <Box sx={{ position: "relative", mb: 2 }}>
                  <Box
                    sx={{
                      position: "absolute",
                      inset: -6,
                      borderRadius: "9999px",
                      border: "1.5px solid rgba(47, 224, 208, 0.45)",
                      animation: "voicePulse 2.2s ease-in-out infinite",
                      "@keyframes voicePulse": {
                        "0%, 100%": { transform: "scale(1)", opacity: 0.7 },
                        "50%": { transform: "scale(1.12)", opacity: 0.2 },
                      },
                    }}
                  />
                  <Box
                    component="img"
                    src="/landing/doctor-priya-nair.jpg"
                    alt="Dr. Priya Nair"
                    sx={{
                      width: 76,
                      height: 76,
                      borderRadius: "9999px",
                      objectFit: "cover",
                      objectPosition: "center 18%",
                      border: "2px solid #2855FF",
                    }}
                  />
                </Box>

                <Typography
                  sx={{
                    fontFamily: "var(--font-display), sans-serif",
                    fontSize: 17,
                    fontWeight: 600,
                    mb: 0.4,
                  }}
                >
                  Dr. Priya Nair, MD
                </Typography>
                <Typography sx={{ fontSize: 12.5, color: "rgba(255,255,255,0.72)", mb: 2.5 }}>
                  HD Voice · Encrypted audio active
                </Typography>

                {/* Live acoustic waveform */}
                <Stack direction="row" spacing={0.75} sx={{ alignItems: "center", height: 32 }}>
                  {[12, 22, 16, 28, 20, 30, 18, 24, 14].map((barH, idx) => (
                    <Box
                      key={idx}
                      sx={{
                        width: 4,
                        height: micOn ? barH : 6,
                        borderRadius: "999px",
                        bgcolor: idx % 2 === 0 ? "#2855FF" : "#5b7cf0",
                        transition: "height 240ms ease",
                        animation: micOn ? `waveBar ${0.9 + (idx % 3) * 0.22}s ease-in-out infinite alternate` : "none",
                        "@keyframes waveBar": {
                          from: { transform: "scaleY(0.55)" },
                          to: { transform: "scaleY(1.15)" },
                        },
                      }}
                    />
                  ))}
                </Stack>
              </Box>

            {/* Live Chat layer */}
            <Box
              aria-hidden={mode !== "Live chat"}
              sx={{
                position: "absolute",
                inset: 0,
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                p: 2.25,
                bgcolor: "#F8FAFF",
                opacity: mode === "Live chat" ? 1 : 0,
                transform: mode === "Live chat" ? "translateY(0) scale(1)" : "translateY(8px) scale(0.988)",
                pointerEvents: mode === "Live chat" ? "auto" : "none",
                transition:
                  "opacity 480ms cubic-bezier(0.22, 0.7, 0.2, 1), transform 480ms cubic-bezier(0.22, 0.7, 0.2, 1)",
              }}
            >
                {/* Chat header */}
                <Stack
                  direction="row"
                  sx={{
                    alignItems: "center",
                    justifyContent: "space-between",
                    pb: 1.5,
                    borderBottom: "1px solid #DCE7F5",
                  }}
                >
                  <Stack direction="row" spacing={1.25} sx={{ alignItems: "center" }}>
                    <Box
                      component="img"
                      src="/landing/doctor-priya-nair.jpg"
                      alt="Dr. Priya Nair"
                      sx={{
                        width: 36,
                        height: 36,
                        borderRadius: "9999px",
                        objectFit: "cover",
                        objectPosition: "center 18%",
                        border: "1px solid #DCE7F5",
                      }}
                    />
                    <Box>
                      <Typography sx={{ fontSize: 13.5, fontWeight: 600, color: "#101B36" }}>
                        Dr. Priya Nair, MD
                      </Typography>
                      <Stack direction="row" spacing={0.6} sx={{ alignItems: "center" }}>
                        <Box sx={{ width: 6, height: 6, borderRadius: "9999px", bgcolor: "#16865D" }} />
                        <Typography sx={{ fontSize: 11.5, color: "#4B5B7C" }}>
                          Online · Internal Medicine
                        </Typography>
                      </Stack>
                    </Box>
                  </Stack>

                  <Box
                    sx={{
                      px: 1.25,
                      py: 0.4,
                      borderRadius: "999px",
                      bgcolor: "#EAF5FF",
                      border: "1px solid #C6D5EA",
                      fontSize: 11,
                      fontWeight: 500,
                      color: "#2855FF",
                    }}
                  >
                    Live chat · 12:44
                  </Box>
                </Stack>

                {/* Chat messages */}
                <Stack spacing={1.5} sx={{ my: "auto", py: 1.5 }}>
                  <Box
                    sx={{
                      alignSelf: "flex-end",
                      maxWidth: "82%",
                      px: 1.75,
                      py: 1.25,
                      borderRadius: "14px 14px 4px 14px",
                      bgcolor: "#2855FF",
                      color: "#FFFFFF",
                      fontSize: 13,
                      lineHeight: 1.45,
                    }}
                  >
                    Hi Dr. Nair, my heart felt like it raced for ~20 seconds climbing stairs today.
                  </Box>

                  <Box
                    sx={{
                      alignSelf: "flex-start",
                      maxWidth: "84%",
                      px: 1.75,
                      py: 1.25,
                      borderRadius: "14px 14px 14px 4px",
                      bgcolor: "#FFFFFF",
                      border: "1px solid #DCE7F5",
                      color: "#101B36",
                      fontSize: 13,
                      lineHeight: 1.45,
                    }}
                  >
                    Thanks Elena — I&apos;ve reviewed your November ECG. Let&apos;s schedule a 48h Holter monitor check.
                  </Box>

                  <Stack
                    direction="row"
                    spacing={1}
                    sx={{
                      alignSelf: "flex-start",
                      alignItems: "center",
                      px: 1.5,
                      py: 0.85,
                      borderRadius: "10px",
                      bgcolor: "#EAF5FF",
                      border: "1px solid #C6D5EA",
                    }}
                  >
                    <Box sx={{ width: 7, height: 7, borderRadius: "9999px", bgcolor: "#2855FF" }} />
                    <Typography sx={{ fontSize: 12, fontWeight: 500, color: "#101B36" }}>
                      Holter monitor referral draft · Attached
                    </Typography>
                  </Stack>
                </Stack>

                {/* Composer bar */}
                <Stack
                  direction="row"
                  spacing={1}
                  sx={{
                    alignItems: "center",
                    justifyContent: "space-between",
                    px: 1.5,
                    py: 0.9,
                    borderRadius: "999px",
                    bgcolor: "#FFFFFF",
                    border: "1px solid #DCE7F5",
                  }}
                >
                  <Typography sx={{ fontSize: 12.5, color: "#898D94", pl: 0.5 }}>
                    Message Dr. Priya Nair...
                  </Typography>
                  <Box
                    sx={{
                      px: 1.5,
                      py: 0.55,
                      borderRadius: "999px",
                      bgcolor: "#2855FF",
                      color: "#FFFFFF",
                      fontSize: 11.5,
                      fontWeight: 500,
                    }}
                  >
                    Send
                  </Box>
                </Stack>
              </Box>

            {/* Bottom call control bar (Video & Voice modes) */}
              <Box
                aria-hidden={mode === "Live chat"}
                sx={{
                  position: "absolute",
                  left: 14,
                  right: 14,
                  bottom: 14,
                  zIndex: 2,
                  display: "flex",
                  flexWrap: "wrap",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 1.25,
                  opacity: mode === "Live chat" ? 0 : 1,
                  transform: mode === "Live chat" ? "translateY(8px)" : "translateY(0)",
                  pointerEvents: mode === "Live chat" ? "none" : "auto",
                  transition:
                    "opacity 380ms cubic-bezier(0.22, 0.7, 0.2, 1), transform 380ms cubic-bezier(0.22, 0.7, 0.2, 1)",
                }}
              >
                <Stack
                  direction="row"
                  spacing={1}
                  sx={{
                    alignItems: "center",
                    px: 1.5,
                    py: 0.85,
                    borderRadius: "999px",
                    bgcolor: "rgba(11, 29, 58, 0.78)",
                    backdropFilter: "blur(12px)",
                    border: "1px solid rgba(255, 255, 255, 0.14)",
                    color: "#FFFFFF",
                  }}
                >
                  <Box sx={{ width: 6, height: 6, borderRadius: "9999px", bgcolor: "#2855FF" }} />
                  <Typography
                    sx={{
                      fontFamily: "var(--font-mono), monospace",
                      fontSize: 11.5,
                      fontVariantNumeric: "tabular-nums",
                    }}
                  >
                    {mode} · 12:44
                  </Typography>
                </Stack>

                <Stack
                  direction="row"
                  spacing={1}
                  sx={{
                    alignItems: "center",
                    p: 0.6,
                    borderRadius: "999px",
                    bgcolor: "rgba(11, 29, 58, 0.78)",
                    backdropFilter: "blur(12px)",
                    border: "1px solid rgba(255, 255, 255, 0.14)",
                  }}
                >
                  <Tooltip title={micOn ? "Mute microphone" : "Unmute microphone"}>
                    <IconButton
                      size="small"
                      onClick={() => setMicOn((prev) => !prev)}
                      aria-label={micOn ? "Mute microphone" : "Unmute microphone"}
                      sx={{
                        width: 34,
                        height: 34,
                        color: micOn ? "#FFFFFF" : "#0b1d3a",
                        bgcolor: micOn ? "rgba(255,255,255,0.12)" : "#FFFFFF",
                        transition: "background-color 180ms ease, transform 160ms ease",
                        "&:hover": {
                          bgcolor: micOn ? "rgba(255,255,255,0.22)" : "#EAF5FF",
                          transform: "translateY(-1px)",
                        },
                      }}
                    >
                      {micOn ? <Mic size={16} strokeWidth={1.6} /> : <MicOff size={16} strokeWidth={1.6} />}
                    </IconButton>
                  </Tooltip>

                  <Tooltip title={camOn ? "Turn off camera" : "Turn on camera"}>
                    <IconButton
                      size="small"
                      onClick={() => setCamOn((prev) => !prev)}
                      aria-label={camOn ? "Turn off camera" : "Turn on camera"}
                      sx={{
                        width: 34,
                        height: 34,
                        color: camOn ? "#FFFFFF" : "#0b1d3a",
                        bgcolor: camOn ? "rgba(255,255,255,0.12)" : "#FFFFFF",
                        transition: "background-color 180ms ease, transform 160ms ease",
                        "&:hover": {
                          bgcolor: camOn ? "rgba(255,255,255,0.22)" : "#EAF5FF",
                          transform: "translateY(-1px)",
                        },
                      }}
                    >
                      {camOn ? <Video size={16} strokeWidth={1.6} /> : <VideoOff size={16} strokeWidth={1.6} />}
                    </IconButton>
                  </Tooltip>

                  <Tooltip title="End consultation">
                    <IconButton
                      component={Link}
                      href="/register"
                      size="small"
                      aria-label="End consultation"
                      sx={{
                        width: 40,
                        height: 34,
                        borderRadius: "999px",
                        color: "#FFFFFF",
                        bgcolor: "#D92D20",
                        transition: "background-color 180ms ease, transform 160ms ease",
                        "&:hover": {
                          bgcolor: "#B42318",
                          transform: "translateY(-1px)",
                        },
                      }}
                    >
                      <PhoneOff size={16} strokeWidth={1.6} />
                    </IconButton>
                  </Tooltip>
                </Stack>
              </Box>
          </Box>

          {/* Right clinical notes & segmented mode switcher */}
          <Box
            sx={{
              borderRadius: "14px",
              bgcolor: "#F4F8FF",
              border: "1px solid #DCE7F5",
              p: 2.5,
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              gap: 2.5,
            }}
          >
            <Box>
              <Stack
                direction="row"
                sx={{ alignItems: "baseline", justifyContent: "space-between", pb: 1.75 }}
              >
                <Typography
                  sx={{
                    fontFamily: "var(--font-display), sans-serif",
                    fontSize: 16,
                    fontWeight: 600,
                    color: "#101B36",
                  }}
                >
                  Elena Martinez
                </Typography>
                <Typography
                  sx={{
                    fontFamily: "var(--font-mono), monospace",
                    fontSize: 11.5,
                    color: "#4B5B7C",
                    fontVariantNumeric: "tabular-nums",
                  }}
                >
                  BP 122/78
                </Typography>
              </Stack>

              <Divider sx={{ borderColor: "#DCE7F5", mb: 2 }} />

              <Stack spacing={1.5}>
                <Box
                  sx={{
                    p: 1.75,
                    borderRadius: "10px",
                    bgcolor: "#FFFFFF",
                    border: "1px solid #DCE7F5",
                  }}
                >
                  <Typography sx={{ fontSize: 11.5, fontWeight: 500, color: "#4B5B7C", mb: 0.5 }}>
                    Patient
                  </Typography>
                  <Typography sx={{ fontSize: 13.5, lineHeight: 1.5, color: "#101B36" }}>
                    My heart feels like it races for 20 seconds on stairs.
                  </Typography>
                </Box>

                <Box
                  sx={{
                    p: 1.75,
                    borderRadius: "10px",
                    bgcolor: "#EAF5FF",
                    border: "1px solid #DCE7F5",
                  }}
                >
                  <Typography sx={{ fontSize: 11.5, fontWeight: 500, color: "#2855FF", mb: 0.5 }}>
                    Dr. Nair
                  </Typography>
                  <Typography sx={{ fontSize: 13.5, lineHeight: 1.5, color: "#101B36" }}>
                    Thanks for sharing. Let us review your November ECG and schedule a Holter check.
                  </Typography>
                </Box>
              </Stack>
            </Box>

            {/* Segmented mode switcher with sliding dark pill */}
            <Box>
              <Divider sx={{ borderColor: "#DCE7F5", mb: 2 }} />
              <Box
                role="group"
                aria-label="Consultation mode"
                onMouseEnter={() => setIsSwitcherHovered(true)}
                onMouseLeave={() => setIsSwitcherHovered(false)}
                sx={{
                  position: "relative",
                  display: "grid",
                  gridTemplateColumns: "repeat(3, 1fr)",
                  p: "4px",
                  borderRadius: "999px",
                  bgcolor: "#FFFFFF",
                  border: "1px solid #DCE7F5",
                }}
              >
                <Box
                  aria-hidden="true"
                  sx={{
                    position: "absolute",
                    top: "4px",
                    bottom: "4px",
                    left: "4px",
                    width: "calc((100% - 8px) / 3)",
                    borderRadius: "999px",
                    bgcolor: "#2855FF",
                    boxShadow: "0 6px 16px -6px rgba(11, 29, 58, 0.45)",
                    transform: `translateX(${modes.findIndex((m) => m.id === mode) * 100}%)`,
                    transition: prefersReducedMotion
                      ? "none"
                      : "transform 420ms cubic-bezier(0.22, 0.7, 0.2, 1)",
                    zIndex: 0,
                  }}
                />
                {modes.map((item) => {
                  const Icon = item.icon;
                  const isActive = mode === item.id;
                  return (
                    <Button
                      key={item.id}
                      type="button"
                      onClick={() => setMode(item.id)}
                      startIcon={<Icon size={14} strokeWidth={1.6} />}
                      disableElevation
                      sx={{
                        position: "relative",
                        zIndex: 1,
                        borderRadius: "999px",
                        py: 0.85,
                        px: 1.25,
                        minWidth: 0,
                        fontFamily: "var(--font-inter-tight), sans-serif",
                        fontSize: 13,
                        fontWeight: 500,
                        textTransform: "none",
                        bgcolor: "transparent",
                        color: isActive ? "#FFFFFF" : "#4B5B7C",
                        transition: "color 280ms ease",
                        "&:hover": {
                          bgcolor: "transparent",
                          color: isActive ? "#FFFFFF" : "#0b1d3a",
                        },
                      }}
                    >
                      {item.label}
                    </Button>
                  );
                })}
              </Box>
            </Box>
          </Box>
        </Box>
      </Paper>
      </ScrollReveal>
    </Box>
  );
}

export function RecordsAndEmergencySection({ onOpenSos }: { onOpenSos: () => void }) {
  const [taken, setTaken] = useState(false);

  const lipidRows = [
    { label: "Document", value: "Comprehensive lipid panel", mono: false },
    { label: "Total cholesterol", value: "176 mg/dL", mono: true },
    { label: "HDL cholesterol", value: "58 mg/dL", mono: true, good: true },
    { label: "LDL cholesterol", value: "98 mg/dL", mono: true },
  ];

  const idRows = [
    { label: "Blood type", value: "O positive (O+)", alert: false },
    { label: "Allergies", value: "Penicillin", alert: true },
    { label: "Primary contact", value: "Daniel Lin (spouse)", alert: false },
  ];

  return (
    <Box className="max-w-7xl mx-auto px-4 sm:px-8 space-y-6">
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", lg: "1fr 1fr" },
          gap: 3,
        }}
      >
        {/* OCR Medical Document Vault */}
        <ScrollReveal direction="left">
        <Paper
          elevation={0}
          sx={{
            p: 3.5,
            borderRadius: "16px",
            border: "1px solid #DCE7F5",
            bgcolor: "#FFFFFF",
            display: "flex",
            flexDirection: "column",
            gap: 2.5,
            height: "100%",
            transition: "border-color 200ms ease",
            "&:hover": { borderColor: "#9EB7E5" },
          }}
        >
          <Stack direction="row" sx={{ alignItems: "center", justifyContent: "space-between", gap: 2 }}>
            <Stack direction="row" spacing={1.25} sx={{ alignItems: "center" }}>
              <Box
                sx={{
                  width: 32,
                  height: 32,
                  borderRadius: "8px",
                  bgcolor: "#F4F8FF",
                  border: "1px solid #DCE7F5",
                  color: "#2855FF",
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <ScanText size={16} strokeWidth={1.5} />
              </Box>
              <Typography
                component="h3"
                sx={{
                  fontFamily: "var(--font-display), sans-serif",
                  fontSize: 19,
                  fontWeight: 600,
                  color: "#101B36",
                }}
              >
                OCR medical document vault
              </Typography>
            </Stack>
            <Stack direction="row" spacing={0.75} sx={{ alignItems: "center", flexShrink: 0 }}>
              <Box sx={{ width: 6, height: 6, borderRadius: "9999px", bgcolor: "#16865D" }} />
              <Typography sx={{ fontSize: 12, color: "#4B5B7C", fontWeight: 500 }}>
                OCR active
              </Typography>
            </Stack>
          </Stack>

          <Typography sx={{ fontSize: 14, lineHeight: 1.55, color: "#4B5B7C" }}>
            Scan prescriptions, lab panels, and discharge summaries into structured, editable health records.
          </Typography>

          <Box
            sx={{
              borderRadius: "12px",
              border: "1px solid #DCE7F5",
              bgcolor: "#F4F8FF",
              overflow: "hidden",
            }}
          >
            {lipidRows.map((row, idx) => (
              <Box key={row.label}>
                <Stack
                  direction="row"
                  sx={{
                    px: 2.25,
                    py: 1.4,
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 2,
                  }}
                >
                  <Typography sx={{ fontSize: 13, color: "#4B5B7C" }}>{row.label}</Typography>
                  <Typography
                    sx={{
                      fontSize: 13.5,
                      fontWeight: 500,
                      fontFamily: row.mono ? "var(--font-mono), monospace" : "inherit",
                      fontVariantNumeric: "tabular-nums",
                      color: row.good ? "#0E6243" : "#101B36",
                    }}
                  >
                    {row.value}
                  </Typography>
                </Stack>
                {idx < lipidRows.length - 1 && <Divider sx={{ borderColor: "#DCE7F5" }} />}
              </Box>
            ))}
          </Box>
        </Paper>
        </ScrollReveal>

        {/* Medicine Reminders */}
        <ScrollReveal direction="right" delay={0.08}>
        <Paper
          elevation={0}
          sx={{
            p: 3.5,
            borderRadius: "16px",
            border: "1px solid #DCE7F5",
            bgcolor: "#FFFFFF",
            display: "flex",
            flexDirection: "column",
            gap: 2.5,
            height: "100%",
            transition: "border-color 200ms ease",
            "&:hover": { borderColor: "#9EB7E5" },
          }}
        >
          <Stack direction="row" sx={{ alignItems: "baseline", justifyContent: "space-between" }}>
            <Typography
              component="h3"
              sx={{
                fontFamily: "var(--font-display), sans-serif",
                fontSize: 19,
                fontWeight: 600,
                color: "#101B36",
              }}
            >
              Medicine reminders
            </Typography>
            <Typography sx={{ fontSize: 12, color: "#4B5B7C" }}>Daily schedule</Typography>
          </Stack>

          <Box
            sx={{
              borderRadius: "12px",
              border: "1px solid #DCE7F5",
              bgcolor: "#F4F8FF",
              overflow: "hidden",
            }}
          >
            <Stack
              direction="row"
              sx={{ px: 2.25, py: 1.75, alignItems: "center", justifyContent: "space-between", gap: 2 }}
            >
              <Box>
                <Typography sx={{ fontSize: 14, fontWeight: 500, color: "#101B36" }}>
                  Metoprolol 25mg
                </Typography>
                <Typography sx={{ fontFamily: "var(--font-mono), monospace", fontSize: 11.5, color: "#4B5B7C" }}>
                  08:00
                </Typography>
              </Box>
              <Stack direction="row" spacing={0.75} sx={{ alignItems: "center" }}>
                <Box sx={{ width: 6, height: 6, borderRadius: "9999px", bgcolor: "#16865D" }} />
                <Typography sx={{ fontSize: 12, color: "#0E6243", fontWeight: 500 }}>Completed</Typography>
              </Stack>
            </Stack>

            <Divider sx={{ borderColor: "#DCE7F5" }} />

            <Stack
              direction="row"
              sx={{ px: 2.25, py: 1.75, bgcolor: "#FFF5F5", alignItems: "center", justifyContent: "space-between", gap: 2 }}
            >
              <Box>
                <Typography sx={{ fontSize: 14, fontWeight: 500, color: "#101B36" }}>
                  Vitamin D3 1000 IU
                </Typography>
                <Typography sx={{ fontFamily: "var(--font-mono), monospace", fontSize: 11.5, color: "#4B5B7C" }}>
                  12:30
                </Typography>
              </Box>
              <Stack direction="row" spacing={0.75} sx={{ alignItems: "center" }}>
                <Box sx={{ width: 6, height: 6, borderRadius: "9999px", bgcolor: "#B81D1D" }} />
                <Typography sx={{ fontSize: 12, color: "#B81D1D", fontWeight: 500 }}>Missed</Typography>
              </Stack>
            </Stack>

            <Divider sx={{ borderColor: "#DCE7F5" }} />

            <Stack
              direction="row"
              sx={{ px: 2.25, py: 1.75, bgcolor: "#FFFFFF", alignItems: "center", justifyContent: "space-between", gap: 2 }}
            >
              <Box>
                <Typography sx={{ fontSize: 14, fontWeight: 500, color: "#101B36" }}>
                  Atorvastatin 10mg
                </Typography>
                <Typography sx={{ fontFamily: "var(--font-mono), monospace", fontSize: 11.5, color: "#4B5B7C" }}>
                  20:00
                </Typography>
              </Box>
              <Button
                type="button"
                size="small"
                disableElevation
                onClick={() => setTaken((prev) => !prev)}
                startIcon={taken ? <Check size={14} strokeWidth={2} /> : undefined}
                sx={{
                  borderRadius: "999px",
                  px: 2,
                  py: 0.65,
                  fontFamily: "var(--font-inter-tight), sans-serif",
                  fontSize: 12.5,
                  fontWeight: 500,
                  textTransform: "none",
                  bgcolor: taken ? "#E7F5EF" : "#2855FF",
                  color: taken ? "#0E6243" : "#FFFFFF",
                  transition: "background-color 200ms ease, color 200ms ease, transform 160ms ease",
                  "&:hover": {
                    bgcolor: taken ? "#D4EFE3" : "#1E44D9",
                    transform: "translateY(-1px)",
                  },
                }}
              >
                {taken ? "Taken" : "Mark taken"}
              </Button>
            </Stack>
          </Box>
        </Paper>
        </ScrollReveal>
      </Box>

      {/* Emergency SOS & Medical ID */}
      <ScrollReveal direction="up" delay={0.06}>
      <Paper
        elevation={0}
        sx={{
          p: { xs: 3, lg: 4.5 },
          borderRadius: "20px",
          border: "1px solid #F7CACA",
          bgcolor: "#FFF5F5",
          display: "grid",
          gridTemplateColumns: { xs: "1fr", lg: "1.35fr 1fr" },
          gap: 4,
          alignItems: "center",
        }}
      >
        <Box sx={{ spaceY: 2 }}>
          <Stack direction="row" spacing={0.75} sx={{ alignItems: "center", mb: 1.5 }}>
            <ShieldAlert size={15} strokeWidth={1.6} color="#B81D1D" />
            <Typography sx={{ fontSize: 12, fontWeight: 500, color: "#B81D1D", fontFamily: "var(--font-mono), monospace" }}>
              Emergency SOS and scanner
            </Typography>
          </Stack>
          <Typography
            component="h3"
            sx={{
              fontFamily: "var(--font-display), sans-serif",
              fontSize: "clamp(24px, 2.5vw, 32px)",
              fontWeight: 600,
              letterSpacing: "-0.02em",
              color: "#101B36",
              mb: 1.25,
            }}
          >
            When every moment matters
          </Typography>
          <Typography sx={{ fontSize: 14.5, lineHeight: 1.6, color: "#4B5B7C", maxWidth: "56ch", mb: 3 }}>
            Trigger an immediate SOS alert to notify emergency contacts and surface critical medical ID details via the Emergency Scanner. MediAI supports coordination and does not replace local emergency services.
          </Typography>

          <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5} sx={{ alignItems: { xs: "stretch", sm: "center" } }}>
            <Button
              type="button"
              onClick={onOpenSos}
              variant="contained"
              disableElevation
              startIcon={<ShieldAlert size={15} strokeWidth={1.7} />}
              sx={{
                borderRadius: "999px",
                height: 42,
                px: 2.75,
                bgcolor: "#D92D20",
                color: "#FFFFFF",
                fontFamily: "var(--font-inter-tight), sans-serif",
                fontSize: 13.5,
                fontWeight: 500,
                textTransform: "none",
                transition: "background-color 180ms ease, transform 180ms ease",
                "&:hover": {
                  bgcolor: "#B42318",
                  transform: "translateY(-1px)",
                },
              }}
            >
              Test emergency SOS
            </Button>

            <Button
              component={Link}
              href="/emergency-scan"
              variant="outlined"
              endIcon={<ArrowRight size={14} strokeWidth={1.7} />}
              sx={{
                borderRadius: "999px",
                height: 42,
                px: 2.5,
                bgcolor: "#FFFFFF",
                borderColor: "#EBC5C5",
                color: "#101B36",
                fontFamily: "var(--font-inter-tight), sans-serif",
                fontSize: 13.5,
                fontWeight: 500,
                textTransform: "none",
                transition: "border-color 180ms ease, background-color 180ms ease, color 180ms ease, transform 180ms ease",
                "&:hover": {
                  borderColor: "#D92D20",
                  bgcolor: "#FFFFFF",
                  color: "#B81D1D",
                  transform: "translateY(-1px)",
                },
              }}
            >
              Open emergency scan
            </Button>
          </Stack>
        </Box>

        <Paper
          elevation={0}
          sx={{
            p: 2.5,
            borderRadius: "14px",
            border: "1px solid #DCE7F5",
            bgcolor: "#FFFFFF",
          }}
        >
          <Stack direction="row" sx={{ alignItems: "center", justifyContent: "space-between", pb: 1.5 }}>
            <Typography sx={{ fontFamily: "var(--font-display), sans-serif", fontSize: 15, fontWeight: 600, color: "#101B36" }}>
              Emergency medical ID
            </Typography>
            <Stack direction="row" spacing={0.75} sx={{ alignItems: "center" }}>
              <Box sx={{ width: 6, height: 6, borderRadius: "9999px", bgcolor: "#D92D20" }} />
              <Typography sx={{ fontSize: 11.5, color: "#B81D1D", fontWeight: 500 }}>
                Scanner ready
              </Typography>
            </Stack>
          </Stack>
          <Divider sx={{ borderColor: "#DCE7F5" }} />
          {idRows.map((row, idx) => (
            <Box key={row.label}>
              <Stack direction="row" sx={{ py: 1.25, justifyContent: "space-between", alignItems: "center", gap: 2 }}>
                <Typography sx={{ fontSize: 13, color: "#4B5B7C" }}>{row.label}</Typography>
                <Typography
                  sx={{
                    fontSize: 13.5,
                    fontWeight: 500,
                    color: row.alert ? "#B81D1D" : "#101B36",
                  }}
                >
                  {row.value}
                </Typography>
              </Stack>
              {idx < idRows.length - 1 && <Divider sx={{ borderColor: "#F0F4FA" }} />}
            </Box>
          ))}
        </Paper>
      </Paper>
      </ScrollReveal>
    </Box>
  );
}

export function WorkflowReportSection() {
  const [reportState, setReportState] = useState<"draft" | "reviewed" | "approved">("draft");

  const statusText =
    reportState === "draft"
      ? "Draft, pending doctor review"
      : reportState === "reviewed"
      ? "Reviewed, ready for sign-off"
      : "Approved and shared";

  const statusDot =
    reportState === "approved"
      ? "#16865D"
      : reportState === "reviewed"
      ? "#2855FF"
      : "#4B5B7C";

  const signOffSteps = [
    { step: "01", title: "Consultation captured", desc: "Notes structured from session", done: true },
    { step: "02", title: "Editable AI draft", desc: "Locked until clinician review", done: reportState !== "draft" },
    { step: "03", title: "Physician approved", desc: "Synced to patient record", done: reportState === "approved" },
  ];

  const reportFields = [
    {
      label: "Chief complaint",
      text: "Exertional palpitations lasting about 20 seconds when climbing stairs; no chest pressure or dizziness reported.",
    },
    {
      label: "Clinical observations",
      text: "Lipid panel within target (LDL 98 mg/dL); prior baseline ECG shows normal sinus rhythm.",
    },
    {
      label: "Follow-up plan",
      text: "48-hour ambulatory Holter monitor; continue Metoprolol 25mg daily; follow-up in 2 weeks.",
    },
  ];

  return (
    <Box component="section" id="workflow" sx={{ py: { xs: 8, md: 11 }, bgcolor: "#FFFFFF", borderBottom: "1px solid #DCE7F5" }}>
      <Box
        className="max-w-7xl mx-auto px-4 sm:px-8"
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", lg: "42% 58%" },
          gap: { xs: 5, lg: 7 },
          alignItems: "center",
        }}
      >
        {/* Left: editorial heading + calm 3-step sign-off rail (no glowing brain) */}
        <ScrollReveal direction="left">
        <Box>
          <Typography
            sx={{
              fontFamily: "var(--font-mono), monospace",
              fontSize: 12,
              fontWeight: 500,
              color: "#2855FF",
              mb: 1.5,
              fontVariantNumeric: "tabular-nums",
            }}
          >
            02 Clinical workflow
          </Typography>
          <Typography
            component="h2"
            sx={{
              fontFamily: "var(--font-display), sans-serif",
              fontSize: "clamp(28px, 3vw, 40px)",
              fontWeight: 600,
              lineHeight: 1.12,
              letterSpacing: "-0.025em",
              color: "#101B36",
              mb: 2,
            }}
          >
            Conversations become meaningful records
          </Typography>
          <Typography sx={{ fontSize: 15, lineHeight: 1.6, color: "#4B5B7C", mb: 3.5 }}>
            MediAI structures consultation conversations into editable clinical drafts. Every report stays clearly marked as a draft until the attending doctor approves it.
          </Typography>

          <Box sx={{ position: "relative" }}>
            <Divider sx={{ borderColor: "#DCE7F5" }} />
            {signOffSteps.map((item, idx) => (
              <Box key={item.step} sx={{ position: "relative" }}>
                {idx < signOffSteps.length - 1 && (
                  <Box
                    aria-hidden="true"
                    sx={{
                      position: "absolute",
                      left: 11,
                      top: 34,
                      bottom: -14,
                      width: "1.5px",
                      bgcolor: item.done ? "#2855FF" : "#DCE7F5",
                      transition: "background-color 220ms ease",
                      zIndex: 0,
                    }}
                  />
                )}
                <Stack direction="row" spacing={2} sx={{ py: 1.75, alignItems: "center" }}>
                  <Box
                    sx={{
                      position: "relative",
                      zIndex: 1,
                      width: 24,
                      height: 24,
                      borderRadius: "9999px",
                      display: "inline-flex",
                      alignItems: "center",
                      justifyContent: "center",
                      bgcolor: item.done ? "#EAF1FF" : "#F8FAFC",
                      border: "1px solid",
                      borderColor: item.done ? "#2855FF" : "#DCE7F5",
                      fontFamily: "var(--font-mono), monospace",
                      fontSize: 11,
                      fontWeight: 600,
                      color: item.done ? "#2855FF" : "#4B5B7C",
                      fontVariantNumeric: "tabular-nums",
                      flexShrink: 0,
                    }}
                  >
                    {item.step}
                  </Box>
                  <Box sx={{ flex: 1 }}>
                    <Typography sx={{ fontSize: 14.5, fontWeight: 500, color: "#101B36" }}>
                      {item.title}
                    </Typography>
                    <Typography sx={{ fontSize: 12.5, color: "#4B5B7C" }}>{item.desc}</Typography>
                  </Box>
                  <Box
                    sx={{
                      px: 1.25,
                      py: 0.35,
                      borderRadius: "999px",
                      fontSize: 11,
                      fontWeight: 500,
                      bgcolor: item.done ? "#ECFDF5" : "#F4F8FF",
                      border: "1px solid",
                      borderColor: item.done ? "#A7F3D0" : "#DCE7F5",
                      color: item.done ? "#16865D" : "#4B5B7C",
                      transition: "background-color 220ms ease, border-color 220ms ease, color 220ms ease",
                    }}
                  >
                    {item.done ? "Completed" : "Pending"}
                  </Box>
                </Stack>
                <Divider sx={{ borderColor: "#DCE7F5" }} />
              </Box>
            ))}
          </Box>
        </Box>
        </ScrollReveal>

        {/* Right: structured report draft card */}
        <ScrollReveal direction="right" delay={0.08}>
        <Paper
          elevation={0}
          sx={{
            p: { xs: 2.5, sm: 3.5 },
            borderRadius: "18px",
            border: "1px solid #DCE7F5",
            bgcolor: "#FFFFFF",
          }}
        >
          <Stack
            direction={{ xs: "column", sm: "row" }}
            sx={{ alignItems: { xs: "flex-start", sm: "center" }, justifyContent: "space-between", gap: 1.5, pb: 2.25 }}
          >
            <Box>
              <Typography sx={{ fontFamily: "var(--font-display), sans-serif", fontSize: 17, fontWeight: 600, color: "#101B36" }}>
                Consultation report for Elena Martinez
              </Typography>
              <Typography sx={{ fontSize: 12.5, color: "#4B5B7C", mt: 0.25 }}>
                AI-generated draft requiring physician review and approval
              </Typography>
            </Box>
            <Stack direction="row" spacing={0.75} sx={{ alignItems: "center", flexShrink: 0 }}>
              <Box sx={{ width: 6, height: 6, borderRadius: "9999px", bgcolor: statusDot }} />
              <Typography sx={{ fontSize: 12, fontWeight: 500, color: "#101B36" }}>
                {statusText}
              </Typography>
            </Stack>
          </Stack>

          <Divider sx={{ borderColor: "#DCE7F5", mb: 2 }} />

          <Stack spacing={1.5} sx={{ mb: 2.5 }}>
            {reportFields.map((field) => (
              <Box
                key={field.label}
                sx={{
                  p: 2,
                  borderRadius: "12px",
                  bgcolor: "#F4F8FF",
                  border: "1px solid #DCE7F5",
                }}
              >
                <Typography sx={{ fontSize: 11.5, fontWeight: 500, color: "#2855FF", mb: 0.5 }}>
                  {field.label}
                </Typography>
                <Typography sx={{ fontSize: 13.5, lineHeight: 1.5, color: "#101B36" }}>
                  {field.text}
                </Typography>
              </Box>
            ))}
          </Stack>

          <Divider sx={{ borderColor: "#DCE7F5", mb: 2 }} />

          <Stack
            direction={{ xs: "column", sm: "row" }}
            spacing={1.5}
            sx={{ alignItems: { xs: "stretch", sm: "center" }, justifyContent: "space-between" }}
          >
            <Typography sx={{ fontSize: 12.5, color: "#4B5B7C" }}>
              Human-in-the-loop clinical sign-off
            </Typography>
            <Stack direction="row" spacing={1.25}>
              <Button
                type="button"
                variant="outlined"
                onClick={() => setReportState("reviewed")}
                sx={{
                  borderRadius: "999px",
                  height: 38,
                  px: 2.25,
                  borderColor: "#DCE7F5",
                  color: "#101B36",
                  fontFamily: "var(--font-inter-tight), sans-serif",
                  fontSize: 13,
                  fontWeight: 500,
                  textTransform: "none",
                  transition: "border-color 180ms ease, background-color 180ms ease, transform 160ms ease",
                  "&:hover": {
                    borderColor: "#2855FF",
                    bgcolor: "#F4F8FF",
                    transform: "translateY(-1px)",
                  },
                }}
              >
                Mark reviewed
              </Button>
              <Button
                type="button"
                variant="contained"
                disableElevation
                onClick={() => setReportState("approved")}
                startIcon={reportState === "approved" ? <Check size={14} strokeWidth={2} /> : undefined}
                sx={{
                  borderRadius: "999px",
                  height: 38,
                  px: 2.5,
                  bgcolor: reportState === "approved" ? "#16865D" : "#2855FF",
                  color: "#FFFFFF",
                  fontFamily: "var(--font-inter-tight), sans-serif",
                  fontSize: 13,
                  fontWeight: 500,
                  textTransform: "none",
                  transition: "background-color 200ms ease, transform 160ms ease",
                  "&:hover": {
                    bgcolor: reportState === "approved" ? "#126E4C" : "#1E44D9",
                    transform: "translateY(-1px)",
                  },
                }}
              >
                {reportState === "approved" ? "Approved" : "Approve and share"}
              </Button>
            </Stack>
          </Stack>
        </Paper>
        </ScrollReveal>
      </Box>
    </Box>
  );
}

function VerificationStageIcon({ icon }: { icon: VerificationStage["icon"] }) {
  if (icon === "identity") return <UserCheck size={17} strokeWidth={1.6} />;
  if (icon === "credentials") return <FileCheck2 size={17} strokeWidth={1.6} />;
  if (icon === "approval") return <ShieldCheck size={17} strokeWidth={1.6} />;
  return <Lock size={17} strokeWidth={1.6} />;
}

export function VerifiedDoctorsSection() {
  return (
    <Box
      component="section"
      id="verified-doctors"
      className="medical-grid"
      sx={{ py: { xs: 8, md: 11 }, bgcolor: "#F4F8FF", borderBottom: "1px solid #DCE7F5" }}
    >
      <Box className="max-w-7xl mx-auto px-4 sm:px-8 space-y-10 md:space-y-12">
        {/* Editorial two-column layout */}
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr", lg: "1.05fr 0.95fr" },
            gap: { xs: 4, lg: 6 },
            alignItems: "center",
          }}
        >
          {/* Left editorial statement + prominent trust banner */}
          <ScrollReveal direction="left">
            <Stack spacing={3}>
              <Box>
                <Typography
                  sx={{
                    fontFamily: "var(--font-mono), monospace",
                    fontSize: 12,
                    fontWeight: 500,
                    letterSpacing: "0.08em",
                    color: "#2855FF",
                    mb: 1.5,
                    fontVariantNumeric: "tabular-nums",
                  }}
                >
                  03 — TRUST &amp; VERIFICATION
                </Typography>

                <Typography
                  component="h2"
                  sx={{
                    fontFamily: "var(--font-display), sans-serif",
                    fontSize: "clamp(30px, 3.2vw, 44px)",
                    fontWeight: 600,
                    lineHeight: 1.1,
                    letterSpacing: "-0.03em",
                    color: "#0b1d3a",
                    mb: 1.5,
                  }}
                >
                  Your health deserves verified professionals.
                </Typography>

                <Typography
                  sx={{
                    fontFamily: "var(--font-inter-tight), sans-serif",
                    fontSize: { xs: 18, md: 20 },
                    fontWeight: 500,
                    color: "#2855FF",
                    mb: 2,
                  }}
                >
                  Trust is earned. Never assumed.
                </Typography>

                <Typography
                  sx={{
                    fontSize: 15,
                    lineHeight: 1.65,
                    color: "#4B5B7C",
                    maxWidth: "54ch",
                  }}
                >
                  Every doctor must complete MediAI&apos;s verification process before being permitted to work on the platform. Your healthcare experience starts with accountability.
                </Typography>
              </Box>

              {/* Prominent Navy Trust Statement */}
              <Paper
                elevation={0}
                sx={{
                  p: { xs: 2.5, sm: 3 },
                  borderRadius: "16px",
                  bgcolor: "#F8FAFC",
                  color: "#0b1d3a",
                  border: "1px solid #DCE7F5",
                }}
              >
                <Stack direction="row" spacing={2} sx={{ alignItems: "flex-start" }}>
                  <Box
                    sx={{
                      width: 40,
                      height: 40,
                      borderRadius: "10px",
                      bgcolor: "#EAF1FF",
                      border: "1px solid #C6D5EA",
                      color: "#2855FF",
                      display: "inline-flex",
                      alignItems: "center",
                      justifyContent: "center",
                      flexShrink: 0,
                      mt: 0.25,
                    }}
                  >
                    <ShieldCheck size={20} strokeWidth={1.75} />
                  </Box>
                  <Box>
                    <Typography
                      sx={{
                        fontFamily: "var(--font-display), sans-serif",
                        fontSize: { xs: 14, sm: 15 },
                        fontWeight: 600,
                        color: "#0b1d3a",
                        mb: 0.5,
                      }}
                    >
                      No verification. No platform access.
                    </Typography>
                    <Typography
                      sx={{
                        fontSize: 13.5,
                        lineHeight: 1.55,
                        color: "#4B5B7C",
                      }}
                    >
                      Unverified doctors cannot provide consultations or access restricted doctor-side features on MediAI.
                    </Typography>
                  </Box>
                </Stack>
              </Paper>
            </Stack>
          </ScrollReveal>

          {/* Right realistic healthcare credential verification photograph */}
          <ScrollReveal direction="right" delay={0.08}>
            <Paper
              elevation={0}
              sx={{
                position: "relative",
                borderRadius: "18px",
                overflow: "hidden",
                border: "1px solid #DCE7F5",
                bgcolor: "#FFFFFF",
                boxShadow: "0 24px 56px -24px rgba(11, 29, 58, 0.22)",
              }}
            >
              <Box
                component="img"
                src="/landing/doctor-verification-review.jpg"
                alt="Medical credentialing desk with registration forms, verification checklist tablet, and stethoscope"
                sx={{
                  width: "100%",
                  height: { xs: 280, sm: 340, lg: 390 },
                  objectFit: "cover",
                  display: "block",
                }}
              />
              <Box
                sx={{
                  position: "absolute",
                  inset: "auto 0 0 0",
                  p: 2.25,
                  background:
                    "linear-gradient(180deg, rgba(11,29,58,0) 0%, rgba(11,29,58,0.82) 100%)",
                  color: "#FFFFFF",
                }}
              >
                <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
                  <Box
                    sx={{
                      width: 7,
                      height: 7,
                      borderRadius: "9999px",
                      bgcolor: "#2855FF",
                      flexShrink: 0,
                    }}
                  />
                  <Typography sx={{ fontSize: 12.5, fontWeight: 500, color: "#FFFFFF" }}>
                    Credential &amp; identity review required before doctor-side access is granted
                  </Typography>
                </Stack>
              </Box>
            </Paper>
          </ScrollReveal>
        </Box>

        {/* Connected 4-stage verification journey */}
        <Box sx={{ position: "relative" }}>
          {/* Animated horizontal connecting line (desktop) */}
          <Box
            aria-hidden="true"
            sx={{
              display: { xs: "none", lg: "block" },
              position: "absolute",
              top: 30,
              left: "8%",
              right: "8%",
              height: 2,
              bgcolor: "#DCE7F5",
              overflow: "hidden",
              zIndex: 0,
            }}
          >
            <motion.div
              initial={{ scaleX: 0 }}
              whileInView={{ scaleX: 1 }}
              viewport={{ once: false, amount: 0.2 }}
              transition={{ duration: 1.0, ease: [0.22, 0.7, 0.2, 1] }}
              style={{
                width: "100%",
                height: "100%",
                transformOrigin: "left",
                background: "linear-gradient(90deg, #2855FF 0%, #5b7cf0 100%)",
              }}
            />
          </Box>

          <Box
            sx={{
              position: "relative",
              zIndex: 1,
              display: "grid",
              gridTemplateColumns: { xs: "1fr", sm: "repeat(2, 1fr)", lg: "repeat(4, 1fr)" },
              gap: 2.5,
            }}
          >
            {DOCTOR_VERIFICATION_STAGES.map((stage, idx) => (
              <motion.div
                key={stage.step}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: false, amount: 0.15 }}
                transition={{
                  duration: 0.48,
                  delay: idx * 0.1,
                  ease: [0.22, 0.7, 0.2, 1],
                }}
              >
                <Paper
                  elevation={0}
                  sx={{
                    p: 2.5,
                    height: "100%",
                    borderRadius: "14px",
                    border: "1px solid #DCE7F5",
                    bgcolor: "#FFFFFF",
                    transition:
                      "border-color 220ms ease, box-shadow 260ms ease, transform 320ms cubic-bezier(0.34, 1.56, 0.64, 1)",
                    "&:hover": {
                      borderColor: "#2855FF",
                      boxShadow: "0 16px 34px -18px rgba(40, 85, 255, 0.24)",
                      transform: "translateY(-3px)",
                      "& .stage-icon": {
                        bgcolor: "#2855FF",
                        color: "#FFFFFF",
                        borderColor: "#2855FF",
                        transform: "scale(1.08)",
                      },
                    },
                  }}
                >
                  <Stack direction="row" spacing={1.5} sx={{ alignItems: "center", mb: 1.75 }}>
                    <motion.div
                      initial={{ scale: 0.85 }}
                      whileInView={{ scale: 1 }}
                      viewport={{ once: false, amount: 0.15 }}
                      transition={{ duration: 0.4, delay: idx * 0.1 + 0.12 }}
                    >
                      <Box
                        className="stage-icon"
                        sx={{
                          width: 36,
                          height: 36,
                          borderRadius: "10px",
                          bgcolor: "#EAF5FF",
                          border: "1px solid #C6D5EA",
                          color: "#2855FF",
                          display: "inline-flex",
                          alignItems: "center",
                          justifyContent: "center",
                          transition:
                            "background-color 220ms ease, color 220ms ease, border-color 220ms ease, transform 300ms cubic-bezier(0.34, 1.56, 0.64, 1)",
                        }}
                      >
                        <VerificationStageIcon icon={stage.icon} />
                      </Box>
                    </motion.div>
                    <Typography
                      sx={{
                        fontFamily: "var(--font-mono), monospace",
                        fontSize: 12,
                        fontWeight: 600,
                        color: "#2855FF",
                        fontVariantNumeric: "tabular-nums",
                      }}
                    >
                      {stage.step}
                    </Typography>
                  </Stack>

                  <Typography
                    component="h3"
                    sx={{
                      fontFamily: "var(--font-display), sans-serif",
                      fontSize: 16.5,
                      fontWeight: 600,
                      color: "#0b1d3a",
                      mb: 0.75,
                    }}
                  >
                    {stage.title}
                  </Typography>

                  <Typography sx={{ fontSize: 13.5, lineHeight: 1.55, color: "#4B5B7C" }}>
                    {stage.description}
                  </Typography>
                </Paper>
              </motion.div>
            ))}
          </Box>
        </Box>
      </Box>
    </Box>
  );
}

function BenchmarkIcon({ icon }: { icon: BenchmarkItem["icon"] }) {
  if (icon === "verified") return <ShieldCheck size={17} strokeWidth={1.5} />;
  if (icon === "route") return <Route size={17} strokeWidth={1.5} />;
  if (icon === "scanner") return <ScanText size={17} strokeWidth={1.5} />;
  return <ShieldAlert size={17} strokeWidth={1.5} />;
}

export function BenchmarksSection() {
  return (
    <Box component="section" id="clinical-benchmarks" sx={{ py: { xs: 8, md: 11 }, bgcolor: "#FFFFFF", borderBottom: "1px solid #DCE7F5" }}>
      <Box className="max-w-7xl mx-auto px-4 sm:px-8 space-y-8">
        <ScrollReveal direction="up">
        <Box sx={{ maxWidth: 620 }}>
          <Typography
            sx={{
              fontFamily: "var(--font-mono), monospace",
              fontSize: 12,
              fontWeight: 500,
              color: "#2855FF",
              mb: 1.5,
              fontVariantNumeric: "tabular-nums",
            }}
          >
            04 Clinical benchmarks
          </Typography>
          <Typography
            component="h2"
            sx={{
              fontFamily: "var(--font-display), sans-serif",
              fontSize: "clamp(28px, 3vw, 40px)",
              fontWeight: 600,
              lineHeight: 1.12,
              letterSpacing: "-0.025em",
              color: "#101B36",
              mb: 1.5,
            }}
          >
            Built around clinical accountability
          </Typography>
          <Typography sx={{ fontSize: 15, color: "#4B5B7C" }}>
            Every capability keeps licensed physicians in control of clinical decisions while reducing friction between visits.
          </Typography>
        </Box>
        </ScrollReveal>

        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr", sm: "repeat(2, 1fr)", lg: "repeat(4, 1fr)" },
            gap: 2.5,
          }}
        >
          {CLINICAL_BENCHMARKS.map((item, idx) => {
            const accent = "#2855FF";
            return (
              <ScrollReveal key={item.id} direction="up" delay={idx * 0.07}>
              <Paper
                elevation={0}
                sx={{
                  p: 3,
                  height: "100%",
                  borderRadius: "16px",
                  border: "1px solid #DCE7F5",
                  bgcolor: "#F4F8FF",
                  transition:
                    "background-color 220ms ease, border-color 220ms ease, box-shadow 280ms ease, transform 340ms cubic-bezier(0.34, 1.56, 0.64, 1)",
                  "&:hover": {
                    bgcolor: "#FFFFFF",
                    borderColor: "#2855FF",
                    boxShadow: "0 16px 32px -18px rgba(16, 27, 54, 0.16)",
                    transform: "translateY(-4px)",
                    "& .bench-icon": {
                      bgcolor: accent,
                      color: "#FFFFFF",
                      borderColor: accent,
                      transform: "scale(1.1) rotate(-6deg)",
                    },
                  },
                }}
              >
                <Box
                  className="bench-icon"
                  sx={{
                    width: 36,
                    height: 36,
                    borderRadius: "8px",
                    bgcolor: "#FFFFFF",
                    border: "1px solid #DCE7F5",
                    color: accent,
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    mb: 2,
                    transition:
                      "background-color 220ms ease, color 220ms ease, border-color 220ms ease, transform 340ms cubic-bezier(0.34, 1.56, 0.64, 1) 50ms",
                  }}
                >
                  <BenchmarkIcon icon={item.icon} />
                </Box>
                <Typography
                  component="h3"
                  sx={{ fontFamily: "var(--font-display), sans-serif", fontSize: 16, fontWeight: 600, color: "#101B36", mb: 1 }}
                >
                  {item.title}
                </Typography>
                <Typography sx={{ fontSize: 13.5, lineHeight: 1.55, color: "#4B5B7C" }}>
                  {item.description}
                </Typography>
              </Paper>
              </ScrollReveal>
            );
          })}
        </Box>
      </Box>
    </Box>
  );
}

export function FaqSection() {
  const [expanded, setExpanded] = useState<number | false>(0);

  return (
    <Box
      component="section"
      id="faq"
      className="medical-grid"
      sx={{ py: { xs: 8, md: 11 }, bgcolor: "#F4F8FF" }}
    >
      <Box className="max-w-7xl mx-auto px-4 sm:px-8">
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr", lg: "0.88fr 1.12fr" },
            gap: { xs: 4, lg: 6 },
            alignItems: "start",
          }}
        >
          {/* Left sticky editorial column */}
          <ScrollReveal direction="left">
            <Box sx={{ position: { lg: "sticky" }, top: { lg: 104 } }}>
              <Typography
                sx={{
                  fontFamily: "var(--font-mono), monospace",
                  fontSize: 12,
                  fontWeight: 500,
                  letterSpacing: "0.08em",
                  color: "#2855FF",
                  mb: 1.5,
                  fontVariantNumeric: "tabular-nums",
                }}
              >
                05 — FAQ
              </Typography>
              <Typography
                component="h2"
                sx={{
                  fontFamily: "var(--font-display), sans-serif",
                  fontSize: "clamp(28px, 3vw, 40px)",
                  fontWeight: 600,
                  lineHeight: 1.12,
                  letterSpacing: "-0.025em",
                  color: "#0b1d3a",
                  mb: 1.75,
                }}
              >
                Clear answers on how MediAI works
              </Typography>
              <Typography sx={{ fontSize: 15, lineHeight: 1.6, color: "#4B5B7C", mb: 3.5, maxWidth: "42ch" }}>
                Everything patients and clinicians ask about symptom routing, doctor verification, OCR vaults, and Emergency SOS.
              </Typography>

              <Paper
                elevation={0}
                sx={{
                  p: 3,
                  borderRadius: "18px",
                  background: "linear-gradient(135deg, #1B3A8A 0%, #2855FF 100%)",
                  color: "#FFFFFF",
                  border: "1px solid rgba(255, 255, 255, 0.18)",
                  boxShadow: "0 20px 44px -16px rgba(40, 85, 255, 0.38)",
                }}
              >
                <Typography
                  sx={{
                    fontFamily: "var(--font-display), sans-serif",
                    fontSize: 17.5,
                    fontWeight: 600,
                    color: "#FFFFFF",
                    mb: 0.75,
                  }}
                >
                  Ready to explore MediAI?
                </Typography>
                <Typography sx={{ fontSize: 13.5, lineHeight: 1.55, color: "rgba(255, 255, 255, 0.86)", mb: 2.5 }}>
                  Create your patient workspace or review the emergency face-scan tool.
                </Typography>
                <Stack direction="row" spacing={1.5} sx={{ flexWrap: "wrap", alignItems: "center" }}>
                  <Button
                    component={Link}
                    href="/register"
                    variant="contained"
                    disableElevation
                    endIcon={<ArrowRight size={15} strokeWidth={1.9} />}
                    sx={{
                      borderRadius: "999px",
                      bgcolor: "#FFFFFF",
                      color: "#1B3A8A",
                      px: 2.5,
                      py: 0.9,
                      fontFamily: "var(--font-inter-tight), sans-serif",
                      fontSize: 13.5,
                      fontWeight: 600,
                      textTransform: "none",
                      boxShadow: "0 8px 20px -6px rgba(11, 29, 58, 0.28)",
                      transition: "transform 260ms cubic-bezier(0.34, 1.56, 0.64, 1), background-color 180ms ease",
                      "&:hover": {
                        bgcolor: "#EAF5FF",
                        transform: "translateY(-1.5px)",
                      },
                      "&:active": {
                        transform: "scale(0.965)",
                      },
                    }}
                  >
                    Get started
                  </Button>
                  <Button
                    component={Link}
                    href="/emergency-scan"
                    variant="outlined"
                    sx={{
                      borderRadius: "999px",
                      color: "#FFFFFF",
                      borderColor: "rgba(255, 255, 255, 0.45)",
                      bgcolor: "rgba(255, 255, 255, 0.1)",
                      px: 2.5,
                      py: 0.9,
                      fontSize: 13.5,
                      fontWeight: 500,
                      textTransform: "none",
                      "&:hover": {
                        borderColor: "#FFFFFF",
                        bgcolor: "rgba(255, 255, 255, 0.2)",
                      },
                    }}
                  >
                    Emergency scan
                  </Button>
                </Stack>
              </Paper>
            </Box>
          </ScrollReveal>

          {/* Right numbered accordion stack */}
          <ScrollReveal direction="right" delay={0.08}>
            <Stack spacing={1.75}>
              {LANDING_FAQ_ITEMS.map((item, idx) => {
                const isOpen = expanded === idx;
                const stepNum = String(idx + 1).padStart(2, "0");
                return (
                  <Accordion
                    key={item.question}
                    expanded={isOpen}
                    onChange={(_, isExp) => setExpanded(isExp ? idx : false)}
                    elevation={0}
                    disableGutters
                    sx={{
                      borderRadius: "16px !important",
                      border: "1px solid",
                      borderColor: isOpen ? "#2855FF" : "#DCE7F5",
                      bgcolor: "#FFFFFF",
                      overflow: "hidden",
                      boxShadow: isOpen
                        ? "0 18px 40px -22px rgba(40, 85, 255, 0.28)"
                        : "0 4px 16px -12px rgba(11, 29, 58, 0.08)",
                      transition:
                        "border-color 220ms ease, box-shadow 260ms ease, transform 280ms cubic-bezier(0.34, 1.56, 0.64, 1)",
                      "&:hover": {
                        borderColor: isOpen ? "#2855FF" : "#B8CAE4",
                        transform: "translateY(-1.5px)",
                      },
                      "&::before": { display: "none" },
                    }}
                  >
                    <AccordionSummary
                      expandIcon={
                        <Box
                          sx={{
                            width: 30,
                            height: 30,
                            borderRadius: "9999px",
                            bgcolor: isOpen ? "#2855FF" : "#F4F8FF",
                            color: isOpen ? "#FFFFFF" : "#4B5B7C",
                            border: "1px solid",
                            borderColor: isOpen ? "#2855FF" : "#DCE7F5",
                            display: "inline-flex",
                            alignItems: "center",
                            justifyContent: "center",
                            transition:
                              "background-color 220ms ease, color 220ms ease, border-color 220ms ease, transform 320ms cubic-bezier(0.34, 1.56, 0.64, 1)",
                          }}
                        >
                          <ChevronDown size={16} strokeWidth={1.8} />
                        </Box>
                      }
                      sx={{
                        px: { xs: 2.25, sm: 3 },
                        py: 1.25,
                        "& .MuiAccordionSummary-expandIconWrapper": {
                          transition: "transform 320ms cubic-bezier(0.34, 1.56, 0.64, 1)",
                        },
                        "& .MuiAccordionSummary-content": { my: 0.75 },
                      }}
                    >
                      <Stack direction="row" spacing={1.75} sx={{ alignItems: "center", pr: 1 }}>
                        <Typography
                          component="span"
                          sx={{
                            fontFamily: "var(--font-mono), monospace",
                            fontSize: 12,
                            fontWeight: 600,
                            color: isOpen ? "#2855FF" : "#898D94",
                            fontVariantNumeric: "tabular-nums",
                            flexShrink: 0,
                          }}
                        >
                          {stepNum}
                        </Typography>
                        <Typography
                          sx={{
                            fontFamily: "var(--font-display), sans-serif",
                            fontSize: { xs: 15, sm: 16 },
                            fontWeight: 600,
                            color: "#0b1d3a",
                          }}
                        >
                          {item.question}
                        </Typography>
                      </Stack>
                    </AccordionSummary>
                    <AccordionDetails sx={{ px: { xs: 2.25, sm: 3 }, pt: 0, pb: 2.75 }}>
                      <Box sx={{ pl: { xs: 0, sm: 4.25 }, borderTop: "1px solid #F0F4FA", pt: 1.75 }}>
                        <Typography sx={{ fontSize: 14, lineHeight: 1.65, color: "#4B5B7C" }}>
                          {item.answer}
                        </Typography>
                      </Box>
                    </AccordionDetails>
                  </Accordion>
                );
              })}
            </Stack>
          </ScrollReveal>
        </Box>
      </Box>
    </Box>
  );
}
