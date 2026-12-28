"use client"

import { useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { motion, useReducedMotion } from "framer-motion"
import { Lock, Eye, EyeOff, AlertCircle, CheckCircle2, ShieldCheck } from "lucide-react"
import Box from "@mui/material/Box"
import IconButton from "@mui/material/IconButton"
import InputAdornment from "@mui/material/InputAdornment"
import MuiButton from "@mui/material/Button"
import Paper from "@mui/material/Paper"
import Stack from "@mui/material/Stack"
import TextField from "@mui/material/TextField"
import Typography from "@mui/material/Typography"
import api from "@/lib/apiClient"
import { toast } from "react-hot-toast"

const inputSx = {
  "& .MuiOutlinedInput-root": {
    borderRadius: "10px",
    bgcolor: "#F8FAFF",
    fontSize: 14,
    color: "#0b1d3a",
    "& fieldset": { borderColor: "#DCE7F5" },
    "&:hover fieldset": { borderColor: "#B6CCF8" },
    "&.Mui-focused fieldset": { borderColor: "#2855FF", borderWidth: "1.5px" },
    "&.Mui-focused": { bgcolor: "#FFFFFF" },
  },
} as const

export default function ChangePasswordForm() {
  const prefersReducedMotion = useReducedMotion()
  const router = useRouter()
  const searchParams = useSearchParams()
  const mustChange = searchParams.get("mustChange") === "true"

  const [formData, setFormData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  })
  const [showCurrent, setShowCurrent] = useState(false)
  const [showNew, setShowNew] = useState(false)
  const [loading, setLoading] = useState(false)

  const handleFieldChange = (field: keyof typeof formData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const meetsLength = formData.newPassword.length >= 6
  const passwordsMatch =
    formData.confirmPassword.length > 0 && formData.newPassword === formData.confirmPassword

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (formData.newPassword !== formData.confirmPassword) {
      return toast.error("New passwords do not match")
    }

    if (formData.newPassword.length < 6) {
      return toast.error("New password must be at least 6 characters")
    }

    setLoading(true)
    try {
      const response = await api.put("/auth/change-password", {
        currentPassword: formData.currentPassword,
        newPassword: formData.newPassword,
      })

      if (response.data.success) {
        toast.success("Password updated successfully")

        const stored = sessionStorage.getItem("user")
        if (stored) {
          const user = JSON.parse(stored)
          if (user.user) user.user.mustChangePassword = false
          else user.mustChangePassword = false
          sessionStorage.setItem("user", JSON.stringify(user))
        }

        if (mustChange) {
          toast.success("You can now access your dashboard")
          const role = sessionStorage.getItem("role")
          router.push(`/${role}/dashboard`)
        } else {
          setFormData({ currentPassword: "", newPassword: "", confirmPassword: "" })
        }
      }
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Failed to update password")
    } finally {
      setLoading(false)
    }
  }

  return (
    <Box
      sx={{
        display: "grid",
        gridTemplateColumns: { xs: "1fr", lg: "7fr 5fr" },
        gap: 3,
        alignItems: "start",
      }}
    >
      {/* Left: Change Password Form */}
      <motion.div
        initial={prefersReducedMotion ? false : { opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
      >
        <Paper
          elevation={0}
          sx={{
            borderRadius: "16px",
            border: "1px solid #DCE7F5",
            bgcolor: "#FFFFFF",
            overflow: "hidden",
          }}
        >
          <Box
            sx={{
              px: 3,
              py: 2.25,
              bgcolor: "#F8FAFF",
              borderBottom: "1px solid #EEF3FA",
              display: "flex",
              alignItems: "center",
              gap: 1.5,
            }}
          >
            <Box
              sx={{
                width: 38,
                height: 38,
                borderRadius: "10px",
                bgcolor: "#EEF4FF",
                border: "1px solid #D4E2FF",
                color: "#2855FF",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
              }}
            >
              <Lock size={18} strokeWidth={1.85} />
            </Box>
            <Box>
              <Typography sx={{ fontSize: 16.5, fontWeight: 600, color: "#0b1d3a" }}>
                Change password
              </Typography>
              <Typography sx={{ fontSize: 13, color: "#5B6B8A", mt: 0.2 }}>
                {mustChange
                  ? "You are required to change your password before continuing"
                  : "Update your password to keep your account secure"}
              </Typography>
            </Box>
          </Box>

          <Box sx={{ p: 3 }}>
            {mustChange && (
              <Paper
                elevation={0}
                sx={{
                  mb: 3,
                  p: 2,
                  borderRadius: "12px",
                  bgcolor: "#FFFBEB",
                  border: "1px solid #FDE68A",
                  borderLeft: "3px solid #F59E0B",
                  display: "flex",
                  alignItems: "flex-start",
                  gap: 1.5,
                }}
              >
                <AlertCircle size={18} strokeWidth={1.85} color="#B45309" style={{ marginTop: 2, flexShrink: 0 }} />
                <Box>
                  <Typography sx={{ fontSize: 13.5, fontWeight: 600, color: "#92400E" }}>
                    Action required
                  </Typography>
                  <Typography sx={{ fontSize: 13, color: "#B45309", mt: 0.25 }}>
                    For security reasons, please set a new password before accessing your dashboard.
                  </Typography>
                </Box>
              </Paper>
            )}

            <Box component="form" onSubmit={handleSubmit}>
              <Stack spacing={2.5}>
                <Box>
                  <Typography
                    component="label"
                    htmlFor="currentPassword"
                    sx={{ display: "block", fontSize: 12.5, fontWeight: 600, color: "#334155", mb: 0.75 }}
                  >
                    Current password
                  </Typography>
                  <TextField
                    id="currentPassword"
                    fullWidth
                    size="small"
                    type={showCurrent ? "text" : "password"}
                    placeholder="Enter current password"
                    value={formData.currentPassword}
                    onChange={(e) => handleFieldChange("currentPassword", e.target.value)}
                    required
                    slotProps={{
                      input: {
                        endAdornment: (
                          <InputAdornment position="end">
                            <IconButton
                              type="button"
                              size="small"
                              aria-label={showCurrent ? "Hide current password" : "Show current password"}
                              onClick={() => setShowCurrent((prev) => !prev)}
                              sx={{ color: "#64748B", "&:hover": { color: "#2855FF" } }}
                            >
                              {showCurrent ? <EyeOff size={16} /> : <Eye size={16} />}
                            </IconButton>
                          </InputAdornment>
                        ),
                      },
                    }}
                    sx={inputSx}
                  />
                </Box>

                <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "repeat(2, minmax(0, 1fr))" }, gap: 2 }}>
                  <Box>
                    <Typography
                      component="label"
                      htmlFor="newPassword"
                      sx={{ display: "block", fontSize: 12.5, fontWeight: 600, color: "#334155", mb: 0.75 }}
                    >
                      New password
                    </Typography>
                    <TextField
                      id="newPassword"
                      fullWidth
                      size="small"
                      type={showNew ? "text" : "password"}
                      placeholder="Min 6 characters"
                      value={formData.newPassword}
                      onChange={(e) => handleFieldChange("newPassword", e.target.value)}
                      required
                      slotProps={{
                        input: {
                          endAdornment: (
                            <InputAdornment position="end">
                              <IconButton
                                type="button"
                                size="small"
                                aria-label={showNew ? "Hide new password" : "Show new password"}
                                onClick={() => setShowNew((prev) => !prev)}
                                sx={{ color: "#64748B", "&:hover": { color: "#2855FF" } }}
                              >
                                {showNew ? <EyeOff size={16} /> : <Eye size={16} />}
                              </IconButton>
                            </InputAdornment>
                          ),
                        },
                      }}
                      sx={inputSx}
                    />
                  </Box>

                  <Box>
                    <Typography
                      component="label"
                      htmlFor="confirmPassword"
                      sx={{ display: "block", fontSize: 12.5, fontWeight: 600, color: "#334155", mb: 0.75 }}
                    >
                      Confirm new password
                    </Typography>
                    <TextField
                      id="confirmPassword"
                      fullWidth
                      size="small"
                      type={showNew ? "text" : "password"}
                      placeholder="Re-enter new password"
                      value={formData.confirmPassword}
                      onChange={(e) => handleFieldChange("confirmPassword", e.target.value)}
                      required
                      sx={inputSx}
                    />
                  </Box>
                </Box>

                {/* Live Password Checks */}
                <Stack direction="row" spacing={2.5} sx={{ flexWrap: "wrap", rowGap: 1 }}>
                  <Stack direction="row" spacing={0.75} sx={{ alignItems: "center" }}>
                    <CheckCircle2 size={14} strokeWidth={2} color={meetsLength ? "#047857" : "#94A3B8"} />
                    <Typography sx={{ fontSize: 12, fontWeight: 500, color: meetsLength ? "#047857" : "#64748B" }}>
                      At least 6 characters
                    </Typography>
                  </Stack>

                  <Stack direction="row" spacing={0.75} sx={{ alignItems: "center" }}>
                    <CheckCircle2 size={14} strokeWidth={2} color={passwordsMatch ? "#047857" : "#94A3B8"} />
                    <Typography sx={{ fontSize: 12, fontWeight: 500, color: passwordsMatch ? "#047857" : "#64748B" }}>
                      Passwords match
                    </Typography>
                  </Stack>
                </Stack>

                <Box sx={{ pt: 1.5, borderTop: "1px solid #EEF3FA", display: "flex", justifyContent: "flex-end" }}>
                  <MuiButton
                    type="submit"
                    variant="contained"
                    disableElevation
                    disabled={loading}
                    startIcon={<CheckCircle2 size={15} strokeWidth={2} />}
                    sx={{
                      height: 40,
                      px: 2.5,
                      borderRadius: "10px",
                      bgcolor: "#2855FF",
                      color: "#FFFFFF",
                      fontSize: 13.5,
                      fontWeight: 500,
                      textTransform: "none",
                      "&:hover": { bgcolor: "#1E44D9" },
                    }}
                  >
                    {loading ? "Updating..." : "Update Password"}
                  </MuiButton>
                </Box>
              </Stack>
            </Box>
          </Box>
        </Paper>
      </motion.div>

      {/* Right: Account Security Guidance */}
      <motion.div
        initial={prefersReducedMotion ? false : { opacity: 0, x: 24 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.4, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
      >
        <Paper
          elevation={0}
          sx={{
            p: 3,
            borderRadius: "16px",
            border: "1px solid #DCE7F5",
            bgcolor: "#FFFFFF",
          }}
        >
          <Stack direction="row" spacing={1.25} sx={{ alignItems: "center", mb: 2 }}>
            <Box
              sx={{
                width: 34,
                height: 34,
                borderRadius: "9px",
                bgcolor: "#EEF4FF",
                border: "1px solid #D4E2FF",
                color: "#2855FF",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <ShieldCheck size={17} strokeWidth={1.85} />
            </Box>
            <Typography sx={{ fontSize: 15.5, fontWeight: 600, color: "#0b1d3a" }}>
              Password guidelines
            </Typography>
          </Stack>

          <Stack spacing={1.5}>
            {[
              "Use a unique password that you don't reuse across other healthcare or personal accounts.",
              "Combine uppercase letters, numbers, and symbols for stronger protection.",
              "Updating your password signs out inactive sessions across other devices.",
            ].map((tip, idx) => (
              <Stack key={idx} direction="row" spacing={1.25} sx={{ alignItems: "flex-start" }}>
                <Box sx={{ width: 6, height: 6, borderRadius: "9999px", bgcolor: "#2855FF", mt: 0.9, flexShrink: 0 }} />
                <Typography sx={{ fontSize: 13, color: "#475569", lineHeight: 1.55 }}>
                  {tip}
                </Typography>
              </Stack>
            ))}
          </Stack>
        </Paper>
      </motion.div>
    </Box>
  )
}
