"use client";

import { useState, type FormEvent, type ChangeEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Eye, EyeOff, Lock, Mail } from "lucide-react";
import Box from "@mui/material/Box";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { toast } from "react-hot-toast";
import api from "@/lib/apiClient";
import AuthSplitShell, {
  AuthPrimaryButton,
  authInputSx,
  authLabelSx,
} from "@/components/auth/AuthSplitShell";

type ResetStep = "email" | "otp" | "password";

export default function ForgotPasswordPage() {
  const router = useRouter();
  const [step, setStep] = useState<ResetStep>("email");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [resetToken, setResetToken] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const resetFlow = () => {
    setStep("email");
    setOtp("");
    setResetToken("");
    setPassword("");
    setConfirmPassword("");
    setError("");
  };

  const handleSendOtp = async (event: FormEvent) => {
    event.preventDefault();
    setLoading(true);
    setError("");
    try {
      const response = await api.post("/auth/forgot-password", { email });
      if (response.data.success) {
        setOtp("");
        setStep("otp");
        toast.success("OTP sent to your email");
      }
    } catch (err: any) {
      const message = err.response?.data?.message || "Failed to send OTP";
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (event: FormEvent) => {
    event.preventDefault();
    setError("");
    if (otp.trim().length !== 6) {
      const message = "Enter the 6-digit verification code";
      setError(message);
      return toast.error(message);
    }
    setLoading(true);
    try {
      const response = await api.post("/auth/verify-reset-otp", { email, otp: otp.trim() });
      if (response.data.success && response.data.token) {
        setResetToken(response.data.token);
        setStep("password");
        toast.success("OTP verified");
      }
    } catch (err: any) {
      const message = err.response?.data?.message || "Invalid or expired OTP";
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (event: FormEvent) => {
    event.preventDefault();
    setError("");
    if (!resetToken) {
      resetFlow();
      return toast.error("Please verify your OTP again");
    }
    if (password !== confirmPassword) {
      const message = "Passwords do not match";
      setError(message);
      return toast.error(message);
    }
    if (password.length < 6) {
      const message = "Password must be at least 6 characters";
      setError(message);
      return toast.error(message);
    }
    setLoading(true);
    try {
      const response = await api.post(`/auth/reset-password/${resetToken}`, { password });
      if (response.data.success) {
        toast.success("Password reset successfully");
        setTimeout(() => router.push("/auth/login"), 1500);
      }
    } catch (err: any) {
      const message = err.response?.data?.message || "Failed to reset password";
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  const heading =
    step === "email" ? "Forgot Password?" : step === "otp" ? "Verify OTP" : "Set New Password";
  const subtitle =
    step === "email"
      ? "No worries, we'll send you a reset OTP."
      : step === "otp"
        ? `Enter the 6-digit OTP sent to ${email}.`
        : "Create a new password for your account.";

  return (
    <AuthSplitShell>
      <Box sx={{ mb: 3.5 }}>
        <Typography
          component="h2"
          sx={{
            fontFamily: "var(--font-inter-tight), sans-serif",
            fontSize: { xs: 28, sm: 34 },
            fontWeight: 600,
            letterSpacing: "-0.03em",
            color: "#0b1d3a",
            lineHeight: 1.12,
            mb: 0.75,
          }}
        >
          {heading}
        </Typography>
        <Typography sx={{ fontSize: 15, color: "#5F636B" }}>{subtitle}</Typography>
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

      {step === "email" && (
        <form onSubmit={handleSendOtp}>
          <Stack spacing={2.5}>
            <Box>
              <Typography component="label" htmlFor="email" sx={authLabelSx}>
                Email address
              </Typography>
              <Box sx={{ position: "relative" }}>
                <Box
                  sx={{
                    position: "absolute",
                    left: 14,
                    top: "50%",
                    transform: "translateY(-50%)",
                    color: "#898D94",
                    display: "inline-flex",
                    pointerEvents: "none",
                  }}
                >
                  <Mail size={17} strokeWidth={1.7} />
                </Box>
                <Box
                  component="input"
                  id="email"
                  type="email"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e: ChangeEvent<HTMLInputElement>) => setEmail(e.target.value)}
                  required
                  sx={{ ...authInputSx, pl: 5.25 }}
                />
              </Box>
            </Box>

            <AuthPrimaryButton type="submit" disabled={loading} fullWidth>
              {loading ? "Sending..." : "Send Reset OTP"}
            </AuthPrimaryButton>
          </Stack>
        </form>
      )}

      {step === "otp" && (
        <form onSubmit={handleVerifyOtp}>
          <Stack spacing={2.25}>
            <Box>
              <Typography component="label" htmlFor="otp" sx={authLabelSx}>
                Verification code
              </Typography>
              <Box
                component="input"
                id="otp"
                type="text"
                inputMode="numeric"
                maxLength={6}
                placeholder="000000"
                value={otp}
                onChange={(e: ChangeEvent<HTMLInputElement>) =>
                  setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))
                }
                required
                sx={{
                  ...authInputSx,
                  textAlign: "center",
                  fontSize: 22,
                  letterSpacing: "0.4em",
                  fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
                }}
              />
            </Box>

            <AuthPrimaryButton type="submit" disabled={loading || otp.length !== 6} fullWidth>
              {loading ? "Verifying..." : "Verify OTP"}
            </AuthPrimaryButton>

            <Stack direction="row" sx={{ justifyContent: "space-between", alignItems: "center" }}>
              <Typography
                component="button"
                type="button"
                disabled={loading}
                onClick={handleSendOtp}
                sx={{
                  bgcolor: "transparent",
                  border: 0,
                  cursor: "pointer",
                  fontSize: 14,
                  fontWeight: 500,
                  color: "#2855FF",
                  "&:hover": { textDecoration: "underline" },
                }}
              >
                Resend OTP
              </Typography>
              <Typography
                component="button"
                type="button"
                onClick={resetFlow}
                sx={{
                  bgcolor: "transparent",
                  border: 0,
                  cursor: "pointer",
                  fontSize: 14,
                  fontWeight: 500,
                  color: "#5F636B",
                  "&:hover": { color: "#0b1d3a" },
                }}
              >
                Change email
              </Typography>
            </Stack>
          </Stack>
        </form>
      )}

      {step === "password" && (
        <form onSubmit={handleResetPassword}>
          <Stack spacing={2.25}>
            <Box>
              <Typography component="label" htmlFor="password" sx={authLabelSx}>
                New password
              </Typography>
              <Box sx={{ position: "relative" }}>
                <Box
                  sx={{
                    position: "absolute",
                    left: 14,
                    top: "50%",
                    transform: "translateY(-50%)",
                    color: "#898D94",
                    display: "inline-flex",
                    pointerEvents: "none",
                  }}
                >
                  <Lock size={17} strokeWidth={1.7} />
                </Box>
                <Box
                  component="input"
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Min 6 characters"
                  value={password}
                  onChange={(e: ChangeEvent<HTMLInputElement>) => setPassword(e.target.value)}
                  required
                  sx={{ ...authInputSx, pl: 5.25, pr: 5.25 }}
                />
                <Box
                  component="button"
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  sx={{
                    position: "absolute",
                    right: 12,
                    top: "50%",
                    transform: "translateY(-50%)",
                    color: "#898D94",
                    display: "inline-flex",
                    bgcolor: "transparent",
                    border: 0,
                    cursor: "pointer",
                    p: 0.5,
                    "&:hover": { color: "#0b1d3a" },
                  }}
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </Box>
              </Box>
            </Box>

            <Box>
              <Typography component="label" htmlFor="confirmPassword" sx={authLabelSx}>
                Confirm new password
              </Typography>
              <Box sx={{ position: "relative" }}>
                <Box
                  sx={{
                    position: "absolute",
                    left: 14,
                    top: "50%",
                    transform: "translateY(-50%)",
                    color: "#898D94",
                    display: "inline-flex",
                    pointerEvents: "none",
                  }}
                >
                  <Lock size={17} strokeWidth={1.7} />
                </Box>
                <Box
                  component="input"
                  id="confirmPassword"
                  type={showPassword ? "text" : "password"}
                  placeholder="Re-enter your password"
                  value={confirmPassword}
                  onChange={(e: ChangeEvent<HTMLInputElement>) => setConfirmPassword(e.target.value)}
                  required
                  sx={{ ...authInputSx, pl: 5.25 }}
                />
              </Box>
            </Box>

            <AuthPrimaryButton type="submit" disabled={loading} fullWidth>
              {loading ? "Resetting..." : "Reset Password"}
            </AuthPrimaryButton>

            <Typography
              component="button"
              type="button"
              onClick={resetFlow}
              sx={{
                bgcolor: "transparent",
                border: 0,
                cursor: "pointer",
                fontSize: 14,
                fontWeight: 500,
                color: "#5F636B",
                "&:hover": { color: "#0b1d3a" },
              }}
            >
              Change email
            </Typography>
          </Stack>
        </form>
      )}

      <Box sx={{ mt: 3.5, textAlign: "center" }}>
        <Typography
          component={Link}
          href="/auth/login"
          sx={{
            display: "inline-flex",
            alignItems: "center",
            gap: 0.75,
            fontSize: 14,
            fontWeight: 500,
            color: "#5F636B",
            textDecoration: "none",
            "&:hover": { color: "#0b1d3a" },
          }}
        >
          <ArrowLeft size={15} strokeWidth={1.7} />
          Back to login
        </Typography>
      </Box>
    </AuthSplitShell>
  );
}
