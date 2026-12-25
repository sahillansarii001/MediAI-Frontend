"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import Link from "next/link";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Divider from "@mui/material/Divider";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { ArrowRight, ShieldAlert, Stethoscope, Video } from "lucide-react";
import { ScrollReveal } from "@/components/landing/ScrollReveal";

const WORKFLOW_ROWS = [
  {
    id: "patients",
    index: "01",
    title: "Patients & clinicians",
    lead: "Triage faster. Document less. Stop chasing records.",
    body: "Scheduling, OCR vaults, video consultations and physician-approved drafts in one connected workspace.",
    icon: Stethoscope,
    accent: "#2855FF",
    hoverBg: "#F4F8FF",
  },
  {
    id: "consults",
    index: "02",
    title: "Live consultations",
    lead: "Context stays beside the call.",
    body: "Switch between HD video, voice and chat while relevant patient information stays accessible.",
    icon: Video,
    accent: "#2855FF",
    hoverBg: "#F4F8FF",
  },
  {
    id: "emergency",
    index: "03",
    title: "Emergency readiness",
    lead: "Critical details when seconds matter.",
    body: "Emergency SOS alerts, emergency contacts and opt-in medical ID access.",
    icon: ShieldAlert,
    accent: "#2855FF",
    hoverBg: "#F4F8FF",
  },
] as const;

export interface DarkSplitSectionProps {
  splitRef: RefObject<HTMLElement | null>;
  h2Ref: RefObject<HTMLHeadingElement | null>;
  mediaRef: RefObject<HTMLImageElement | null>;
  rowOn: boolean;
}

export function DarkSplitSection({
  splitRef,
  h2Ref,
  mediaRef,
  rowOn,
}: DarkSplitSectionProps) {
  const [hoveredRow, setHoveredRow] = useState<string | null>(null);
  const [scrollActiveRow, setScrollActiveRow] = useState<string>("patients");
  const rowRefs = useRef<Record<string, HTMLDivElement | null>>({});

  useEffect(() => {
    const updateActiveOnScroll = () => {
      const targetY = window.innerHeight * 0.52;
      let closestId: string = WORKFLOW_ROWS[0].id;
      let closestDist = Infinity;

      for (const row of WORKFLOW_ROWS) {
        const el = rowRefs.current[row.id];
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        const center = rect.top + rect.height / 2;
        const dist = Math.abs(center - targetY);
        if (dist < closestDist) {
          closestDist = dist;
          closestId = row.id;
        }
      }
      setScrollActiveRow(closestId);
    };

    updateActiveOnScroll();
    window.addEventListener("scroll", updateActiveOnScroll, { passive: true });
    window.addEventListener("resize", updateActiveOnScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", updateActiveOnScroll);
      window.removeEventListener("resize", updateActiveOnScroll);
    };
  }, []);

  const activeRowId = hoveredRow ?? scrollActiveRow;

  return (
    <Box
      component="section"
      ref={splitRef}
      id="split"
      sx={{
        position: "relative",
        zIndex: 20,
        bgcolor: "#ffffff",
        color: "#0b1d3a",
        borderTop: "1px solid #DCE7F5",
        borderBottom: "1px solid #DCE7F5",
        py: { xs: 7, md: 9 },
        px: "var(--hal-gut)",
      }}
    >
      <Box
        sx={{
          maxWidth: 1280,
          mx: "auto",
          display: "grid",
          gridTemplateColumns: { xs: "1fr", lg: "46% 54%" },
          gap: { xs: 5, lg: 7 },
          alignItems: "center",
        }}
      >
        {/* Left side — 46%: fixed headline, interactive ruled rows, polished portal CTAs */}
        <ScrollReveal direction="left">
        <Box sx={{ display: "flex", flexDirection: "column" }}>
          <Typography
            component="p"
            sx={{
              fontFamily: "var(--font-mono), monospace",
              fontSize: 11.5,
              fontWeight: 500,
              color: "#2855FF",
              letterSpacing: "0.06em",
              mb: 1.5,
            }}
          >
            Clinical workflow
          </Typography>

          <Typography
            component="h2"
            ref={h2Ref}
            sx={{
              fontFamily: "var(--font-inter-tight), sans-serif",
              fontWeight: 500,
              fontSize: "clamp(26px, 2.5vw, 38px)",
              lineHeight: 1.12,
              letterSpacing: "-0.025em",
              color: "#0b1d3a",
              mb: 3.5,
              whiteSpace: { sm: "normal" },
              textWrap: "balance",
            }}
          >
            Connected care that works
            <br />
            like clinicians do.
          </Typography>

          <Box className={`hal-row ${rowOn ? "on" : ""}`}>
            <Divider sx={{ borderColor: "#DCE7F5" }} />
            {WORKFLOW_ROWS.map((row) => {
              const Icon = row.icon;
              const isActive = activeRowId === row.id;
              return (
                <Box key={row.id}>
                  <Box
                    ref={(el: HTMLDivElement | null) => {
                      rowRefs.current[row.id] = el;
                    }}
                    onMouseEnter={() => setHoveredRow(row.id)}
                    onMouseLeave={() => setHoveredRow(null)}
                    sx={{
                      position: "relative",
                      py: 2.25,
                      px: 1.5,
                      mx: -1.5,
                      borderRadius: "10px",
                      display: "grid",
                      gridTemplateColumns: "28px 1fr",
                      gap: 1.75,
                      alignItems: "start",
                      bgcolor: isActive ? row.hoverBg : "transparent",
                      transition: "background-color 180ms ease, transform 180ms ease",
                      "&::before": {
                        content: '""',
                        position: "absolute",
                        left: 0,
                        top: 14,
                        bottom: 14,
                        width: 2,
                        borderRadius: "2px",
                        bgcolor: row.accent,
                        opacity: isActive ? 1 : 0,
                        transition: "opacity 180ms ease",
                      },
                    }}
                  >
                    <Box
                      sx={{
                        mt: 0.25,
                        display: "inline-flex",
                        alignItems: "center",
                        justifyContent: "center",
                        width: 28,
                        height: 28,
                        borderRadius: "8px",
                        bgcolor: isActive ? "#ffffff" : "#F4F8FF",
                        border: "1px solid",
                        borderColor: isActive ? `${row.accent}33` : "#DCE7F5",
                        color: isActive ? row.accent : "#4B5B7C",
                        transition: "background-color 180ms ease, border-color 180ms ease, color 180ms ease",
                      }}
                    >
                      <Icon size={15} strokeWidth={1.5} />
                    </Box>

                    <Box>
                      <Stack direction="row" spacing={1} sx={{ alignItems: "baseline", mb: 0.5 }}>
                        <Typography
                          component="span"
                          sx={{
                            fontFamily: "var(--font-mono), monospace",
                            fontSize: 11,
                            color: isActive ? row.accent : "#4B5B7C",
                            fontVariantNumeric: "tabular-nums",
                            transition: "color 180ms ease",
                          }}
                        >
                          {row.index}
                        </Typography>
                        <Typography
                          component="h3"
                          sx={{
                            fontFamily: "var(--font-inter-tight), sans-serif",
                            fontWeight: 500,
                            fontSize: 15.5,
                            letterSpacing: "-0.01em",
                            color: "#0b1d3a",
                          }}
                        >
                          {row.title}
                        </Typography>
                      </Stack>
                      <Typography
                        sx={{
                          fontFamily: "var(--font-inter-tight), sans-serif",
                          fontSize: 13.5,
                          lineHeight: 1.5,
                          color: "#4B5B7C",
                        }}
                      >
                        <Box component="span" sx={{ color: "#0b1d3a", fontWeight: 500 }}>
                          {row.lead}
                        </Box>{" "}
                        {row.body}
                      </Typography>
                    </Box>
                  </Box>
                  <Divider sx={{ borderColor: "#DCE7F5" }} />
                </Box>
              );
            })}
          </Box>

          {/* Portal-matched pill CTAs with crisp hover animations */}
          <Stack
            direction={{ xs: "column", sm: "row" }}
            spacing={1.5}
            sx={{ mt: 3.5, alignItems: { xs: "stretch", sm: "center" } }}
          >
            <Button
              component={Link}
              href="/register"
              variant="contained"
              disableElevation
              sx={{
                position: "relative",
                bgcolor: "#0b1d3a",
                color: "#ffffff",
                borderRadius: "999px",
                height: 44,
                px: 2.75,
                pr: 2.25,
                fontFamily: "var(--font-inter-tight), sans-serif",
                fontSize: 14,
                fontWeight: 500,
                textTransform: "none",
                letterSpacing: "-0.01em",
                display: "inline-flex",
                alignItems: "center",
                gap: 1.25,
                transition: "background-color 200ms ease, transform 180ms ease",
                "& .portal-arrow": {
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  width: 24,
                  height: 24,
                  borderRadius: "999px",
                  bgcolor: "#2fe0d0",
                  color: "#0b1d3a",
                  transition: "transform 220ms cubic-bezier(0.22, 0.7, 0.2, 1), background-color 200ms ease",
                },
                "&:hover": {
                  bgcolor: "#142d56",
                  transform: "translateY(-1px)",
                  "& .portal-arrow": {
                    transform: "translateX(2px) scale(1.06)",
                  },
                },
              }}
            >
              <span>Open patient portal</span>
              <span className="portal-arrow" aria-hidden="true">
                <ArrowRight size={13} strokeWidth={2} />
              </span>
            </Button>

            <Button
              component={Link}
              href="/emergency-scan"
              variant="outlined"
              sx={{
                color: "#0b1d3a",
                borderColor: "#DCE7F5",
                bgcolor: "#ffffff",
                borderRadius: "999px",
                height: 44,
                px: 2.5,
                fontFamily: "var(--font-inter-tight), sans-serif",
                fontSize: 14,
                fontWeight: 500,
                textTransform: "none",
                letterSpacing: "-0.01em",
                display: "inline-flex",
                alignItems: "center",
                gap: 1,
                transition: "border-color 200ms ease, background-color 200ms ease, color 200ms ease, transform 180ms ease",
                "& .scan-icon": {
                  color: "#4B5B7C",
                  display: "inline-flex",
                  transition: "color 200ms ease",
                },
                "&:hover": {
                  borderColor: "#F3B7B7",
                  bgcolor: "#FFF5F5",
                  color: "#B81D1D",
                  transform: "translateY(-1px)",
                  "& .scan-icon": {
                    color: "#B81D1D",
                  },
                },
              }}
            >
              <span className="scan-icon" aria-hidden="true">
                <ShieldAlert size={15} strokeWidth={1.6} />
              </span>
              <span>Emergency scan</span>
            </Button>
          </Stack>
        </Box>
        </ScrollReveal>

        {/* Right side — 54%: realistic telemedicine consultation photograph */}
        <ScrollReveal direction="right" delay={0.08}>
        <Box
          sx={{
            position: "relative",
            borderRadius: "20px",
            overflow: "hidden",
            border: "1px solid #DCE7F5",
            bgcolor: "#EAF5FF",
            aspectRatio: { xs: "16 / 10", lg: "5 / 4" },
            maxHeight: 520,
            width: "100%",
          }}
        >
          <Box
            component="img"
            ref={mediaRef}
            src="/landing/patient-consultation.jpg"
            alt="Natural-light photograph of a patient in a live telemedicine video consultation"
            sx={{
              position: "absolute",
              inset: 0,
              width: "100%",
              height: "100%",
              objectFit: "cover",
              objectPosition: "center",
              transformOrigin: "center",
              transform: "scale(1.04)",
              willChange: "transform",
            }}
          />
          <Box
            sx={{
              position: "absolute",
              inset: "auto 0 0 0",
              px: 2.5,
              py: 2,
              background:
                "linear-gradient(to top, rgba(11, 29, 58, 0.68), rgba(11, 29, 58, 0))",
            }}
          >
            <Typography
              sx={{
                fontFamily: "var(--font-inter-tight), sans-serif",
                fontSize: 12.5,
                fontWeight: 500,
                color: "#ffffff",
              }}
            >
              Modern telemedicine consultation · Live video with patient records alongside
            </Typography>
          </Box>
        </Box>
        </ScrollReveal>
      </Box>
    </Box>
  );
}
