"use client";

import { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { CheckCircle2, Eye, EyeOff, Lock } from "lucide-react";
import Box from "@mui/material/Box";
import IconButton from "@mui/material/IconButton";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import api from "@/lib/apiClient";
import { toast } from "react-hot-toast";
import AuthSplitShell, {
  AuthPrimaryButton,
  authInputSx,
  authLabelSx,
} from "@/components/auth/AuthSplitShell";

function ResetPasswordContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token");

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (password !== confirmPassword) {
      const msg = "Passwords do not match";
      setError(msg);
      return toast.error(msg);
    }
    if (password.length < 6) {
      const msg = "Password must be at least 6 characters";
      setError(msg);
      return toast.error(msg);
    }

    setLoading(true);
    try {
      const response = await api.post(`/auth/reset-password/${token}`, { password });
      if (response.data.success) {
        setIsSuccess(true);
        toast.success("Password reset successfully");
        setTimeout(() => router.push("/auth/login"), 3000);
      }
    } catch (err: any) {
      const msg = err.response?.data?.message || "Failed to reset password";
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  if (!token) {
    return (
      <AuthSplitShell>
        <Box sx={{ textAlign: "center" }}>
          <Typography
            component="h2"
            sx={{
              fontFamily: "var(--font-inter-tight), sans-serif",
              fontSize: { xs: 26, sm: 32 },
              fontWeight: 600,
              letterSpacing: "-0.03em",
              color: "#0b1d3a",
              mb: 1,
            }}
          >
            Invalid Link
          </Typography>
          <Typography sx={{ fontSize: 15, color: "#5F636B", mb: 3 }}>
            This password reset link is invalid or has expired.
          </Typography>
          <AuthPrimaryButton component={Link} href="/auth/forgot-password" fullWidth>
            Request new link
          </AuthPrimaryButton>
        </Box>
      </AuthSplitShell>
    );
  }

  if (isSuccess) {
    return (
      <AuthSplitShell>
        <Box sx={{ textAlign: "center" }}>
          <Box
            sx={{
              mx: "auto",
              mb: 2.5,
              width: 56,
              height: 56,
              borderRadius: "9999px",
              bgcolor: "#ECFDF3",
              border: "1px solid #ABEFC6",
              color: "#067647",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <CheckCircle2 size={26} strokeWidth={1.8} />
          </Box>
          <Typography
            component="h2"
            sx={{
              fontFamily: "var(--font-inter-tight), sans-serif",
              fontSize: { xs: 26, sm: 32 },
              fontWeight: 600,
              letterSpacing: "-0.03em",
              color: "#0b1d3a",
              mb: 1,
            }}
          >
            Password Reset
          </Typography>
          <Typography sx={{ fontSize: 15, color: "#5F636B", mb: 3 }}>
            Your password has been reset successfully. Redirecting to login...
          </Typography>
          <AuthPrimaryButton component={Link} href="/auth/login" fullWidth>
            Go to Login
          </AuthPrimaryButton>
        </Box>
      </AuthSplitShell>
    );
  }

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
          Set new password
        </Typography>
        <Typography sx={{ fontSize: 15, color: "#5F636B" }}>
          Please enter your new password below.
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

      <form onSubmit={handleSubmit}>
        <Stack spacing={2.25}>
          <Box>
            <Typography component="label" htmlFor="password" sx={authLabelSx}>
              New Password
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
                value={password}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPassword(e.target.value)}
                required
                placeholder="Min 6 characters"
                sx={{ ...authInputSx, pl: 5.25, pr: 6 }}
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
                  "&:hover": { color: "#0b1d3a", bgcolor: "transparent" },
                }}
              >
                {showPassword ? <EyeOff size={18} strokeWidth={1.7} /> : <Eye size={18} strokeWidth={1.7} />}
              </IconButton>
            </Box>
          </Box>

          <Box>
            <Typography component="label" htmlFor="confirmPassword" sx={authLabelSx}>
              Confirm New Password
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
                value={confirmPassword}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setConfirmPassword(e.target.value)}
                required
                placeholder="Re-enter password"
                sx={{ ...authInputSx, pl: 5.25 }}
              />
            </Box>
          </Box>

          <AuthPrimaryButton type="submit" disabled={loading} fullWidth sx={{ mt: 1 }}>
            {loading ? "Resetting..." : "Reset Password"}
          </AuthPrimaryButton>
        </Stack>
      </form>
    </AuthSplitShell>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center bg-white">Loading...</div>}>
      <ResetPasswordContent />
    </Suspense>
  );
}
