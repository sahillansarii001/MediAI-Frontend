"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ChevronDown,
  FileCheck2,
  Hospital,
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
  Video,
  VideoOff,
  ArrowRight,
} from "lucide-react";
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
  ECOSYSTEM_WORKSPACES,
  LANDING_FAQ_ITEMS,
  VERIFIED_SPECIALISTS,
  type BenchmarkItem,
} from "@/components/landing/LandingData";
import type { SpecialistCard } from "@/types";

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
          <span className="h-2 w-2 rounded-full bg-[#55D8F2]" />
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
  const [hoverId, setHoverId] = useState<"patient" | "doctor" | "hospital" | null>(null);
  const [scrollId, setScrollId] = useState<"patient" | "doctor" | "hospital">("patient");
  const rowRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  useEffect(() => {
    let rafId = 0;
    const updateActiveOnScroll = () => {
      if (rafId) return;
      rafId = requestAnimationFrame(() => {
        rafId = 0;
        const targetY = window.innerHeight * 0.5;
        let closestId: "patient" | "doctor" | "hospital" = ECOSYSTEM_WORKSPACES[0].id;
        let closestDist = Infinity;

        for (const workspace of ECOSYSTEM_WORKSPACES) {
          const el = rowRefs.current[workspace.id];
          if (!el) continue;
          const rect = el.getBoundingClientRect();
          const center = rect.top + rect.height / 2;
          const dist = Math.abs(center - targetY);
          if (dist < closestDist) {
            closestDist = dist;
            closestId = workspace.id;
          }
        }
        setScrollId((prev) => (prev === closestId ? prev : closestId));
      });
    };

    updateActiveOnScroll();
    window.addEventListener("scroll", updateActiveOnScroll, { passive: true });
    window.addEventListener("resize", updateActiveOnScroll, { passive: true });
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", updateActiveOnScroll);
      window.removeEventListener("resize", updateActiveOnScroll);
    };
  }, []);

  const activeId = hoverId ?? scrollId;
  const active = ECOSYSTEM_WORKSPACES.find((w) => w.id === activeId) ?? ECOSYSTEM_WORKSPACES[0];
  const meta = WORKSPACE_META[active.id];
  const ActiveIcon = meta.icon;

  return (
    <Box className="max-w-7xl mx-auto px-4 sm:px-8">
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

      {/* Master-detail switcher: 3 ruled selector rows + 1 wide preview panel */}
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", lg: "40% 60%" },
          gap: { xs: 3, lg: 5 },
          alignItems: "stretch",
        }}
      >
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
                  ref={(el: HTMLButtonElement | null) => {
                    rowRefs.current[workspace.id] = el;
                  }}
                  onClick={() => setHoverId(workspace.id)}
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
                    bgcolor: isSelected ? "#FFFFFF" : "transparent",
                    cursor: "pointer",
                    display: "grid",
                    gridTemplateColumns: "32px 1fr",
                    gap: 2,
                    alignItems: "start",
                    transition: "background-color 420ms cubic-bezier(0.22, 0.7, 0.2, 1)",
                    "&:hover": {
                      bgcolor: isSelected ? "#FFFFFF" : "rgba(255,255,255,0.65)",
                    },
                    "&::before": {
                      content: '""',
                      position: "absolute",
                      left: 0,
                      top: 16,
                      bottom: 16,
                      width: 2,
                      borderRadius: "2px",
                      bgcolor: "#2855FF",
                      opacity: isSelected ? 1 : 0,
                      transition: "opacity 420ms cubic-bezier(0.22, 0.7, 0.2, 1)",
                    },
                  }}
                >
                  <Box
                    sx={{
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
                      transition: "background-color 420ms cubic-bezier(0.22, 0.7, 0.2, 1), color 420ms cubic-bezier(0.22, 0.7, 0.2, 1), border-color 420ms cubic-bezier(0.22, 0.7, 0.2, 1)",
                    }}
                  >
                    <RowIcon size={16} strokeWidth={1.5} />
                  </Box>

                  <Box>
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

        <Paper
          key={active.id}
          elevation={0}
          sx={{
            p: { xs: 3, sm: 4 },
            borderRadius: "16px",
            border: "1px solid #DCE7F5",
            bgcolor: "#FFFFFF",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            gap: 3,
            animation: "ecoPanelFade 480ms cubic-bezier(0.22, 0.7, 0.2, 1)",
            "@keyframes ecoPanelFade": {
              from: { opacity: 0.45, transform: "translateY(6px)" },
              to: { opacity: 1, transform: "translateY(0)" },
            },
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
        </Paper>
      </Box>
    </Box>
  );
}

export function ConsultationPreviewSection() {
  const [mode, setMode] = useState<"HD video" | "HD voice" | "Live chat">("HD video");
  const [micOn, setMicOn] = useState(true);
  const [camOn, setCamOn] = useState(true);

  const modes = [
    { id: "HD video" as const, label: "Video", icon: Video },
    { id: "HD voice" as const, label: "Voice", icon: Phone },
    { id: "Live chat" as const, label: "Chat", icon: MessageSquare },
  ];

  return (
    <Box className="max-w-7xl mx-auto px-4 sm:px-8">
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
          {/* Video consultation stage */}
          <Box
            sx={{
              position: "relative",
              borderRadius: "14px",
              overflow: "hidden",
              border: "1px solid #DCE7F5",
              bgcolor: "#0b1d3a",
              minHeight: { xs: 300, lg: 396 },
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
                opacity: mode === "HD video" && camOn ? 1 : 0.22,
                filter: mode === "HD video" && camOn ? "none" : "blur(6px)",
                transition: "opacity 320ms ease, filter 320ms ease",
              }}
            />

            {/* Voice / camera-off quiet overlay */}
            {(mode !== "HD video" || !camOn) && (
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
                  {mode === "Live chat" ? (
                    <MessageSquare size={22} strokeWidth={1.5} />
                  ) : (
                    <Phone size={22} strokeWidth={1.5} />
                  )}
                </Box>
                <Typography sx={{ fontSize: 14, fontWeight: 500 }}>
                  {mode === "Live chat"
                    ? "Chat session active"
                    : !camOn && mode === "HD video"
                    ? "Camera paused"
                    : "HD voice connected"}
                </Typography>
              </Stack>
            )}

            {/* Doctor picture-in-picture */}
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
              }}
            >
              <Box
                component="img"
                src="/landing/doctor-marcus-vance.jpg"
                alt="Dr. Marcus Vance picture-in-picture"
                sx={{ width: "100%", height: { xs: 72, sm: 88 }, objectFit: "cover", display: "block" }}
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
                Dr. M. Vance
              </Typography>
            </Paper>

            {/* Bottom call control bar */}
            <Box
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
                <Box sx={{ width: 6, height: 6, borderRadius: "9999px", bgcolor: "#2fe0d0" }} />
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
                    Dr. Vance
                  </Typography>
                  <Typography sx={{ fontSize: 13.5, lineHeight: 1.5, color: "#101B36" }}>
                    Thanks for sharing. Let us review your November ECG and schedule a Holter check.
                  </Typography>
                </Box>
              </Stack>
            </Box>

            {/* Segmented mode switcher matching portal pill aesthetic */}
            <Box>
              <Divider sx={{ borderColor: "#DCE7F5", mb: 2 }} />
              <Stack
                direction="row"
                role="group"
                aria-label="Consultation mode"
                sx={{
                  p: 0.5,
                  borderRadius: "999px",
                  bgcolor: "#FFFFFF",
                  border: "1px solid #DCE7F5",
                  gap: 0.5,
                }}
              >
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
                        flex: 1,
                        borderRadius: "999px",
                        py: 0.8,
                        px: 1.25,
                        fontFamily: "var(--font-inter-tight), sans-serif",
                        fontSize: 13,
                        fontWeight: 500,
                        textTransform: "none",
                        bgcolor: isActive ? "#0b1d3a" : "transparent",
                        color: isActive ? "#FFFFFF" : "#4B5B7C",
                        transition: "background-color 220ms ease, color 220ms ease, transform 160ms ease",
                        "&:hover": {
                          bgcolor: isActive ? "#142d56" : "#F4F8FF",
                          color: isActive ? "#FFFFFF" : "#0b1d3a",
                        },
                      }}
                    >
                      {item.label}
                    </Button>
                  );
                })}
              </Stack>
            </Box>
          </Box>
        </Box>
      </Paper>
    </Box>
  );
}

export function RecordsAndEmergencySection({ onOpenSos }: { onOpenSos: () => void }) {
  const [taken, setTaken] = useState(false);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-8 space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-2xl bg-white border border-[#DCE7F5] p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-display text-xl font-semibold text-[#101B36]">
              OCR medical document vault
            </h3>
            <span className="px-2.5 py-1 rounded-md bg-[#E7F5EF] text-[#0E6243] text-xs font-medium">
              OCR active
            </span>
          </div>
          <p className="text-sm text-[#4B5B7C]">
            Scan prescriptions, lab panels, and discharge summaries into structured, editable health records.
          </p>
          <dl className="p-4 rounded-xl bg-[#F4F8FF] border border-[#DCE7F5] space-y-2.5 text-sm">
            <div className="flex justify-between gap-2">
              <dt className="text-[#4B5B7C]">Document</dt>
              <dd className="font-medium text-[#101B36]">Comprehensive lipid panel</dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-[#4B5B7C]">Total cholesterol</dt>
              <dd className="font-mono tabular-nums text-[#101B36]">176 mg/dL</dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-[#4B5B7C]">HDL cholesterol</dt>
              <dd className="font-mono tabular-nums text-[#0E6243]">58 mg/dL</dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-[#4B5B7C]">LDL cholesterol</dt>
              <dd className="font-mono tabular-nums text-[#101B36]">98 mg/dL</dd>
            </div>
          </dl>
        </div>

        <div className="rounded-2xl bg-white border border-[#DCE7F5] p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-display text-xl font-semibold text-[#101B36]">
              Medicine reminders
            </h3>
            <span className="text-xs text-[#4B5B7C]">Daily schedule</span>
          </div>
          <div className="space-y-2.5">
            <div className="flex items-center justify-between p-3.5 rounded-xl bg-[#F4F8FF] border border-[#DCE7F5]">
              <div>
                <p className="text-sm font-medium text-[#101B36]">Metoprolol 25mg</p>
                <p className="text-xs text-[#4B5B7C] font-mono tabular-nums">08:00</p>
              </div>
              <span className="px-2.5 py-1 rounded-md bg-[#E7F5EF] text-[#0E6243] text-xs font-medium">
                Completed
              </span>
            </div>

            <div className="flex items-center justify-between p-3.5 rounded-xl bg-[#FFF0F0] border border-[#FFD1D1]">
              <div>
                <p className="text-sm font-medium text-[#101B36]">Vitamin D3 1000 IU</p>
                <p className="text-xs text-[#4B5B7C] font-mono tabular-nums">12:30</p>
              </div>
              <span className="px-2.5 py-1 rounded-md bg-white text-[#B81D1D] text-xs font-medium">
                Missed
              </span>
            </div>

            <div className="flex items-center justify-between p-3.5 rounded-xl bg-[#EAF5FF] border border-[#DCE7F5]">
              <div>
                <p className="text-sm font-medium text-[#101B36]">Atorvastatin 10mg</p>
                <p className="text-xs text-[#4B5B7C] font-mono tabular-nums">20:00</p>
              </div>
              <button
                type="button"
                onClick={() => setTaken((prev) => !prev)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors duration-150 cursor-pointer ${
                  taken
                    ? "bg-[#E7F5EF] text-[#0E6243]"
                    : "bg-[#2855FF] text-white hover:bg-[#1E44D9]"
                }`}
              >
                {taken ? "Taken" : "Mark taken"}
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="rounded-2xl bg-[#FFF0F0] border border-[#FFD1D1] p-6 lg:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        <div className="lg:col-span-7 space-y-4">
          <span className="inline-flex items-center gap-2 px-2.5 py-1 rounded-md bg-white border border-[#FFD1D1] text-xs font-medium text-[#B81D1D]">
            <ShieldAlert size={14} strokeWidth={1.6} />
            Emergency SOS and scanner
          </span>
          <h3 className="font-display text-2xl sm:text-3xl font-semibold text-[#101B36]">
            When every moment matters
          </h3>
          <p className="text-sm sm:text-base text-[#4B5B7C] leading-relaxed max-w-2xl">
            Trigger an immediate SOS alert to notify emergency contacts and surface critical medical ID details via the Emergency Scanner. MediAI supports coordination and does not replace local emergency services.
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={onOpenSos}
              className="h-10 px-5 rounded-lg bg-[#D92D20] hover:bg-[#B42318] text-white text-sm font-medium inline-flex items-center gap-2 transition-colors duration-150 cursor-pointer"
            >
              <ShieldAlert size={16} strokeWidth={1.6} />
              Test emergency SOS
            </button>
            <Link
              href="/emergency-scan"
              className="h-10 px-5 rounded-lg bg-white border border-[#DCE7F5] hover:border-[#2855FF] text-[#101B36] text-sm font-medium inline-flex items-center gap-2 transition-colors duration-150"
            >
              Open emergency scan
              <ArrowRight size={15} strokeWidth={1.6} />
            </Link>
          </div>
        </div>

        <div className="lg:col-span-5 rounded-xl bg-white border border-[#DCE7F5] p-5 space-y-3">
          <div className="flex items-center justify-between pb-2.5 border-b border-[#DCE7F5]">
            <span className="font-display text-base font-semibold text-[#101B36]">
              Emergency medical ID
            </span>
            <span className="px-2.5 py-0.5 rounded-md bg-[#FFF0F0] text-[#B81D1D] text-xs font-medium">
              Scanner ready
            </span>
          </div>
          <dl className="space-y-2 text-sm">
            <div className="flex justify-between gap-2">
              <dt className="text-[#4B5B7C]">Blood type</dt>
              <dd className="font-medium text-[#101B36]">O positive (O+)</dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-[#4B5B7C]">Allergies</dt>
              <dd className="font-medium text-[#B81D1D]">Penicillin</dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-[#4B5B7C]">Primary contact</dt>
              <dd className="font-medium text-[#101B36]">Daniel Lin (spouse)</dd>
            </div>
          </dl>
        </div>
      </div>
    </div>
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

  const statusClass =
    reportState === "approved"
      ? "bg-[#E7F5EF] text-[#0E6243]"
      : reportState === "reviewed"
      ? "bg-[#EAF5FF] text-[#262A72]"
      : "bg-[#F4F8FF] text-[#1A42DB] border border-[#DCE7F5]";

  return (
    <section id="workflow" className="py-16 sm:py-24 bg-white border-b border-[#DCE7F5]">
      <div className="max-w-7xl mx-auto px-4 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-5 space-y-5">
          <p className="text-xs font-medium text-[#2855FF] font-mono tabular-nums">
            02 Clinical workflow
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#101B36]">
            Conversations become meaningful records
          </h2>
          <p className="text-sm sm:text-base text-[#4B5B7C] leading-relaxed">
            MediAI structures consultation conversations into editable clinical drafts. Every report stays clearly marked as a draft until the attending doctor approves it.
          </p>
          <div className="rounded-xl overflow-hidden border border-[#DCE7F5] bg-[#F4F8FF]">
            <img
              src="/landing/ai-clinical-processor.jpg"
              alt="MediAI structured clinical documentation workflow"
              className="w-full h-52 object-cover"
            />
          </div>
        </div>

        <div className="lg:col-span-7 rounded-2xl bg-white border border-[#DCE7F5] p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#DCE7F5]">
            <div>
              <h3 className="font-display text-lg font-semibold text-[#101B36]">
                Consultation report for Elena Martinez
              </h3>
              <p className="text-xs text-[#4B5B7C] mt-0.5">
                AI-generated draft requiring physician review and approval
              </p>
            </div>
            <span className={`px-3 py-1 rounded-md text-xs font-medium ${statusClass}`}>
              {statusText}
            </span>
          </div>

          <div className="space-y-3">
            <div className="p-4 rounded-xl bg-[#F4F8FF] border border-[#DCE7F5]">
              <p className="text-xs font-medium text-[#2855FF]">Chief complaint</p>
              <p className="text-sm text-[#101B36] mt-1">
                Exertional palpitations lasting about 20 seconds when climbing stairs; no chest pressure or dizziness reported.
              </p>
            </div>
            <div className="p-4 rounded-xl bg-[#F4F8FF] border border-[#DCE7F5]">
              <p className="text-xs font-medium text-[#2855FF]">Clinical observations</p>
              <p className="text-sm text-[#101B36] mt-1">
                Lipid panel within target (LDL 98 mg/dL); prior baseline ECG shows normal sinus rhythm.
              </p>
            </div>
            <div className="p-4 rounded-xl bg-[#F4F8FF] border border-[#DCE7F5]">
              <p className="text-xs font-medium text-[#2855FF]">Follow-up plan</p>
              <p className="text-sm text-[#101B36] mt-1">
                48-hour ambulatory Holter monitor; continue Metoprolol 25mg daily; follow-up in 2 weeks.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#DCE7F5]">
            <span className="text-xs text-[#4B5B7C]">Human-in-the-loop clinical sign-off</span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setReportState("reviewed")}
                className="px-4 py-2 rounded-lg bg-[#EAF5FF] text-[#1A42DB] hover:bg-[#DCEBFF] text-xs font-medium transition-colors duration-150 cursor-pointer"
              >
                Mark reviewed
              </button>
              <button
                type="button"
                onClick={() => setReportState("approved")}
                className="px-4 py-2 rounded-lg bg-[#2855FF] text-white hover:bg-[#1E44D9] text-xs font-medium transition-colors duration-150 cursor-pointer"
              >
                Approve and share
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function VerifiedDoctorsSection() {
  const [selectedSpecialty, setSelectedSpecialty] = useState<"all" | SpecialistCard["specialty"]>("all");

  const visibleDoctors =
    selectedSpecialty === "all"
      ? VERIFIED_SPECIALISTS
      : VERIFIED_SPECIALISTS.filter((doc) => doc.specialty === selectedSpecialty);

  const filters: Array<"all" | SpecialistCard["specialty"]> = [
    "all",
    "Cardiology",
    "Internal Medicine",
    "Pediatrics",
  ];

  return (
    <section id="verified-doctors" className="py-16 sm:py-24 bg-[#F4F8FF] border-b border-[#DCE7F5] medical-grid">
      <div className="max-w-7xl mx-auto px-4 sm:px-8 space-y-10">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl space-y-3">
            <p className="text-xs font-medium text-[#2855FF] font-mono tabular-nums">
              03 Verified doctors
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#101B36]">
              The right care starts with the right connection
            </h2>
            <p className="text-sm sm:text-base text-[#4B5B7C]">
              Describe what you are experiencing and connect with verified specialists without automated diagnosis.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter doctors by specialty">
            {filters.map((spec) => (
              <button
                key={spec}
                type="button"
                onClick={() => setSelectedSpecialty(spec)}
                className={`px-3.5 py-2 rounded-lg text-xs font-medium transition-colors duration-150 cursor-pointer ${
                  selectedSpecialty === spec
                    ? "bg-[#2855FF] text-white"
                    : "bg-white border border-[#DCE7F5] text-[#101B36] hover:border-[#2855FF]"
                }`}
              >
                {spec === "all" ? "All specialties" : spec}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {visibleDoctors.map((doc) => (
            <article
              key={doc.id}
              className="rounded-2xl bg-white border border-[#DCE7F5] p-5 space-y-4"
            >
              <img
                src={doc.image}
                alt={doc.name}
                className="w-full h-64 object-cover rounded-xl border border-[#DCE7F5]"
              />
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="px-2.5 py-0.5 rounded-md bg-[#EAF5FF] text-[#1A42DB] font-medium">
                    {doc.specialty}
                  </span>
                  <span className="text-[#0E6243] font-medium">{doc.availability}</span>
                </div>
                <h3 className="font-display text-lg font-semibold text-[#101B36]">
                  {doc.name}
                </h3>
                <p className="text-sm text-[#4B5B7C] leading-relaxed">{doc.summary}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function BenchmarkIcon({ icon }: { icon: BenchmarkItem["icon"] }) {
  if (icon === "verified") return <ShieldCheck size={18} strokeWidth={1.6} />;
  if (icon === "route") return <Route size={18} strokeWidth={1.6} />;
  if (icon === "scanner") return <ScanText size={18} strokeWidth={1.6} />;
  return <ShieldAlert size={18} strokeWidth={1.6} />;
}

export function BenchmarksSection() {
  return (
    <section id="clinical-benchmarks" className="py-16 sm:py-24 bg-white border-b border-[#DCE7F5]">
      <div className="max-w-7xl mx-auto px-4 sm:px-8 space-y-10">
        <div className="max-w-2xl space-y-3">
          <p className="text-xs font-medium text-[#2855FF] font-mono tabular-nums">
            04 Clinical benchmarks
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#101B36]">
            Built around clinical accountability
          </h2>
          <p className="text-sm sm:text-base text-[#4B5B7C]">
            Every capability keeps licensed physicians in control of clinical decisions while reducing friction between visits.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {CLINICAL_BENCHMARKS.map((item) => (
            <div
              key={item.id}
              className="rounded-2xl bg-[#F4F8FF] border border-[#DCE7F5] p-6 space-y-3"
            >
              <span
                className={`inline-flex h-10 w-10 items-center justify-center rounded-lg bg-white border border-[#DCE7F5] ${
                  item.icon === "emergency" ? "text-[#B81D1D]" : "text-[#2855FF]"
                }`}
              >
                <BenchmarkIcon icon={item.icon} />
              </span>
              <h3 className="font-display text-base font-semibold text-[#101B36]">
                {item.title}
              </h3>
              <p className="text-sm text-[#4B5B7C] leading-relaxed">{item.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function FaqSection() {
  return (
    <section id="faq" className="py-16 sm:py-24 bg-[#F4F8FF]">
      <div className="max-w-3xl mx-auto px-4 sm:px-8 space-y-10">
        <div className="text-center space-y-3">
          <p className="text-xs font-medium text-[#2855FF] font-mono tabular-nums">
            05 FAQ
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#101B36]">
            Clear answers on how MediAI works
          </h2>
        </div>

        <div className="space-y-3">
          {LANDING_FAQ_ITEMS.map((item, idx) => (
            <details
              key={item.question}
              open={idx === 0}
              className="group rounded-xl bg-white border border-[#DCE7F5] p-5"
            >
              <summary className="font-display text-base font-medium text-[#101B36] cursor-pointer list-none flex items-center justify-between gap-4">
                <span>{item.question}</span>
                <ChevronDown
                  size={18}
                  strokeWidth={1.6}
                  className="text-[#4B5B7C] shrink-0 transition-transform duration-150 group-open:rotate-180"
                />
              </summary>
              <p className="text-sm text-[#4B5B7C] leading-relaxed mt-3">{item.answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
