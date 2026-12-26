"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, ArrowRight } from "lucide-react";
import Box from "@mui/material/Box";
import Button, { type ButtonProps } from "@mui/material/Button";
import IconButton from "@mui/material/IconButton";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";

export interface AuthPitchSlide {
  line1: string;
  line2: string;
  subline: string;
}

export const DEFAULT_AUTH_SLIDES: readonly AuthPitchSlide[] = [
  {
    line1: "Care Smarter. Triage Faster.",
    line2: "Connect Anywhere.",
    subline:
      "From instant symptom routing to live HD consultations, our unified platform connects patients, doctors, and hospitals.",
  },
  {
    line1: "Scan Records. Sync Reminders.",
    line2: "Stay Informed.",
    subline:
      "Turn prescriptions and lab panels into structured health records with physician-approved clinical summaries.",
  },
  {
    line1: "Instant SOS. Verified Care.",
    line2: "Every Moment.",
    subline:
      "Notify emergency contacts and surface opt-in medical ID details when seconds matter most.",
  },
];

export const authInputSx = {
  width: "100%",
  height: 50,
  borderRadius: "10px",
  border: "1px solid #E2E4E7",
  px: 2,
  fontSize: 15,
  color: "#0b1d3a",
  bgcolor: "#FFFFFF",
  outline: "none",
  transition: "border-color 180ms ease, box-shadow 180ms ease",
  "&::placeholder": { color: "#95999F" },
  "&:focus": {
    borderColor: "#2855FF",
    boxShadow: "0 0 0 3px rgba(40, 85, 255, 0.12)",
  },
} as const;

export const authLabelSx = {
  display: "block",
  fontSize: 14,
  fontWeight: 500,
  color: "#0b1d3a",
  mb: 0.85,
} as const;

interface AuthPrimaryButtonProps extends Omit<ButtonProps, "children"> {
  children: ReactNode;
  showArrow?: boolean;
}

export function AuthPrimaryButton({
  children,
  showArrow = true,
  sx,
  ...props
}: AuthPrimaryButtonProps) {
  return (
    <Button
      variant="contained"
      disableElevation
      {...props}
      sx={{
        position: "relative",
        height: 54,
        borderRadius: "999px",
        bgcolor: "#2855FF",
        color: "#FFFFFF",
        fontFamily: "var(--font-inter-tight), sans-serif",
        fontSize: 15.5,
        fontWeight: 500,
        letterSpacing: "-0.01em",
        textTransform: "none",
        boxShadow: "0 12px 26px -12px rgba(40, 85, 255, 0.5)",
        transition:
          "background-color 220ms ease, box-shadow 240ms ease, transform 320ms cubic-bezier(0.34, 1.56, 0.64, 1)",
        "&:hover": {
          bgcolor: "#1E44D9",
          boxShadow: "0 16px 32px -12px rgba(40, 85, 255, 0.65)",
          transform: "translateY(-1.5px)",
          "& .auth-btn-badge": {
            transform: "scale(1.1)",
            boxShadow: "0 0 14px rgba(255, 255, 255, 0.55)",
          },
          "& .auth-btn-arrow": {
            transform: "translateX(2.5px)",
          },
        },
        "&:active": {
          transform: "scale(0.965) translateY(0.5px)",
          transitionDuration: "90ms",
          "& .auth-btn-arrow": {
            transform: "translateX(-2px)",
          },
        },
        "&.Mui-disabled": {
          bgcolor: "#8A96AA",
          color: "#FFFFFF",
        },
        ...sx,
      }}
    >
      <Stack direction="row" spacing={1.25} sx={{ alignItems: "center" }}>
        <span>{children}</span>
        {showArrow && (
          <Box
            className="auth-btn-badge"
            sx={{
              width: 24,
              height: 24,
              borderRadius: "9999px",
              bgcolor: "#FFFFFF",
              color: "#2855FF",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              transition: "transform 220ms ease, box-shadow 220ms ease",
            }}
          >
            <ArrowRight
              className="auth-btn-arrow"
              size={13}
              strokeWidth={2.2}
              style={{ transition: "transform 220ms ease" }}
            />
          </Box>
        )}
      </Stack>
    </Button>
  );
}

interface AuthSplitShellProps {
  children: ReactNode;
  slides?: readonly AuthPitchSlide[];
  cardMaxWidth?: number;
  desktopCardWidth?: string;
}

export default function AuthSplitShell({
  children,
  slides = DEFAULT_AUTH_SLIDES,
  cardMaxWidth = 440,
  desktopCardWidth = "min(45vw, 620px)",
}: AuthSplitShellProps) {
  const [slideIdx, setSlideIdx] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const prefersReducedMotion = useReducedMotion();
  const slide = slides[slideIdx] ?? slides[0];

  useEffect(() => {
    if (slides.length <= 1 || isPaused || prefersReducedMotion) return;
    const timer = setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % slides.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [slides.length, isPaused, prefersReducedMotion, slideIdx]);

  const ease = [0.22, 0.7, 0.2, 1] as const;

  return (
    <Box
      sx={{
        position: "relative",
        minHeight: "100dvh",
        width: "100%",
        display: "flex",
        flexDirection: { xs: "column", lg: "row" },
        overflow: { xs: "auto", lg: "hidden" },
        bgcolor: "#0b1d3a",
      }}
    >
      {/* Full-bleed clinical workstation photograph */}
      <Box
        sx={{
          position: { xs: "relative", lg: "fixed" },
          inset: { lg: 0 },
          zIndex: 0,
          height: { xs: 320, sm: 380, lg: "100%" },
          width: "100%",
          flexShrink: 0,
        }}
      >
        <Box
          component="img"
          src="/landing/login-clinical-backdrop.jpg"
          alt="Physician reviewing medical imaging and vitals at a clinical workstation"
          sx={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            objectFit: "cover",
            objectPosition: "center",
            transform: "scale(1.18)",
            transformOrigin: "100% 50%",
          }}
        />
        {/* Clinical cobalt-tinted readability overlay */}
        <Box
          sx={{
            position: "absolute",
            inset: 0,
            background:
              "linear-gradient(90deg, rgba(11,29,58,0.68) 0%, rgba(11,29,58,0.44) 48%, rgba(20,45,92,0.28) 100%)",
          }}
        />
        <Box
          sx={{
            position: "absolute",
            inset: 0,
            background:
              "linear-gradient(180deg, rgba(11,29,58,0.52) 0%, rgba(11,29,58,0.18) 38%, rgba(11,29,58,0.88) 100%)",
          }}
        />

        {/* Mobile/tablet overlay hero copy */}
        <Box
          sx={{
            display: { xs: "flex", lg: "none" },
            position: "relative",
            zIndex: 2,
            height: "100%",
            flexDirection: "column",
            justifyContent: "space-between",
            p: 3,
            color: "#FFFFFF",
          }}
        >
          <Stack direction="row" sx={{ alignItems: "center", justifyContent: "space-between" }}>
            <Stack direction="row" spacing={1.25} sx={{ alignItems: "center" }}>
              <IconButton
                component={Link}
                href="/"
                size="small"
                aria-label="Back to website"
                sx={{
                  width: 34,
                  height: 34,
                  bgcolor: "#2855FF",
                  color: "#FFFFFF",
                  border: "1px solid rgba(255,255,255,0.25)",
                  "&:hover": { bgcolor: "#1E44D9" },
                }}
              >
                <ArrowLeft size={16} strokeWidth={1.7} />
              </IconButton>
              <Stack
                component={Link}
                href="/"
                direction="row"
                spacing={1}
                sx={{ alignItems: "center", textDecoration: "none", color: "#FFFFFF" }}
              >
                <Box
                  sx={{
                    width: 32,
                    height: 32,
                    borderRadius: "9999px",
                    bgcolor: "#FFFFFF",
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Image src="/logo-icon.png" alt="MediAI" width={20} height={20} className="h-5 w-5 object-contain" />
                </Box>
                <Typography sx={{ fontFamily: "var(--font-display), sans-serif", fontSize: 18, fontWeight: 600 }}>
                  MediAI
                </Typography>
              </Stack>
            </Stack>

            <Typography
              component={Link}
              href="/"
              sx={{
                display: "inline-flex",
                alignItems: "center",
                gap: 0.75,
                px: 1.5,
                py: 0.65,
                borderRadius: "999px",
                bgcolor: "rgba(11, 29, 58, 0.72)",
                backdropFilter: "blur(10px)",
                border: "1px solid rgba(255, 255, 255, 0.18)",
                fontSize: 12.5,
                fontWeight: 500,
                color: "#FFFFFF",
                textDecoration: "none",
                "& .back-arrow": { color: "#FFFFFF" },
              }}
            >
              <ArrowLeft className="back-arrow" size={13} strokeWidth={1.9} />
              Back to Website
            </Typography>
          </Stack>

          <Box
            sx={{ maxWidth: 480 }}
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
          >
            <AnimatePresence mode="wait">
              <motion.div
                key={`m-${slideIdx}`}
                initial={prefersReducedMotion ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={prefersReducedMotion ? undefined : { opacity: 0, transition: { duration: 0.24 } }}
              >
                <Typography
                  sx={{
                    fontFamily: "var(--font-inter-tight), sans-serif",
                    fontSize: "clamp(22px, 5vw, 32px)",
                    fontWeight: 600,
                    lineHeight: 1.12,
                    letterSpacing: "-0.025em",
                    mb: 1,
                  }}
                >
                  <motion.span
                    style={{ display: "block" }}
                    initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.48, delay: 0, ease }}
                  >
                    {slide.line1}
                  </motion.span>
                  <motion.span
                    style={{ display: "block" }}
                    initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.48, delay: 0.11, ease }}
                  >
                    {slide.line2}
                  </motion.span>
                </Typography>
                <motion.div
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.48, delay: 0.22, ease }}
                >
                  <Typography sx={{ fontSize: 13.5, lineHeight: 1.45, color: "rgba(255,255,255,0.85)" }}>
                    {slide.subline}
                  </Typography>
                </motion.div>
              </motion.div>
            </AnimatePresence>
          </Box>
        </Box>
      </Box>

      {/* Desktop Left Hero Column */}
      <Box
        sx={{
          display: { xs: "none", lg: "flex" },
          position: "relative",
          zIndex: 1,
          flex: 1,
          flexDirection: "column",
          justifyContent: "space-between",
          p: "44px 48px 46px 56px",
          color: "#FFFFFF",
        }}
      >
        {/* Top Bar */}
        <Stack direction="row" sx={{ alignItems: "center", justifyContent: "space-between" }}>
          <Stack direction="row" spacing={1.5} sx={{ alignItems: "center" }}>
            <IconButton
              component={Link}
              href="/"
              aria-label="Back to website"
              sx={{
                width: 38,
                height: 38,
                bgcolor: "#2855FF",
                color: "#FFFFFF",
                border: "1px solid rgba(255,255,255,0.25)",
                transition: "background-color 180ms ease, transform 180ms ease",
                "&:hover": { bgcolor: "#1E44D9", transform: "translateX(-2px)" },
              }}
            >
              <ArrowLeft size={17} strokeWidth={1.7} />
            </IconButton>

            <Stack
              component={Link}
              href="/"
              direction="row"
              spacing={1.25}
              sx={{ alignItems: "center", textDecoration: "none", color: "#FFFFFF" }}
            >
              <Box
                sx={{
                  width: 38,
                  height: 38,
                  borderRadius: "9999px",
                  bgcolor: "#FFFFFF",
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  boxShadow: "0 4px 14px rgba(0,0,0,0.22)",
                }}
              >
                <Image src="/logo-icon.png" alt="MediAI" width={24} height={24} className="h-6 w-6 object-contain" />
              </Box>
              <Typography
                sx={{
                  fontFamily: "var(--font-display), sans-serif",
                  fontSize: 22,
                  fontWeight: 600,
                  letterSpacing: "-0.025em",
                }}
              >
                MediAI
              </Typography>
            </Stack>
          </Stack>

          <Typography
            component={Link}
            href="/"
            sx={{
              display: "inline-flex",
              alignItems: "center",
              gap: 0.85,
              px: 1.85,
              py: 0.8,
              borderRadius: "999px",
              bgcolor: "rgba(40, 85, 255, 0.85)",
              backdropFilter: "blur(10px)",
              border: "1px solid rgba(255, 255, 255, 0.25)",
              fontFamily: "var(--font-inter-tight), sans-serif",
              fontSize: 13.5,
              fontWeight: 500,
              color: "#FFFFFF",
              textDecoration: "none",
              transition: "background-color 180ms ease, border-color 180ms ease, transform 180ms ease",
              "& .back-arrow": { color: "#FFFFFF", transition: "transform 180ms ease" },
              "&:hover": {
                bgcolor: "#1E44D9",
                borderColor: "rgba(255, 255, 255, 0.5)",
                transform: "translateX(-2px)",
                "& .back-arrow": { transform: "translateX(-2px)" },
              },
            }}
          >
            <ArrowLeft className="back-arrow" size={14} strokeWidth={1.9} />
            Back to Website
          </Typography>
        </Stack>

        {/* Bottom-left pitch & interactive slider dots */}
        <Box
          sx={{ maxWidth: 620 }}
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={`d-${slideIdx}`}
              initial={prefersReducedMotion ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={prefersReducedMotion ? undefined : { opacity: 0, y: -6, transition: { duration: 0.26, ease } }}
            >
              <Typography
                component="h1"
                sx={{
                  fontFamily: "var(--font-inter-tight), sans-serif",
                  fontSize: "clamp(32px, 3.2vw, 46px)",
                  fontWeight: 600,
                  lineHeight: 1.12,
                  letterSpacing: "-0.03em",
                  color: "#FFFFFF",
                  mb: 1.75,
                }}
              >
                <motion.span
                  style={{ display: "block" }}
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.55, delay: 0, ease }}
                >
                  {slide.line1}
                </motion.span>
                <motion.span
                  style={{ display: "block" }}
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.55, delay: 0.12, ease }}
                >
                  {slide.line2}
                </motion.span>
              </Typography>

              <motion.div
                initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.24, ease }}
              >
                <Typography
                  sx={{
                    fontFamily: "var(--font-inter-tight), sans-serif",
                    fontSize: 16.5,
                    lineHeight: 1.45,
                    color: "rgba(255,255,255,0.88)",
                    maxWidth: 490,
                    mb: 3.5,
                  }}
                >
                  {slide.subline}
                </Typography>
              </motion.div>
            </motion.div>
          </AnimatePresence>

          <Stack direction="row" spacing={1} sx={{ alignItems: "center" }} role="tablist" aria-label="Platform highlights">
            {slides.map((_, idx) => {
              const isActive = idx === slideIdx;
              return (
                <Box
                  key={idx}
                  component="button"
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  aria-label={`Highlight ${idx + 1}`}
                  onClick={() => setSlideIdx(idx)}
                  sx={{
                    height: 8,
                    width: isActive ? 30 : 8,
                    borderRadius: "9999px",
                    border: 0,
                    p: 0,
                    cursor: "pointer",
                    bgcolor: isActive ? "#FFFFFF" : "rgba(255,255,255,0.45)",
                    transition: "width 240ms cubic-bezier(0.22, 0.7, 0.2, 1), background-color 200ms ease",
                    "&:hover": {
                      bgcolor: isActive ? "#FFFFFF" : "rgba(255,255,255,0.8)",
                    },
                  }}
                />
              );
            })}
          </Stack>
        </Box>
      </Box>

      {/* Right Floating White Card */}
      <Box
        sx={{
          position: "relative",
          zIndex: 1,
          width: { xs: "100%", lg: desktopCardWidth },
          p: { xs: 2, sm: 3, lg: "16px 16px 20px 0" },
          display: "flex",
          alignItems: "stretch",
          flexShrink: 0,
        }}
      >
        <Paper
          elevation={0}
          sx={{
            width: "100%",
            maxHeight: { lg: "calc(100dvh - 36px)" },
            overflowY: { lg: "auto" },
            borderRadius: "20px",
            bgcolor: "#FEFEFE",
            border: "1px solid rgba(255,255,255,0.65)",
            boxShadow: "0 24px 70px -20px rgba(8, 18, 36, 0.42)",
            display: "flex",
            flexDirection: "column",
            px: { xs: 3, sm: 5, lg: 6.5 },
            py: { xs: 4, sm: 5 },
            animation: "authCardSettle 600ms cubic-bezier(0.22, 0.7, 0.2, 1)",
            "@keyframes authCardSettle": {
              from: { opacity: 0, transform: "scale(0.99) translateY(8px)" },
              to: { opacity: 1, transform: "scale(1) translateY(0)" },
            },
            "@media (prefers-reduced-motion: reduce)": { animation: "none" },
          }}
        >
          <Box sx={{ width: "100%", maxWidth: cardMaxWidth, m: "auto" }}>
            {children}
          </Box>
        </Paper>
      </Box>
    </Box>
  );
}

