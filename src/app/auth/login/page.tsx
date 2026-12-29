"use client";

import { useState, Suspense, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff } from "lucide-react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Checkbox from "@mui/material/Checkbox";
import FormControlLabel from "@mui/material/FormControlLabel";
import IconButton from "@mui/material/IconButton";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import api from "@/lib/apiClient";
import { useAuth } from "@/context/AuthContext";
import AuthSplitShell, {
  AuthPrimaryButton,
  authInputSx,
  authLabelSx,
} from "@/components/auth/AuthSplitShell";

function LoginContent() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [needsOtp, setNeedsOtp] = useState(false);
  const [otp, setOtp] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const { login, token, role, authLoaded } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (authLoaded && token && role) {
      const dashboard =
        role === "super_admin"
          ? "/super-admin/dashboard"
          : role === "admin"
            ? "/admin/dashboard"
            : role === "doctor"
              ? "/doctor/dashboard"
              : "/patient/dashboard";
      router.replace(dashboard);
    }
  }, [authLoaded, token, role, router]);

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

      if (res.data.success && res.data.token && res.data.role) {
        login(res.data, res.data.token, res.data.role, rememberMe);
      }
    } catch (err: any) {
      setError(err.response?.data?.message || "OTP verification failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthSplitShell>
      <Box sx={{ mb: 3.5 }}>
        <Typography
          component="h2"
          sx={{
            fontFamily: "var(--font-inter-tight), sans-serif",
            fontSize: { xs: 28, sm: 36 },
            fontWeight: 600,
            letterSpacing: "-0.03em",
            color: "#0B1D3A",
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
              <Typography component="label" htmlFor="otp" sx={authLabelSx}>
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
                  ...authInputSx,
                  height: 54,
                  textAlign: "center",
                  fontFamily: "var(--font-mono), monospace",
                  fontSize: 24,
                  letterSpacing: "0.38em",
                }}
              />
            </Box>

            <AuthPrimaryButton type="submit" disabled={loading} fullWidth>
              {loading ? "Verifying..." : "Verify & Continue"}
            </AuthPrimaryButton>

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
                "&:hover": { color: "#0B1D3A", bgcolor: "#f5f5f5" },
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
              <Typography component="label" htmlFor="email" sx={authLabelSx}>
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
                sx={authInputSx}
              />
            </Box>

            <Box>
              <Typography component="label" htmlFor="password" sx={authLabelSx}>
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
                  sx={{ ...authInputSx, pr: 6 }}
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
                    color: "#768092",
                    "&:hover": { color: "#0B1D3A", bgcolor: "transparent" },
                  }}
                >
                  {showPassword ? <EyeOff size={18} strokeWidth={1.7} /> : <Eye size={18} strokeWidth={1.7} />}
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
                      color: "#D0D5DD",
                      "&.Mui-checked": { color: "#0B1D3A" },
                    }}
                  />
                }
                label={
                  <Typography sx={{ fontSize: 13.5, color: "#5F636B" }}>Remember Me</Typography>
                }
                sx={{ ml: -0.5 }}
              />

              <Typography
                component={Link}
                href="/auth/forgot-password"
                sx={{
                  fontSize: 13.5,
                  fontWeight: 500,
                  color: "#2855FF",
                  textDecoration: "none",
                  "&:hover": { color: "#1E44D9", textDecoration: "underline" },
                }}
              >
                Forgot Password?
              </Typography>
            </Stack>

            <AuthPrimaryButton type="submit" disabled={loading} fullWidth sx={{ mt: 1 }}>
              {loading ? "Signing in..." : "Login"}
            </AuthPrimaryButton>
          </Stack>
        </form>
      )}

      <Typography sx={{ mt: 3.5, textAlign: "center", fontSize: 14, color: "#5F636B" }}>
        Don&apos;t have an account?{" "}
        <Typography
          component={Link}
          href="/auth/register"
          sx={{
            fontSize: 14,
            fontWeight: 600,
            color: "#2855FF",
            textDecoration: "none",
            "&:hover": { color: "#1E44D9", textDecoration: "underline" },
          }}
        >
          Sign up here
        </Typography>
      </Typography>
    </AuthSplitShell>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center bg-white">Loading...</div>}>
      <LoginContent />
    </Suspense>
  );
}
