"use client";

import type { RefObject } from "react";
import Link from "next/link";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Divider from "@mui/material/Divider";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { ArrowRight, ShieldAlert } from "lucide-react";

const PILLAR_ROWS = [
  {
    index: "01",
    title: "Patients & clinicians",
    lead: "Triage faster. Document less. Stop chasing records.",
    body: "Scheduling, OCR vaults, video consults, and physician-approved drafts run inside one connected workspace.",
  },
  {
    index: "02",
    title: "Live consultations",
    lead: "Context stays beside the call.",
    body: "Switch between HD video, voice, and chat while vitals, medications, and prior lab reports stay in view.",
  },
  {
    index: "03",
    title: "Emergency readiness",
    lead: "Critical details when seconds matter.",
    body: "One-tap SOS alerts notify contacts and responders alongside opt-in face-scan medical ID lookup.",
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
  return (
    <Box
      component="section"
      ref={splitRef}
      id="split"
      sx={{
        position: "relative",
        zIndex: 20,
        bgcolor: "#0e1f3d",
        color: "#ffffff",
        minHeight: "100vh",
        display: "grid",
        gridTemplateColumns: { xs: "1fr", md: "58.3% 41.7%" },
        gridTemplateRows: { xs: "auto 62vh", md: "none" },
      }}
    >
      {/* Left column: MUI structured editorial rhythm */}
      <Box
        sx={{
          position: "relative",
          pl: "var(--hal-gut)",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          borderLeft: "none",
          "&::before": {
            content: '""',
            position: "absolute",
            left: "var(--hal-gut)",
            top: 0,
            bottom: 0,
            width: "1px",
            bgcolor: "rgba(255, 255, 255, 0.12)",
          },
        }}
      >
        <Box
          sx={{
            pt: { xs: "12vh", md: "15vh" },
            pb: { xs: 5, md: 6 },
            pl: { xs: "6vw", md: "5vw" },
            pr: { xs: "6vw", md: "5.5vw" },
          }}
        >
          <Typography
            component="p"
            sx={{
              fontFamily: "var(--font-mono), monospace",
              fontSize: 12,
              fontWeight: 500,
              color: "#8fe6f4",
              mb: 2.5,
              letterSpacing: "0.02em",
            }}
          >
            Clinical workflow
          </Typography>

          <Typography
            component="h2"
            ref={h2Ref}
            sx={{
              fontFamily: "var(--font-inter-tight), sans-serif",
              fontWeight: 400,
              fontSize: "clamp(32px, 3.2vw, 48px)",
              lineHeight: 1.08,
              letterSpacing: "-0.03em",
              maxWidth: "15ch",
            }}
          >
            Connected care that works
            <br />
            like clinicians do
          </Typography>
        </Box>

        <Box
          className={`hal-row ${rowOn ? "on" : ""}`}
          sx={{
            borderTop: "1px solid rgba(255, 255, 255, 0.12)",
            pl: { xs: "6vw", md: "5vw" },
            pr: { xs: "6vw", md: "5.5vw" },
          }}
        >
          {PILLAR_ROWS.map((row, idx) => (
            <Box key={row.index}>
              <Box
                sx={{
                  py: { xs: 3, md: 3.5 },
                  display: "grid",
                  gridTemplateColumns: { xs: "1fr", sm: "180px 1fr" },
                  gap: { xs: 1.5, sm: 3 },
                  alignItems: "baseline",
                }}
              >
                <Stack direction="row" spacing={1.5} sx={{ alignItems: "baseline" }}>
                  <Typography
                    component="span"
                    sx={{
                      fontFamily: "var(--font-mono), monospace",
                      fontSize: 12,
                      color: "rgba(255, 255, 255, 0.45)",
                      fontVariantNumeric: "tabular-nums",
                    }}
                  >
                    {row.index}
                  </Typography>
                  <Typography
                    component="h3"
                    sx={{
                      fontFamily: "var(--font-inter-tight), sans-serif",
                      fontWeight: 500,
                      fontSize: "clamp(16px, 1.25vw, 19px)",
                      letterSpacing: "-0.015em",
                      color: "#ffffff",
                    }}
                  >
                    {row.title}
                  </Typography>
                </Stack>

                <Typography
                  sx={{
                    fontFamily: "var(--font-inter-tight), sans-serif",
                    fontSize: "clamp(14px, 1.02vw, 15.5px)",
                    lineHeight: 1.5,
                    color: "rgba(255, 255, 255, 0.62)",
                    maxWidth: "42ch",
                  }}
                >
                  <Box component="span" sx={{ color: "#ffffff", fontWeight: 500 }}>
                    {row.lead}
                  </Box>{" "}
                  {row.body}
                </Typography>
              </Box>
              {idx < PILLAR_ROWS.length - 1 && (
                <Divider sx={{ borderColor: "rgba(255, 255, 255, 0.1)" }} />
              )}
            </Box>
          ))}
        </Box>

        <Stack
          direction={{ xs: "column", sm: "row" }}
          spacing={1.5}
          sx={{
            alignItems: { xs: "stretch", sm: "center" },
            mt: { xs: 1, md: 2 },
            pt: 3,
            pb: { xs: 6, md: 7 },
            pl: { xs: "6vw", md: "5vw" },
            pr: { xs: "6vw", md: "5.5vw" },
            borderTop: "1px solid rgba(255, 255, 255, 0.12)",
          }}
        >
          <Button
            component={Link}
            href="/register"
            variant="contained"
            endIcon={<ArrowRight size={16} strokeWidth={1.6} />}
            disableElevation
            sx={{
              bgcolor: "#ffffff",
              color: "#0b1d3a",
              borderRadius: "10px",
              px: 2.75,
              py: 1.25,
              fontFamily: "var(--font-inter-tight), sans-serif",
              fontSize: 14,
              fontWeight: 500,
              textTransform: "none",
              "&:hover": {
                bgcolor: "#eaf5ff",
              },
            }}
          >
            Open patient portal
          </Button>

          <Button
            component={Link}
            href="/emergency-scan"
            variant="outlined"
            startIcon={<ShieldAlert size={16} strokeWidth={1.6} />}
            sx={{
              color: "#ffffff",
              borderColor: "rgba(255, 255, 255, 0.22)",
              borderRadius: "10px",
              px: 2.5,
              py: 1.25,
              fontFamily: "var(--font-inter-tight), sans-serif",
              fontSize: 14,
              fontWeight: 500,
              textTransform: "none",
              "&:hover": {
                borderColor: "rgba(255, 255, 255, 0.5)",
                bgcolor: "rgba(255, 255, 255, 0.06)",
              },
            }}
          >
            Emergency scan
          </Button>
        </Stack>
      </Box>

      {/* Right column: Full-height ecosystem visual with subtle bottom caption */}
      <Box
        sx={{
          position: "relative",
          overflow: "hidden",
          bgcolor: "#091426",
        }}
      >
        <Box
          component="img"
          ref={mediaRef}
          src="/landing/hero-ecosystem.jpg"
          alt="Connected hospital clinical wing, physician telemedicine suite, and patient care space"
          sx={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            objectFit: "cover",
            transformOrigin: "50% 60%",
            transform: "scale(1.08)",
            willChange: "transform",
          }}
        />
        <Box
          sx={{
            position: "absolute",
            inset: "auto 0 0 0",
            p: 3,
            background: "linear-gradient(to top, rgba(9, 20, 38, 0.78), rgba(9, 20, 38, 0))",
          }}
        >
          <Typography
            sx={{
              fontFamily: "var(--font-mono), monospace",
              fontSize: 11.5,
              color: "rgba(255, 255, 255, 0.85)",
              letterSpacing: "0.02em",
            }}
          >
            Hospital wing · Telemedicine suite · Patient care
          </Typography>
        </Box>
      </Box>
    </Box>
  );
}
