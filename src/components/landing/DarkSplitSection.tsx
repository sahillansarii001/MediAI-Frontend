"use client";

import type { RefObject } from "react";
import Link from "next/link";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Divider from "@mui/material/Divider";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { ArrowRight, ShieldAlert } from "lucide-react";

const WORKFLOW_ROWS = [
  {
    index: "01",
    title: "Patients & clinicians",
    lead: "Triage faster. Document less. Stop chasing records.",
    body: "Scheduling, OCR vaults, video consultations and physician-approved drafts in one connected workspace.",
  },
  {
    index: "02",
    title: "Live consultations",
    lead: "Context stays beside the call.",
    body: "Switch between HD video, voice and chat while relevant patient information stays accessible.",
  },
  {
    index: "03",
    title: "Emergency readiness",
    lead: "Critical details when seconds matter.",
    body: "Emergency SOS alerts, emergency contacts and opt-in medical ID access.",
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
          gridTemplateColumns: { xs: "1fr", lg: "45% 55%" },
          gap: { xs: 5, lg: 7 },
          alignItems: "center",
        }}
      >
        {/* Left side — 45%: heading, 3 compact rows, 2 actions */}
        <Box sx={{ display: "flex", flexDirection: "column" }}>
          <Typography
            component="p"
            sx={{
              fontFamily: "var(--font-mono), monospace",
              fontSize: 11.5,
              fontWeight: 500,
              color: "#2855FF",
              letterSpacing: "0.08em",
              textTransform: "uppercase",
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
              fontSize: "clamp(26px, 2.6vw, 38px)",
              lineHeight: 1.12,
              letterSpacing: "-0.025em",
              color: "#0b1d3a",
              maxWidth: "18ch",
              mb: 3.5,
            }}
          >
            Connected care that works
            <br />
            like clinicians do.
          </Typography>

          <Box className={`hal-row ${rowOn ? "on" : ""}`}>
            <Divider sx={{ borderColor: "#DCE7F5" }} />
            {WORKFLOW_ROWS.map((row) => (
              <Box key={row.index}>
                <Box
                  sx={{
                    py: 2.25,
                    display: "grid",
                    gridTemplateColumns: { xs: "1fr", sm: "30px 1fr" },
                    gap: { xs: 0.75, sm: 1.75 },
                    alignItems: "baseline",
                  }}
                >
                  <Typography
                    component="span"
                    sx={{
                      fontFamily: "var(--font-mono), monospace",
                      fontSize: 11.5,
                      color: "#2855FF",
                      fontVariantNumeric: "tabular-nums",
                    }}
                  >
                    {row.index}
                  </Typography>
                  <Box>
                    <Typography
                      component="h3"
                      sx={{
                        fontFamily: "var(--font-inter-tight), sans-serif",
                        fontWeight: 500,
                        fontSize: 16,
                        letterSpacing: "-0.01em",
                        color: "#0b1d3a",
                        mb: 0.5,
                      }}
                    >
                      {row.title}
                    </Typography>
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
            ))}
          </Box>

          <Stack
            direction={{ xs: "column", sm: "row" }}
            spacing={1.5}
            sx={{ mt: 3.5, alignItems: { xs: "stretch", sm: "center" } }}
          >
            <Button
              component={Link}
              href="/register"
              variant="contained"
              endIcon={<ArrowRight size={15} strokeWidth={1.7} />}
              disableElevation
              sx={{
                bgcolor: "#2855FF",
                color: "#ffffff",
                borderRadius: "10px",
                px: 2.5,
                py: 1.1,
                fontFamily: "var(--font-inter-tight), sans-serif",
                fontSize: 14,
                fontWeight: 500,
                textTransform: "none",
                "&:hover": {
                  bgcolor: "#1E44D9",
                },
              }}
            >
              Open patient portal
            </Button>

            <Button
              component={Link}
              href="/emergency-scan"
              variant="outlined"
              startIcon={<ShieldAlert size={15} strokeWidth={1.7} />}
              sx={{
                color: "#0b1d3a",
                borderColor: "#DCE7F5",
                borderRadius: "10px",
                px: 2.25,
                py: 1.1,
                fontFamily: "var(--font-inter-tight), sans-serif",
                fontSize: 14,
                fontWeight: 500,
                textTransform: "none",
                "&:hover": {
                  borderColor: "#2855FF",
                  bgcolor: "#F4F8FF",
                },
              }}
            >
              Emergency scan
            </Button>
          </Stack>
        </Box>

        {/* Right side — 55%: realistic telemedicine consultation photograph */}
        <Box
          sx={{
            position: "relative",
            borderRadius: "20px",
            overflow: "hidden",
            border: "1px solid #DCE7F5",
            bgcolor: "#EAF5FF",
            aspectRatio: { xs: "16 / 10", lg: "5 / 4" },
            maxHeight: 540,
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
      </Box>
    </Box>
  );
}
