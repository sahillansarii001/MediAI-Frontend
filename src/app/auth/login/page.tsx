"use client";

import { useState, Suspense } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, ArrowRight, Eye, EyeOff } from "lucide-react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Checkbox from "@mui/material/Checkbox";
import FormControlLabel from "@mui/material/FormControlLabel";
import IconButton from "@mui/material/IconButton";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import api from "@/lib/apiClient";
import { useAuth } from "@/context/AuthContext";

const PITCH_SLIDES = [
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
] as const;

function LoginContent() {
  const [slideIdx, setSlideIdx] = useState(0);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [needsOtp, setNeedsOtp] = useState(false);
  const [otp, setOtp] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const { login } = useAuth();

  const slide = PITCH_SLIDES[slideIdx];

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const response = await api.post("/auth/login", { email, password });
      if (response.data.success) {
        login(response.data, response.data.token, response.data.role, rememberMe);
      }
    } catch (err: any) {
      if (err.response?.status === 401 && err.response?.data?.requireOtp) {
        setNeedsOtp(true);
        setError(err.response.data.message);
      } else {
        setError(err.response?.data?.message || "Failed to sign in.");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await api.post("/auth/verify-otp", {
        email: email.trim().toLowerCase(),
        otp: otp.trim(),
      });

      if (res.data.success) {
        if (res.data.token && res.data.role) {
          login(res.data, res.data.token, res.data.role, rememberMe);
        } else {
          const loginRes = await api.post("/auth/login", { email, password });
          if (loginRes.data.success) {
            login(loginRes.data, loginRes.data.token, loginRes.data.role, rememberMe);
          }
        }
      }
    } catch (err: any) {
      setError(err.response?.data?.message || "OTP verification failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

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
          height: { xs: 360, sm: 420, lg: "100%" },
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
          }}
        />
        {/* Soft readability washes */}
        <Box
          sx={{
            position: "absolute",
            inset: 0,
            background:
              "linear-gradient(90deg, rgba(8,18,36,0.68) 0%, rgba(8,18,36,0.22) 48%, rgba(8,18,36,0.12) 100%)",
          }}
        />
        <Box
          sx={{
            position: "absolute",
            inset: 0,
            background:
              "linear-gradient(180deg, rgba(8,18,36,0.45) 0%, rgba(8,18,36,0) 24%, rgba(8,18,36,0.78) 100%)",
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
                  bgcolor: "#0b1d3a",
                  color: "#FFFFFF",
                  border: "1px solid rgba(255,255,255,0.2)",
                  "&:hover": { bgcolor: "#142d56" },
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
                fontSize: 13,
                fontWeight: 500,
                color: "#FBAE05",
                textDecoration: "none",
              }}
            >
              <ArrowLeft size={13} strokeWidth={1.8} />
              Back to Website
            </Typography>
          </Stack>

          <Box sx={{ maxWidth: 480 }}>
            <Typography
              sx={{
                fontFamily: "var(--font-inter-tight), sans-serif",
                fontSize: "clamp(24px, 5vw, 34px)",
                fontWeight: 600,
                lineHeight: 1.12,
                letterSpacing: "-0.025em",
                mb: 1,
              }}
            >
              {slide.line1}
              <br />
              {slide.line2}
            </Typography>
            <Typography sx={{ fontSize: 13.5, lineHeight: 1.45, color: "rgba(255,255,255,0.85)" }}>
              {slide.subline}
            </Typography>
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
                bgcolor: "#0b1d3a",
                color: "#FFFFFF",
                border: "1px solid rgba(255,255,255,0.18)",
                transition: "background-color 180ms ease, transform 180ms ease",
                "&:hover": { bgcolor: "#142d56", transform: "translateX(-2px)" },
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
              gap: 0.75,
              fontFamily: "var(--font-inter-tight), sans-serif",
              fontSize: 14.5,
              fontWeight: 500,
              color: "#FBAE05",
              textDecoration: "none",
              transition: "opacity 180ms ease, transform 180ms ease",
              "&:hover": { opacity: 0.85, transform: "translateX(-2px)" },
            }}
          >
            <ArrowLeft size={14} strokeWidth={1.8} />
            Back to Website
          </Typography>
        </Stack>

        {/* Bottom-left pitch & interactive slider dots */}
        <Box sx={{ maxWidth: 580 }}>
          <Typography
            key={`h-${slideIdx}`}
            component="h1"
            sx={{
              fontFamily: "var(--font-inter-tight), sans-serif",
              fontSize: "clamp(36px, 3.6vw, 52px)",
              fontWeight: 600,
              lineHeight: 1.1,
              letterSpacing: "-0.03em",
              color: "#FFFFFF",
              mb: 1.75,
              animation: "loginFadeUp 420ms cubic-bezier(0.22, 0.7, 0.2, 1)",
              "@keyframes loginFadeUp": {
                from: { opacity: 0, transform: "translateY(10px)" },
                to: { opacity: 1, transform: "translateY(0)" },
              },
              "@media (prefers-reduced-motion: reduce)": { animation: "none" },
            }}
          >
            {slide.line1}
            <br />
            {slide.line2}
          </Typography>

          <Typography
            key={`s-${slideIdx}`}
            sx={{
              fontFamily: "var(--font-inter-tight), sans-serif",
              fontSize: 16.5,
              lineHeight: 1.45,
              color: "rgba(255,255,255,0.88)",
              maxWidth: 490,
              mb: 3.5,
              animation: "loginFadeUp 480ms cubic-bezier(0.22, 0.7, 0.2, 1)",
              "@media (prefers-reduced-motion: reduce)": { animation: "none" },
            }}
          >
            {slide.subline}
          </Typography>

          <Stack direction="row" spacing={1} sx={{ alignItems: "center" }} role="tablist" aria-label="Platform highlights">
            {PITCH_SLIDES.map((_, idx) => {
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
                    bgcolor: isActive ? "#FBAE05" : "rgba(255,255,255,0.55)",
                    transition: "width 240ms cubic-bezier(0.22, 0.7, 0.2, 1), background-color 200ms ease",
                    "&:hover": {
                      bgcolor: isActive ? "#FBAE05" : "rgba(255,255,255,0.85)",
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
          width: { xs: "100%", lg: "min(45vw, 620px)" },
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
            borderRadius: "20px",
            bgcolor: "#FEFEFE",
            border: "1px solid rgba(255,255,255,0.65)",
            boxShadow: "0 24px 70px -20px rgba(8, 18, 36, 0.42)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            px: { xs: 3, sm: 5, lg: 7 },
            py: { xs: 4, sm: 5 },
            animation: "cardSettle 600ms cubic-bezier(0.22, 0.7, 0.2, 1)",
            "@keyframes cardSettle": {
              from: { opacity: 0, transform: "scale(0.99) translateY(8px)" },
              to: { opacity: 1, transform: "scale(1) translateY(0)" },
            },
            "@media (prefers-reduced-motion: reduce)": { animation: "none" },
          }}
        >
          <Box sx={{ width: "100%", maxWidth: 440 }}>
            <Box sx={{ mb: 3.5 }}>
              <Typography
                component="h2"
                sx={{
                  fontFamily: "var(--font-inter-tight), sans-serif",
                  fontSize: { xs: 28, sm: 36 },
                  fontWeight: 600,
                  letterSpacing: "-0.03em",
                  color: "#0b1d3a",
                  lineHeight: 1.12,
                  mb: 0.75,
                }}
              >
                {needsOtp ? "Verify your email" : "Welcome Back!"}
              </Typography>
              <Typography sx={{ fontSize: 15, color: "#5F636B" }}>
                {needsOtp
                  ? `Enter the 6-digit code sent to ${email}`
                  : "Sign in to access your MediAI clinical workspace."}
              </Typography>
            </Box>

            {error && (
              <Box
                sx={{
                  mb: 2.5,
                  p: 1.75,
                  borderRadius: "10px",
                  bgcolor: "#FFF5F5",
                  border: "1px solid #F7CACA",
                  color: "#B81D1D",
                  fontSize: 13.5,
                }}
              >
                {error}
              </Box>
            )}

            {needsOtp ? (
              <form onSubmit={handleVerifyOtp}>
                <Stack spacing={2.5}>
                  <Box>
                    <Typography
                      component="label"
                      htmlFor="otp"
                      sx={{ display: "block", fontSize: 14, fontWeight: 500, color: "#0b1d3a", mb: 1 }}
                    >
                      Verification code
                    </Typography>
                    <Box
                      component="input"
                      id="otp"
                      type="text"
                      maxLength={6}
                      value={otp}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) => setOtp(e.target.value)}
                      required
                      placeholder="000000"
                      sx={{
                        width: "100%",
                        height: 54,
                        borderRadius: "10px",
                        border: "1px solid #E2E4E7",
                        px: 2,
                        textAlign: "center",
                        fontFamily: "var(--font-mono), monospace",
                        fontSize: 24,
                        letterSpacing: "0.38em",
                        color: "#0b1d3a",
                        outline: "none",
                        transition: "border-color 180ms ease",
                        "&:focus": { borderColor: "#2855FF" },
                      }}
                    />
                  </Box>

                  <Button
                    type="submit"
                    disabled={loading}
                    fullWidth
                    variant="contained"
                    disableElevation
                    sx={{
                      height: 52,
                      borderRadius: "999px",
                      bgcolor: "#0b1d3a",
                      color: "#FFFFFF",
                      fontFamily: "var(--font-inter-tight), sans-serif",
                      fontSize: 15,
                      fontWeight: 500,
                      textTransform: "none",
                      "&:hover": { bgcolor: "#142d56" },
                    }}
                  >
                    {loading ? "Verifying..." : "Verify & Continue"}
                  </Button>

                  <Button
                    type="button"
                    variant="text"
                    onClick={() => {
                      setNeedsOtp(false);
                      setOtp("");
                      setError("");
                    }}
                    sx={{
                      color: "#5F636B",
                      fontSize: 13.5,
                      textTransform: "none",
                      "&:hover": { color: "#0b1d3a", bgcolor: "#F4F8FF" },
                    }}
                  >
                    Back to Login
                  </Button>
                </Stack>
              </form>
            ) : (
              <form onSubmit={handleLogin}>
                <Stack spacing={2.25}>
                  <Box>
                    <Typography
                      component="label"
                      htmlFor="email"
                      sx={{ display: "block", fontSize: 14, fontWeight: 500, color: "#0b1d3a", mb: 0.9 }}
                    >
                      Email
                    </Typography>
                    <Box
                      component="input"
                      id="email"
                      type="email"
                      placeholder="Input your email"
                      value={email}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) => setEmail(e.target.value)}
                      required
                      sx={{
                        width: "100%",
                        height: 52,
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
                      }}
                    />
                  </Box>

                  <Box>
                    <Typography
                      component="label"
                      htmlFor="password"
                      sx={{ display: "block", fontSize: 14, fontWeight: 500, color: "#0b1d3a", mb: 0.9 }}
                    >
                      Password
                    </Typography>
                    <Box sx={{ position: "relative" }}>
                      <Box
                        component="input"
                        id="password"
                        type={showPassword ? "text" : "password"}
                        placeholder="Input your password"
                        value={password}
                        onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPassword(e.target.value)}
                        required
                        sx={{
                          width: "100%",
                          height: 52,
                          borderRadius: "10px",
                          border: "1px solid #E2E4E7",
                          pl: 2,
                          pr: 6,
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
                        }}
                      />
                      <IconButton
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        aria-label={showPassword ? "Hide password" : "Show password"}
                        sx={{
                          position: "absolute",
                          right: 8,
                          top: "50%",
                          transform: "translateY(-50%)",
                          color: "#898D94",
                          "&:hover": { color: "#0b1d3a" },
                        }}
                      >
                        {showPassword ? <EyeOff size={18} strokeWidth={1.6} /> : <Eye size={18} strokeWidth={1.6} />}
                      </IconButton>
                    </Box>
                  </Box>

                  <Stack direction="row" sx={{ alignItems: "center", justifyContent: "space-between", pt: 0.25 }}>
                    <FormControlLabel
                      control={
                        <Checkbox
                          checked={rememberMe}
                          onChange={(e) => setRememberMe(e.target.checked)}
                          size="small"
                          sx={{
                            color: "#C6CAD0",
                            "&.Mui-checked": { color: "#0b1d3a" },
                          }}
                        />
                      }
                      label={
                        <Typography sx={{ fontSize: 13.5, color: "#5F636B" }}>
                          Remember Me
                        </Typography>
                      }
                    />

                    <Typography
                      component={Link}
                      href="/auth/forgot-password"
                      sx={{
                        fontSize: 13.5,
                        fontWeight: 500,
                        color: "#2855FF",
                        textDecoration: "none",
                        "&:hover": { textDecoration: "underline" },
                      }}
                    >
                      Forgot Password?
                    </Typography>
                  </Stack>

                  {/* Deep navy pill Login button with cyan arrow badge */}
                  <Button
                    type="submit"
                    disabled={loading}
                    fullWidth
                    variant="contained"
                    disableElevation
                    sx={{
                      mt: 1,
                      height: 54,
                      borderRadius: "999px",
                      bgcolor: "#0b1d3a",
                      color: "#FFFFFF",
                      fontFamily: "var(--font-inter-tight), sans-serif",
                      fontSize: 15.5,
                      fontWeight: 500,
                      textTransform: "none",
                      display: "inline-flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: 1.5,
                      transition: "background-color 200ms ease, transform 180ms ease, box-shadow 200ms ease",
                      "& .login-arrow": {
                        width: 26,
                        height: 26,
                        borderRadius: "999px",
                        bgcolor: "#2fe0d0",
                        color: "#0b1d3a",
                        display: "inline-flex",
                        alignItems: "center",
                        justifyContent: "center",
                        transition: "transform 220ms cubic-bezier(0.22, 0.7, 0.2, 1)",
                      },
                      "&:hover": {
                        bgcolor: "#061226",
                        boxShadow: "0 12px 26px -10px rgba(11, 29, 58, 0.45)",
                        transform: "translateY(-1px)",
                        "& .login-arrow": {
                          transform: "translateX(3px) scale(1.06)",
                        },
                      },
                    }}
                  >
                    <span>{loading ? "Signing in..." : "Login"}</span>
                    <span className="login-arrow" aria-hidden="true">
                      <ArrowRight size={14} strokeWidth={2} />
                    </span>
                  </Button>
                </Stack>
              </form>
            )}

            <Typography sx={{ mt: 3.5, textAlign: "center", fontSize: 14, color: "#5F636B" }}>
              Don&apos;t have an account?{" "}
              <Typography
                component={Link}
                href="/auth/register"
                sx={{
                  fontWeight: 600,
                  color: "#2855FF",
                  textDecoration: "none",
                  "&:hover": { textDecoration: "underline" },
                }}
              >
                Sign up here
              </Typography>
            </Typography>
          </Box>
        </Paper>
      </Box>
    </Box>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <Box
          sx={{
            minHeight: "100dvh",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            bgcolor: "#0b1d3a",
            color: "#FFFFFF",
            fontSize: 14,
          }}
        >
          Loading...
        </Box>
      }
    >
      <LoginContent />
    </Suspense>
  );
}
