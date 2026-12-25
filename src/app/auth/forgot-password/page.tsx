"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, Mail } from "lucide-react";
import Box from "@mui/material/Box";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import api from "@/lib/apiClient";
import { toast } from "react-hot-toast";
import AuthSplitShell, {
  AuthPrimaryButton,
  authInputSx,
  authLabelSx,
} from "@/components/auth/AuthSplitShell";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [resetToken, setResetToken] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const response = await api.post("/auth/forgot-password", { email });
      if (response.data.success) {
        setResetToken(response.data.token || "");
        setIsSubmitted(true);
        toast.success("Reset link generated successfully");
      }
    } catch (err: any) {
      const msg = err.response?.data?.message || "Failed to send reset link";
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthSplitShell>
      {isSubmitted ? (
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
              lineHeight: 1.15,
              mb: 1,
            }}
          >
            Check your email
          </Typography>

          <Typography sx={{ fontSize: 15, color: "#5F636B", mb: 3 }}>
            A password reset link has been generated for{" "}
            <Box component="span" sx={{ fontWeight: 600, color: "#0b1d3a" }}>
              {email}
            </Box>
            .
          </Typography>

          <Box
            sx={{
              p: 2,
              mb: 3,
              borderRadius: "12px",
              bgcolor: "#F4F8FF",
              border: "1px solid #DCE7F5",
              fontSize: 13.5,
              lineHeight: 1.5,
              color: "#4B5B7C",
            }}
          >
            In a production environment, this email contains a secure token link. For this
            preview, you can continue directly below:
          </Box>

          <Stack spacing={2}>
            {resetToken && (
              <AuthPrimaryButton
                component={Link}
                href={`/auth/reset-password?token=${resetToken}`}
                fullWidth
              >
                Reset Password
              </AuthPrimaryButton>
            )}

            <Typography
              component={Link}
              href="/auth/login"
              sx={{
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 0.75,
                pt: 1,
                fontSize: 14,
                fontWeight: 500,
                color: "#5F636B",
                textDecoration: "none",
                "&:hover": { color: "#0b1d3a" },
              }}
            >
              <ArrowLeft size={15} strokeWidth={1.7} />
              Back to Login
            </Typography>
          </Stack>
        </Box>
      ) : (
        <>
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
              Forgot Password?
            </Typography>
            <Typography sx={{ fontSize: 15, color: "#5F636B" }}>
              No worries, we&apos;ll send you reset instructions.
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
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setEmail(e.target.value)}
                    required
                    sx={{ ...authInputSx, pl: 5.25 }}
                  />
                </Box>
              </Box>

              <AuthPrimaryButton type="submit" disabled={loading} fullWidth>
                {loading ? "Sending..." : "Send Reset Link"}
              </AuthPrimaryButton>
            </Stack>
          </form>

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
        </>
      )}
    </AuthSplitShell>
  );
}
