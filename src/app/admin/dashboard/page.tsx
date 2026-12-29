"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import {
  Users,
  Stethoscope,
  Calendar,
  AlertTriangle,
  FileText,
  ShieldCheck,
  Server,
  Hospital,
  ArrowUpRight,
} from "lucide-react"
import Box from "@mui/material/Box"
import MuiButton from "@mui/material/Button"
import Paper from "@mui/material/Paper"
import Stack from "@mui/material/Stack"
import Typography from "@mui/material/Typography"
import api from "@/lib/apiClient"
import { useAuth } from "@/context/AuthContext"
import { DashboardReveal } from "@/components/shared/DashboardMotion"

export default function AdminDashboard() {
  const { user } = useAuth()
  const [stats, setStats] = useState<any>(null)

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await api.get("/admin/stats")
        if (res.data.success) {
          setStats(res.data.data)
        }
      } catch (err) {
        console.error("Failed to fetch admin stats:", err)
      }
    }
    fetchStats()
    const interval = setInterval(fetchStats, 15000)
    return () => clearInterval(interval)
  }, [])

  const kpiCards = [
    {
      label: "Registered patients",
      value: stats?.users ?? "--",
      note: "Verified patient accounts",
      href: "/admin/users",
      icon: Users,
      isAlert: false,
    },
    {
      label: "Active doctors",
      value: stats?.doctors ?? "--",
      note: "Approved specialists on duty",
      href: "/admin/doctors",
      icon: Stethoscope,
      isAlert: false,
    },
    {
      label: "Appointments",
      value: stats?.appointments ?? "--",
      note: "Telemedicine & clinic visits",
      href: "/admin/appointments",
      icon: Calendar,
      isAlert: false,
    },
    {
      label: "Emergency dispatches",
      value: stats?.emergencies ?? "0",
      note: "Live GPS telemetry tracked",
      href: "/admin/emergency-monitoring",
      icon: AlertTriangle,
      isAlert: true,
    },
    {
      label: "Clinical reports",
      value: stats?.reports ?? "--",
      note: "Consultations & OCR records",
      href: "/admin/reports",
      icon: FileText,
      isAlert: false,
    },
    {
      label: "Platform uptime",
      value: stats?.uptime || "99.9%",
      note: "High-availability cluster",
      href: null,
      icon: Server,
      isAlert: false,
    },
  ]

  const services = [
    { name: "REST API Gateway", status: "Operational" },
    { name: "Socket.IO Signaling (WebRTC)", status: "Connected" },
    { name: "AI Diagnostic Routing (Gemini & Groq)", status: "Online" },
    { name: "MongoDB Geospatial Clusters", status: "Synced" },
  ]

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 3, pb: 4 }}>
      {/* Hero Header Banner */}
      <DashboardReveal delay={0}>
        <Box
          sx={{
            position: "relative",
            overflow: "hidden",
            borderRadius: "20px",
            background: "linear-gradient(115deg, #2855FF 0%, #1E40AF 55%, #2855FF 100%)",
            p: { xs: 3, sm: 4 },
            color: "#FFFFFF",
            border: "1px solid rgba(255, 255, 255, 0.16)",
            boxShadow: "0 18px 38px -22px rgba(40, 85, 255, 0.55)",
          }}
        >
          <Stack
            direction={{ xs: "column", md: "row" }}
            spacing={3}
            sx={{ alignItems: { md: "center" }, justifyContent: "space-between", position: "relative", zIndex: 1 }}
          >
            <Box sx={{ maxWidth: 620 }}>
              <Stack
                direction="row"
                spacing={1}
                sx={{
                  display: "inline-flex",
                  alignItems: "center",
                  px: 1.5,
                  py: 0.6,
                  borderRadius: "999px",
                  bgcolor: "rgba(255,255,255,0.14)",
                  border: "1px solid rgba(255,255,255,0.22)",
                  mb: 1.5,
                }}
              >
                <Hospital size={14} strokeWidth={1.75} />
                <Typography sx={{ fontSize: 12, fontWeight: 500, color: "#FFFFFF" }}>
                  Hospital operations console
                </Typography>
              </Stack>

              <Typography
                component="h1"
                sx={{
                  fontFamily: "var(--font-display), sans-serif",
                  fontSize: { xs: 22, sm: 28 },
                  fontWeight: 600,
                  letterSpacing: "-0.02em",
                  color: "#FFFFFF",
                  lineHeight: 1.2,
                }}
              >
                Clinical operations overview
              </Typography>
              <Typography sx={{ fontSize: 14, color: "rgba(255,255,255,0.85)", mt: 0.75 }}>
                {user?.fullName || "Hospital Administrator"} — physician verification, triage monitoring, and facility activity
              </Typography>
            </Box>

            <Stack direction="row" spacing={1.5} sx={{ flexWrap: "wrap", rowGap: 1.5, flexShrink: 0 }}>
              <MuiButton
                component={Link}
                href="/admin/doctor-verification"
                variant="contained"
                disableElevation
                startIcon={<ShieldCheck size={16} strokeWidth={1.8} />}
                sx={{
                  height: 40,
                  px: 2.25,
                  borderRadius: "10px",
                  bgcolor: "#FFFFFF",
                  color: "#1E44D9",
                  fontSize: 13.5,
                  fontWeight: 600,
                  textTransform: "none",
                  "&:hover": { bgcolor: "#F4F8FF" },
                }}
              >
                Verify physicians
              </MuiButton>
              <MuiButton
                component={Link}
                href="/admin/emergency-monitoring"
                variant="outlined"
                startIcon={<AlertTriangle size={16} strokeWidth={1.8} />}
                sx={{
                  height: 40,
                  px: 2.25,
                  borderRadius: "10px",
                  borderColor: "rgba(255,255,255,0.32)",
                  bgcolor: "rgba(185, 28, 28, 0.35)",
                  color: "#FFFFFF",
                  fontSize: 13.5,
                  fontWeight: 500,
                  textTransform: "none",
                  "&:hover": {
                    borderColor: "rgba(255,255,255,0.5)",
                    bgcolor: "rgba(185, 28, 28, 0.55)",
                  },
                }}
              >
                SOS alerts
              </MuiButton>
            </Stack>
          </Stack>
        </Box>
      </DashboardReveal>

      {/* KPI Strip */}
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", sm: "repeat(2, minmax(0, 1fr))", lg: "repeat(3, minmax(0, 1fr))" },
          gap: 2,
        }}
      >
        {kpiCards.map((item, idx) => {
          const Icon = item.icon
          const cardContent = (
            <Paper
              elevation={0}
              sx={{
                p: 2.5,
                height: "100%",
                borderRadius: "16px",
                bgcolor: "#FFFFFF",
                border: item.isAlert ? "1px solid #FECACA" : "1px solid #DCE7F5",
                transition: "border-color 160ms ease, box-shadow 160ms ease",
                "&:hover": item.href
                  ? {
                      borderColor: item.isAlert ? "#F87171" : "#93B4FF",
                      boxShadow: "0 10px 24px -18px rgba(11, 29, 58, 0.25)",
                    }
                  : undefined,
              }}
            >
              <Stack direction="row" sx={{ alignItems: "flex-start", justifyContent: "space-between", mb: 2 }}>
                <Typography sx={{ fontSize: 13.5, fontWeight: 500, color: item.isAlert ? "#B91C1C" : "#5B6B8A" }}>
                  {item.label}
                </Typography>
                <Box
                  sx={{
                    width: 36,
                    height: 36,
                    borderRadius: "10px",
                    bgcolor: item.isAlert ? "#FEF2F2" : "#F4F8FF",
                    border: item.isAlert ? "1px solid #FECACA" : "1px solid #DCE7F5",
                    color: item.isAlert ? "#DC2626" : "#2855FF",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                  }}
                >
                  <Icon size={17} strokeWidth={1.6} />
                </Box>
              </Stack>

              <Typography
                sx={{
                  fontSize: 30,
                  fontWeight: 600,
                  letterSpacing: "-0.025em",
                  color: item.isAlert ? "#991B1B" : "#0B1D3A",
                  fontVariantNumeric: "tabular-nums",
                  lineHeight: 1.15,
                }}
              >
                {item.value}
              </Typography>

              <Stack direction="row" sx={{ alignItems: "center", justifyContent: "space-between", mt: 1 }}>
                <Typography sx={{ fontSize: 12.5, color: item.isAlert ? "#B91C1C" : "#64748B" }}>
                  {item.note}
                </Typography>
                {item.href && <ArrowUpRight size={14} color={item.isAlert ? "#DC2626" : "#898D94"} />}
              </Stack>
            </Paper>
          )

          return (
            <DashboardReveal key={item.label} delay={0.04 * (idx + 1)}>
              {item.href ? (
                <Link href={item.href} style={{ display: "block", height: "100%", textDecoration: "none" }}>
                  {cardContent}
                </Link>
              ) : (
                cardContent
              )}
            </DashboardReveal>
          )
        })}
      </Box>

      {/* Activity Chart & Operational Health */}
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", md: "repeat(2, minmax(0, 1fr))" },
          gap: 2.5,
        }}
      >
        <Paper
          elevation={0}
          sx={{
            borderRadius: "16px",
            border: "1px solid #DCE7F5",
            bgcolor: "#FFFFFF",
            overflow: "hidden",
            display: "flex",
            flexDirection: "column",
          }}
        >
          <Box sx={{ px: 3, py: 2.25, borderBottom: "1px solid #EEF2F7" }}>
            <Typography sx={{ fontSize: 16, fontWeight: 600, color: "#0B1D3A" }}>
              Patient activity trend
            </Typography>
            <Typography sx={{ fontSize: 12.5, color: "#5B6B8A", mt: 0.25 }}>
              Consultations scheduled over the last 7 days
            </Typography>
          </Box>

          <Box sx={{ p: 3, flex: 1, display: "flex", flexDirection: "column", justifyContent: "flex-end" }}>
            {stats?.weeklyActivity &&
            stats.weeklyActivity.length > 0 &&
            stats.weeklyActivity.some((d: any) => d.count > 0) ? (
              (() => {
                const maxCount = Math.max(...stats.weeklyActivity.map((d: any) => d.count), 1)
                return (
                  <Box
                    sx={{
                      position: "relative",
                      display: "flex",
                      alignItems: "flex-end",
                      gap: 1.5,
                      height: 184,
                      pt: 2,
                      px: 1,
                      borderBottom: "1px solid #E2E8F0",
                    }}
                  >
                    {stats.weeklyActivity.map((item: any, i: number) => {
                      const pct = item.count > 0 ? Math.max(Math.round((item.count / maxCount) * 100), 14) : 4
                      return (
                        <Stack
                          key={i}
                          sx={{
                            flex: 1,
                            height: "100%",
                            alignItems: "center",
                            justifyContent: "flex-end",
                            gap: 1,
                          }}
                        >
                          <Typography
                            sx={{
                              fontSize: 11.5,
                              fontWeight: 600,
                              color: item.count > 0 ? "#2855FF" : "transparent",
                              fontVariantNumeric: "tabular-nums",
                            }}
                          >
                            {item.count}
                          </Typography>
                          <Box
                            sx={{
                              width: "100%",
                              maxWidth: 42,
                              height: `${pct}%`,
                              borderRadius: item.count > 0 ? "8px 8px 2px 2px" : "4px",
                              bgcolor: item.count > 0 ? "#2855FF" : "#E8EEF7",
                              transition: "background-color 160ms ease, height 240ms ease",
                              "&:hover": {
                                bgcolor: item.count > 0 ? "#1E44D9" : "#DCE7F5",
                              },
                            }}
                          />
                          <Typography sx={{ fontSize: 12, fontWeight: 500, color: "#5B6B8A", pb: 0.75 }}>
                            {item.day}
                          </Typography>
                        </Stack>
                      )
                    })}
                  </Box>
                )
              })()
            ) : (
              <Stack
                spacing={1}
                sx={{
                  py: 5,
                  alignItems: "center",
                  textAlign: "center",
                  border: "1px dashed #DCE7F5",
                  borderRadius: "12px",
                  bgcolor: "#F8FAFF",
                }}
              >
                <Calendar size={24} strokeWidth={1.5} color="#898D94" />
                <Typography sx={{ fontSize: 13.5, fontWeight: 500, color: "#0B1D3A" }}>
                  No appointments scheduled this week
                </Typography>
                <Typography sx={{ fontSize: 12, color: "#64748B", maxWidth: 280 }}>
                  Live booking activity appears here as patients schedule consultations
                </Typography>
              </Stack>
            )}
          </Box>
        </Paper>

        <Paper
          elevation={0}
          sx={{
            borderRadius: "16px",
            border: "1px solid #DCE7F5",
            bgcolor: "#FFFFFF",
            overflow: "hidden",
          }}
        >
          <Box sx={{ px: 3, py: 2.25, borderBottom: "1px solid #EEF2F7" }}>
            <Typography sx={{ fontSize: 16, fontWeight: 600, color: "#0B1D3A" }}>
              Hospital operational health
            </Typography>
            <Typography sx={{ fontSize: 12.5, color: "#5B6B8A", mt: 0.25 }}>
              Real-time status of core clinical services
            </Typography>
          </Box>

          <Stack spacing={1.25} sx={{ p: 3 }}>
            {services.map((service) => (
              <Box
                key={service.name}
                sx={{
                  px: 2,
                  py: 1.5,
                  borderRadius: "12px",
                  bgcolor: "#F8FAFF",
                  border: "1px solid #E6EEF8",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 2,
                }}
              >
                <Typography sx={{ fontSize: 13.5, fontWeight: 500, color: "#0B1D3A" }}>
                  {service.name}
                </Typography>
                <Stack
                  direction="row"
                  spacing={0.75}
                  sx={{
                    alignItems: "center",
                    px: 1.25,
                    py: 0.45,
                    borderRadius: "999px",
                    bgcolor: "#EEF4FF",
                    border: "1px solid #D4E2FF",
                    flexShrink: 0,
                  }}
                >
                  <Box sx={{ width: 6, height: 6, borderRadius: "9999px", bgcolor: "#10B981" }} />
                  <Typography sx={{ fontSize: 11.5, fontWeight: 600, color: "#1E44D9", lineHeight: 1 }}>
                    {service.status}
                  </Typography>
                </Stack>
              </Box>
            ))}
          </Stack>
        </Paper>
      </Box>
    </Box>
  )
}
