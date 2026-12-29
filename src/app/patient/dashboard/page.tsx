"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Modal } from "@/components/ui/modal"
import {
  Activity,
  Calendar,
  AlertTriangle,
  FileText,
  Stethoscope,
  ArrowUpRight,
  ChevronRight,
  Plus,
  ShieldAlert,
  UserCheck,
} from "lucide-react"
import Link from "next/link"
import Box from "@mui/material/Box"
import Divider from "@mui/material/Divider"
import InputAdornment from "@mui/material/InputAdornment"
import List from "@mui/material/List"
import ListItemButton from "@mui/material/ListItemButton"
import ListItemIcon from "@mui/material/ListItemIcon"
import ListItemText from "@mui/material/ListItemText"
import MuiButton from "@mui/material/Button"
import Paper from "@mui/material/Paper"
import Stack from "@mui/material/Stack"
import TextField from "@mui/material/TextField"
import Typography from "@mui/material/Typography"
import api from "@/lib/apiClient"
import { toast } from "react-hot-toast"
import { useAuth } from "@/context/AuthContext"
import { formatDoctorName } from "@/lib/utils"
import { DashboardReveal } from "@/components/shared/DashboardMotion"

export default function PatientDashboard() {
  const { user: authUser } = useAuth()
  const [user, setUser] = useState<any>(authUser)
  const [appointments, setAppointments] = useState<any[]>([])
  const [reminders, setReminders] = useState<any[]>([])
  const [reports, setReports] = useState<any[]>([])
  const [notifications, setNotifications] = useState<any[]>([])
  const [latestVitals, setLatestVitals] = useState<any>(null)
  const [isManualModalOpen, setIsManualModalOpen] = useState(false)
  const [isSubmittingManual, setIsSubmittingManual] = useState(false)

  const [manualForm, setManualForm] = useState({
    heartRate: "",
    systolicBP: "",
    diastolicBP: "",
    temperature: "",
    oxygenLevel: "",
    weight: "",
    bloodSugar: "",
  })

  useEffect(() => {
    if (authUser) {
      setUser(authUser)
    }
  }, [authUser])

  const fetchDashboardData = async () => {
    try {
      if (!user && typeof window !== "undefined") {
        const activeStorage = localStorage.getItem("token") ? localStorage : sessionStorage
        const storedUser = activeStorage.getItem("user")
        if (storedUser) {
          const parsedUser = JSON.parse(storedUser)
          setUser(parsedUser.user || parsedUser)
        }
      }

      const [apptsRes, remsRes, repsRes, notifsRes, vitalsRes] = await Promise.allSettled([
        api.get("/appointments/patient"),
        api.get("/medicines/patient"),
        api.get("/reports/patient"),
        api.get("/notifications"),
        api.get("/patient/vitals/latest"),
      ])

      if (apptsRes.status === "fulfilled" && apptsRes.value.data.success) {
        setAppointments(
          apptsRes.value.data.data.sort(
            (a: any, b: any) => new Date(b.date).getTime() - new Date(a.date).getTime()
          )
        )
      }
      if (remsRes.status === "fulfilled" && remsRes.value.data.success) {
        setReminders(
          remsRes.value.data.data.sort(
            (a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
          )
        )
      }
      if (repsRes.status === "fulfilled" && repsRes.value.data.success) {
        setReports(
          repsRes.value.data.data.sort(
            (a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
          )
        )
      }
      if (notifsRes.status === "fulfilled" && notifsRes.value.data.success) {
        setNotifications(
          notifsRes.value.data.data.sort(
            (a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
          )
        )
      }
      if (vitalsRes.status === "fulfilled" && vitalsRes.value.data.success) {
        setLatestVitals(vitalsRes.value.data.data)
      }
    } catch (error) {
      console.error("Failed to fetch patient dashboard data", error)
    }
  }

  useEffect(() => {
    fetchDashboardData()

    const handleCancelledEvent = () => {
      fetchDashboardData()
    }
    window.addEventListener("appointmentCancelled", handleCancelledEvent)

    const interval = setInterval(fetchDashboardData, 20000)
    return () => {
      clearInterval(interval)
      window.removeEventListener("appointmentCancelled", handleCancelledEvent)
    }
  }, [])

  const handleManualSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmittingManual(true)
    try {
      const payload = {
        heartRate: manualForm.heartRate ? Number(manualForm.heartRate) : undefined,
        systolicBP: manualForm.systolicBP ? Number(manualForm.systolicBP) : undefined,
        diastolicBP: manualForm.diastolicBP ? Number(manualForm.diastolicBP) : undefined,
        temperature: manualForm.temperature ? Number(manualForm.temperature) : undefined,
        oxygenLevel: manualForm.oxygenLevel ? Number(manualForm.oxygenLevel) : undefined,
        weight: manualForm.weight ? Number(manualForm.weight) : undefined,
        bloodSugar: manualForm.bloodSugar ? Number(manualForm.bloodSugar) : undefined,
        source: "manual",
        recordedAt: new Date(),
      }

      const res = await api.post("/patient/vitals", payload)
      if (res.data.success) {
        toast.success("Health vitals recorded successfully!")
        setLatestVitals(res.data.data)
        setIsManualModalOpen(false)
        setManualForm({
          heartRate: "",
          systolicBP: "",
          diastolicBP: "",
          temperature: "",
          oxygenLevel: "",
          weight: "",
          bloodSugar: "",
        })
        fetchDashboardData()
      }
    } catch (error: any) {
      console.error("Failed to record vitals:", error)
      toast.error(error.response?.data?.message || "Failed to record vitals")
    } finally {
      setIsSubmittingManual(false)
    }
  }

  const upcomingAppointments = appointments.filter(
    (a) =>
      a.status === "Upcoming" ||
      a.status === "scheduled" ||
      a.status === "Scheduled" ||
      a.status === "confirmed"
  )

  const currentUser = user || authUser || {}
  const patientDisplayName = currentUser.fullName || currentUser.firstName || "Patient"

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 2.5 }}>
      {/* Hero Welcome Banner */}
      <DashboardReveal delay={0}>
        <div className="relative overflow-hidden rounded-3xl bg-linear-to-r from-[#2855FF] via-[#1E40AF] to-[#2855FF] p-6 sm:p-8 text-white shadow-xl border border-blue-400/30">
          <div className="absolute right-0 top-0 -mt-12 -mr-12 w-96 h-96 bg-white/10 rounded-full blur-3xl pointer-events-none"></div>
          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 border border-white/25 text-white text-xs font-semibold uppercase tracking-wider">
                <Activity className="w-3.5 h-3.5 text-white" />
                Patient Health Portal
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
                Welcome back, {String(patientDisplayName || "Patient")}
              </h1>
              <p className="text-blue-100 text-sm max-w-xl">
                Health Overview: <span className="text-white font-semibold">Vitals &amp; Checkups</span> • Consultations, medicine schedule, and clinical reports
              </p>
            </div>
            <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5 shrink-0">
              <Button
                type="button"
                onClick={() => setIsManualModalOpen(true)}
                className="bg-white hover:bg-[#f5f5f5] text-[#1E44D9] font-bold px-4 h-10 rounded-xl shadow-lg shadow-black/15 transition-all whitespace-nowrap"
              >
                <Plus className="w-4 h-4 mr-1.5" /> Log vitals
              </Button>
              <Link href="/patient/symptom-checker">
                <Button variant="outline" className="border-white/30 bg-white/10 hover:bg-white/20 text-white font-medium px-3.5 h-10 rounded-xl transition-all whitespace-nowrap">
                  <Activity className="w-4 h-4 mr-1.5" /> Symptom checker
                </Button>
              </Link>
              <Link href="/patient/emergency">
                <Button variant="outline" className="border-red-300/40 bg-red-500/20 hover:bg-red-500/30 text-white font-medium px-3.5 h-10 rounded-xl transition-all whitespace-nowrap">
                  <AlertTriangle className="w-4 h-4 mr-1.5" /> Emergency SOS
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </DashboardReveal>

      {/* Unified 4-Column Vitals & Visits Strip */}
      <DashboardReveal delay={0.05}>
        <Paper
          elevation={0}
          sx={{
            borderRadius: "16px",
            border: "1px solid #E5E5E5",
            bgcolor: "#FFFFFF",
            overflow: "hidden",
            display: "grid",
            gridTemplateColumns: { xs: "1fr", sm: "repeat(2, 1fr)", lg: "repeat(4, 1fr)" },
          }}
        >
          {/* Heart Rate */}
          <Box
            sx={{
              p: 2.5,
              borderBottom: { xs: "1px solid #EEF3FA", lg: "none" },
              borderRight: { sm: "1px solid #EEF3FA" },
            }}
          >
            <Typography sx={{ fontSize: "12px", fontWeight: 500, color: "#6b6b6b", mb: 1 }}>
              Resting heart rate
            </Typography>
            <Typography
              sx={{
                fontSize: "28px",
                fontWeight: 600,
                color: "#0B1D3A",
                lineHeight: 1.15,
                fontVariantNumeric: "tabular-nums",
              }}
            >
              {latestVitals?.heartRate ? `${latestVitals.heartRate}` : "--"}
              <Box component="span" sx={{ fontSize: "12px", fontWeight: 500, color: "#64748B", ml: 0.75 }}>
                bpm
              </Box>
            </Typography>
            <Stack direction="row" spacing={0.75} sx={{ alignItems: "center", mt: 1 }}>
              <Box
                sx={{
                  width: 6,
                  height: 6,
                  borderRadius: "999px",
                  bgcolor: latestVitals?.heartRate && (latestVitals.heartRate < 60 || latestVitals.heartRate > 100) ? "#D97706" : "#2855FF",
                }}
              />
              <Typography sx={{ fontSize: "12px", color: "#64748B" }}>
                {latestVitals?.heartRate
                  ? latestVitals.heartRate >= 60 && latestVitals.heartRate <= 100
                    ? "Normal resting pulse"
                    : "Outside 60–100 bpm"
                  : "No records yet"}
              </Typography>
            </Stack>
          </Box>

          {/* Blood Pressure */}
          <Box
            sx={{
              p: 2.5,
              borderBottom: { xs: "1px solid #EEF3FA", lg: "none" },
              borderRight: { lg: "1px solid #EEF3FA" },
            }}
          >
            <Typography sx={{ fontSize: "12px", fontWeight: 500, color: "#6b6b6b", mb: 1 }}>
              Blood pressure
            </Typography>
            <Typography
              sx={{
                fontSize: "28px",
                fontWeight: 600,
                color: "#0B1D3A",
                lineHeight: 1.15,
                fontVariantNumeric: "tabular-nums",
              }}
            >
              {latestVitals?.systolicBP && latestVitals?.diastolicBP
                ? `${latestVitals.systolicBP}/${latestVitals.diastolicBP}`
                : "--"}
              <Box component="span" sx={{ fontSize: "12px", fontWeight: 500, color: "#64748B", ml: 0.75 }}>
                mmHg
              </Box>
            </Typography>
            <Stack direction="row" spacing={0.75} sx={{ alignItems: "center", mt: 1 }}>
              <Box
                sx={{
                  width: 6,
                  height: 6,
                  borderRadius: "999px",
                  bgcolor: latestVitals?.systolicBP && latestVitals.systolicBP > 125 ? "#D97706" : "#2855FF",
                }}
              />
              <Typography sx={{ fontSize: "12px", color: "#64748B" }}>
                {latestVitals?.systolicBP
                  ? latestVitals.systolicBP <= 125
                    ? "Optimal pressure"
                    : "Elevated systolic"
                  : "Regular checks recommended"}
              </Typography>
            </Stack>
          </Box>

          {/* Blood Oxygen */}
          <Box
            sx={{
              p: 2.5,
              borderBottom: { xs: "1px solid #EEF3FA", sm: "none" },
              borderRight: { sm: "1px solid #EEF3FA" },
            }}
          >
            <Typography sx={{ fontSize: "12px", fontWeight: 500, color: "#6b6b6b", mb: 1 }}>
              Blood oxygen (SpO2)
            </Typography>
            <Typography
              sx={{
                fontSize: "28px",
                fontWeight: 600,
                color: "#0B1D3A",
                lineHeight: 1.15,
                fontVariantNumeric: "tabular-nums",
              }}
            >
              {latestVitals?.oxygenLevel ? `${latestVitals.oxygenLevel}` : "--"}
              <Box component="span" sx={{ fontSize: "12px", fontWeight: 500, color: "#64748B", ml: 0.75 }}>
                %
              </Box>
            </Typography>
            <Stack direction="row" spacing={0.75} sx={{ alignItems: "center", mt: 1 }}>
              <Box
                sx={{
                  width: 6,
                  height: 6,
                  borderRadius: "999px",
                  bgcolor: latestVitals?.oxygenLevel && latestVitals.oxygenLevel < 95 ? "#D97706" : "#2855FF",
                }}
              />
              <Typography sx={{ fontSize: "12px", color: "#64748B" }}>
                {latestVitals?.oxygenLevel
                  ? latestVitals.oxygenLevel >= 95
                    ? "Healthy oxygenation"
                    : "Low oxygenation"
                  : "Pulse oximeter"}
              </Typography>
            </Stack>
          </Box>

          {/* Upcoming Visits */}
          <Link href="/patient/appointments" className="block group">
            <Box
              sx={{
                p: 2.5,
                height: "100%",
                transition: "background-color 160ms ease",
                "&:hover": { bgcolor: "#FFFFFF" },
              }}
            >
              <Typography sx={{ fontSize: "12px", fontWeight: 500, color: "#6b6b6b", mb: 1 }}>
                Upcoming visits
              </Typography>
              <Typography
                sx={{
                  fontSize: "28px",
                  fontWeight: 600,
                  color: "#0B1D3A",
                  lineHeight: 1.15,
                  fontVariantNumeric: "tabular-nums",
                }}
              >
                {upcomingAppointments.length}
              </Typography>
              <Typography sx={{ fontSize: "12px", fontWeight: 500, color: "#2855FF", mt: 1 }}>
                {upcomingAppointments.length > 0
                  ? `Next: ${new Date(upcomingAppointments[0].date).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                    })}`
                  : "Schedule a consultation →"}
              </Typography>
            </Box>
          </Link>
        </Paper>
      </DashboardReveal>

      {/* Main Asymmetric Workspace (7 / 5) */}
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", lg: "7fr 5fr" },
          gap: 2.5,
          alignItems: "start",
        }}
      >
        {/* Left Column: Upcoming Consultations + Clinical Reports */}
        <Stack spacing={2.5}>
          {/* Upcoming Consultations */}
          <Paper
            elevation={0}
            sx={{
              borderRadius: "16px",
              border: "1px solid #E5E5E5",
              bgcolor: "#FFFFFF",
              p: 2.5,
            }}
          >
            <Stack direction="row" sx={{ alignItems: "center", justifyContent: "space-between", mb: 2 }}>
              <Typography
                component="h2"
                sx={{
                  fontFamily: "var(--font-display), sans-serif",
                  fontSize: "15px",
                  fontWeight: 600,
                  color: "#0B1D3A",
                }}
              >
                Upcoming consultations
              </Typography>
              <Link
                href="/patient/appointments"
                className="text-xs font-medium text-[#1E44D9] hover:underline inline-flex items-center gap-0.5"
              >
                View all <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </Stack>

            {upcomingAppointments.length === 0 ? (
              <Stack
                direction={{ xs: "column", sm: "row" }}
                spacing={2}
                sx={{
                  p: 2,
                  borderRadius: "10px",
                  bgcolor: "#FFFFFF",
                  border: "1px solid #EEF3FA",
                  alignItems: { sm: "center" },
                  justifyContent: "space-between",
                }}
              >
                <Stack direction="row" spacing={1.5} sx={{ alignItems: "center" }}>
                  <Calendar className="w-4 h-4 text-[#64748B] shrink-0" />
                  <Typography sx={{ fontSize: "13px", color: "#6b6b6b" }}>
                    No upcoming consultations scheduled
                  </Typography>
                </Stack>
                <Link href="/patient/doctor-recommendation">
                  <Button size="sm" variant="outline" className="text-xs h-8 rounded-lg shrink-0">
                    Find a doctor
                  </Button>
                </Link>
              </Stack>
            ) : (
              <Stack spacing={1}>
                {upcomingAppointments.slice(0, 4).map((appt) => (
                  <Box
                    key={appt._id}
                    sx={{
                      p: 1.5,
                      borderRadius: "10px",
                      bgcolor: "#FFFFFF",
                      border: "1px solid #EEF3FA",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: 1.5,
                    }}
                  >
                    <Stack direction="row" spacing={1.5} sx={{ alignItems: "center", minWidth: 0 }}>
                      <Box
                        sx={{
                          width: 34,
                          height: 34,
                          borderRadius: "8px",
                          bgcolor: "#ececec",
                          color: "#2855FF",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          flexShrink: 0,
                        }}
                      >
                        <Stethoscope className="w-4 h-4" />
                      </Box>
                      <Box sx={{ minWidth: 0 }}>
                        <Typography sx={{ fontSize: "13.5px", fontWeight: 500, color: "#0B1D3A" }} noWrap>
                          {appt.doctor?.fullName
                            ? formatDoctorName(appt.doctor.fullName)
                            : "Doctor Consultation"}
                        </Typography>
                        <Typography sx={{ fontSize: "12px", color: "#6b6b6b" }} noWrap>
                          {appt.doctor?.specialization || "Specialist"} • {appt.time}
                        </Typography>
                      </Box>
                    </Stack>
                    <Typography
                      sx={{
                        fontSize: "12px",
                        fontWeight: 500,
                        color: "#2855FF",
                        fontVariantNumeric: "tabular-nums",
                        flexShrink: 0,
                      }}
                    >
                      {new Date(appt.date).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                      })}
                    </Typography>
                  </Box>
                ))}
              </Stack>
            )}
          </Paper>

          {/* Clinical Reports */}
          <Paper
            elevation={0}
            sx={{
              borderRadius: "16px",
              border: "1px solid #E5E5E5",
              bgcolor: "#FFFFFF",
              p: 2.5,
            }}
          >
            <Stack direction="row" sx={{ alignItems: "center", justifyContent: "space-between", mb: 2 }}>
              <Typography
                component="h2"
                sx={{
                  fontFamily: "var(--font-display), sans-serif",
                  fontSize: "15px",
                  fontWeight: 600,
                  color: "#0B1D3A",
                }}
              >
                Clinical reports
              </Typography>
              <Link
                href="/patient/reports"
                className="text-xs font-medium text-[#1E44D9] hover:underline inline-flex items-center gap-0.5"
              >
                View all <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </Stack>

            {reports.length === 0 ? (
              <Box
                sx={{
                  p: 2,
                  borderRadius: "10px",
                  bgcolor: "#FFFFFF",
                  border: "1px solid #EEF3FA",
                  textAlign: "center",
                }}
              >
                <Typography sx={{ fontSize: "13px", color: "#6b6b6b" }}>
                  No physician-approved reports issued yet
                </Typography>
              </Box>
            ) : (
              <Stack spacing={1}>
                {reports.slice(0, 3).map((report) => (
                  <Link
                    key={report._id}
                    href="/patient/reports"
                    className="dash-row block p-3 rounded-[10px] bg-[#FFFFFF] border border-[#EEF3FA] hover:border-[#2855FF]"
                  >
                    <Stack direction="row" sx={{ alignItems: "center", justifyContent: "space-between", gap: 1 }}>
                      <Typography sx={{ fontSize: "13.5px", fontWeight: 500, color: "#0B1D3A" }} noWrap>
                        {report.diagnosis || "Consultation Report"}
                      </Typography>
                      <ArrowUpRight className="w-4 h-4 text-[#64748B] shrink-0" />
                    </Stack>
                    <Typography sx={{ fontSize: "12px", color: "#6b6b6b", mt: 0.25 }}>
                      {report.doctor?.fullName
                        ? formatDoctorName(report.doctor.fullName)
                        : "Attending Physician"}{" "}
                      • {new Date(report.createdAt).toLocaleDateString()}
                    </Typography>
                  </Link>
                ))}
              </Stack>
            )}
          </Paper>
        </Stack>

        {/* Right Column: Medicine Schedule, Quick Tools & Recent Notifications */}
        <Stack spacing={2.5}>
          {/* Medicine Schedule */}
          <Paper
            elevation={0}
            sx={{
              borderRadius: "16px",
              border: "1px solid #E5E5E5",
              bgcolor: "#FFFFFF",
              p: 2.5,
            }}
          >
            <Stack direction="row" sx={{ alignItems: "center", justifyContent: "space-between", mb: 2 }}>
              <Typography
                component="h2"
                sx={{
                  fontFamily: "var(--font-display), sans-serif",
                  fontSize: "15px",
                  fontWeight: 600,
                  color: "#0B1D3A",
                }}
              >
                Medicine schedule
              </Typography>
              <Link
                href="/patient/reminders"
                className="text-xs font-medium text-[#1E44D9] hover:underline"
              >
                Manage
              </Link>
            </Stack>

            {reminders.length === 0 ? (
              <Stack
                direction="row"
                sx={{
                  p: 2,
                  borderRadius: "10px",
                  bgcolor: "#FFFFFF",
                  border: "1px solid #EEF3FA",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 1.5,
                }}
              >
                <Typography sx={{ fontSize: "13px", color: "#6b6b6b" }}>
                  No active reminders
                </Typography>
                <Link href="/patient/reminders">
                  <Button size="sm" variant="outline" className="text-xs h-8 rounded-lg">
                    Add reminder
                  </Button>
                </Link>
              </Stack>
            ) : (
              <Stack spacing={1}>
                {reminders.slice(0, 3).map((rem) => {
                  const rawName = String(rem.medicineName || rem.name || "").trim();
                  const formattedName = rawName
                    ? rawName.charAt(0).toUpperCase() + rawName.slice(1)
                    : "Medication";
                  const scheduleDetails = [rem.dosage, rem.frequency, rem.instructions]
                    .map((val) => (typeof val === "string" ? val.trim() : ""))
                    .filter(Boolean)
                    .join(" • ");
                  return (
                    <Box
                      key={rem._id}
                      sx={{
                        p: 1.5,
                        borderRadius: "10px",
                        bgcolor: "#FFFFFF",
                        border: "1px solid #EEF3FA",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: 1.5,
                      }}
                    >
                      <Box sx={{ minWidth: 0 }}>
                        <Typography sx={{ fontSize: "13.5px", fontWeight: 500, color: "#0B1D3A" }} noWrap>
                          {formattedName}
                        </Typography>
                        {scheduleDetails && (
                          <Typography sx={{ fontSize: "12px", color: "#6b6b6b" }} noWrap>
                            {scheduleDetails}
                          </Typography>
                        )}
                      </Box>
                      <Typography
                        sx={{
                          fontSize: "12px",
                          fontWeight: 600,
                          color: "#2855FF",
                          fontVariantNumeric: "tabular-nums",
                          flexShrink: 0,
                        }}
                      >
                        {rem.time || "Daily"}
                      </Typography>
                    </Box>
                  );
                })}
              </Stack>
            )}
          </Paper>

          {/* Clinical Tools List */}
          <Paper
            elevation={0}
            sx={{
              borderRadius: "16px",
              border: "1px solid #E5E5E5",
              bgcolor: "#FFFFFF",
              overflow: "hidden",
            }}
          >
            <Box sx={{ px: 2.5, pt: 2, pb: 1.25 }}>
              <Typography
                component="h2"
                sx={{
                  fontFamily: "var(--font-display), sans-serif",
                  fontSize: "15px",
                  fontWeight: 600,
                  color: "#0B1D3A",
                }}
              >
                Clinical tools
              </Typography>
            </Box>
            <Divider sx={{ borderColor: "#EEF3FA" }} />
            <List disablePadding sx={{ p: 1 }}>
              {[
                { label: "Symptom checker", href: "/patient/symptom-checker", icon: Activity, emergency: false },
                { label: "Scan prescription", href: "/patient/prescription-ocr", icon: FileText, emergency: false },
                { label: "Find specialists", href: "/patient/doctor-recommendation", icon: UserCheck, emergency: false },
                { label: "Emergency SOS", href: "/patient/emergency", icon: ShieldAlert, emergency: true },
              ].map((tool) => {
                const Icon = tool.icon;
                return (
                  <ListItemButton
                    key={tool.href}
                    component={Link}
                    href={tool.href}
                    sx={{
                      borderRadius: "10px",
                      px: 1.5,
                      py: 1,
                      gap: 1.25,
                      "&:hover": {
                        bgcolor: tool.emergency ? "#FFF5F5" : "#f5f5f5",
                      },
                    }}
                  >
                    <ListItemIcon sx={{ minWidth: 24, color: tool.emergency ? "#B81D1D" : "#6b6b6b" }}>
                      <Icon size={16} strokeWidth={1.6} />
                    </ListItemIcon>
                    <ListItemText
                      primary={tool.label}
                      slotProps={{
                        primary: {
                          sx: {
                            fontSize: "13.5px",
                            fontWeight: 500,
                            color: tool.emergency ? "#B81D1D" : "#0B1D3A",
                          },
                        },
                      }}
                      sx={{ my: 0 }}
                    />
                    <ArrowUpRight className="w-3.5 h-3.5 text-[#898D94]" />
                  </ListItemButton>
                );
              })}
            </List>
          </Paper>

          {/* Recent Notifications */}
          <Paper
            elevation={0}
            sx={{
              borderRadius: "16px",
              border: "1px solid #E5E5E5",
              bgcolor: "#FFFFFF",
              p: 2.5,
            }}
          >
            <Stack direction="row" sx={{ alignItems: "center", justifyContent: "space-between", mb: 1.5 }}>
              <Typography
                component="h2"
                sx={{
                  fontFamily: "var(--font-display), sans-serif",
                  fontSize: "15px",
                  fontWeight: 600,
                  color: "#0B1D3A",
                }}
              >
                Recent notifications
              </Typography>
              <Link
                href="/patient/notifications"
                className="text-xs font-medium text-[#1E44D9] hover:underline"
              >
                View all
              </Link>
            </Stack>

            {notifications && notifications.slice(0, 3).length > 0 ? (
              <Stack spacing={1}>
                {notifications.slice(0, 3).map((notif) => (
                  <Box
                    key={notif._id}
                    sx={{
                      p: 1.5,
                      borderRadius: "10px",
                      bgcolor: "#FFFFFF",
                      border: "1px solid #EEF3FA",
                    }}
                  >
                    <Stack direction="row" sx={{ alignItems: "center", justifyContent: "space-between", gap: 1 }}>
                      <Typography sx={{ fontSize: "13px", fontWeight: 500, color: "#0B1D3A" }} noWrap>
                        {notif.title}
                      </Typography>
                      <Typography sx={{ fontSize: "11px", color: "#64748B", fontVariantNumeric: "tabular-nums", flexShrink: 0 }}>
                        {new Date(notif.createdAt).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </Typography>
                    </Stack>
                    <Typography sx={{ fontSize: "12px", color: "#6b6b6b", mt: 0.25 }} noWrap>
                      {notif.message}
                    </Typography>
                  </Box>
                ))}
              </Stack>
            ) : (
              <Typography sx={{ fontSize: "12.5px", color: "#64748B", textAlign: "center", py: 1.5 }}>
                No recent alerts
              </Typography>
            )}
          </Paper>
        </Stack>
      </Box>

      {/* Manual Vitals Modal */}
      <Modal
        isOpen={isManualModalOpen}
        onClose={() => setIsManualModalOpen(false)}
        title="Log vitals"
      >
        <Box component="form" onSubmit={handleManualSubmit} sx={{ display: "flex", flexDirection: "column", gap: 2.5 }}>
          <Typography sx={{ fontSize: "13px", color: "#6b6b6b", lineHeight: 1.5 }}>
            Values update your health overview and consultation context.
          </Typography>

          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "1fr", sm: "repeat(2, 1fr)" },
              gap: 2,
              "& input[type=number]::-webkit-outer-spin-button, & input[type=number]::-webkit-inner-spin-button": {
                WebkitAppearance: "none",
                margin: 0,
              },
              "& input[type=number]": {
                MozAppearance: "textfield",
              },
            }}
          >
            {[
              { key: "heartRate", label: "Heart rate", unit: "bpm", placeholder: "72" },
              { key: "oxygenLevel", label: "Blood oxygen", unit: "%", placeholder: "98", min: 0, max: 100 },
              { key: "systolicBP", label: "Systolic BP", unit: "mmHg", placeholder: "120" },
              { key: "diastolicBP", label: "Diastolic BP", unit: "mmHg", placeholder: "80" },
            ].map((field) => (
              <Box key={field.key}>
                <Typography
                  component="label"
                  sx={{ display: "block", fontSize: "12.5px", fontWeight: 500, color: "#0B1D3A", mb: 0.75 }}
                >
                  {field.label}
                </Typography>
                <TextField
                  fullWidth
                  size="small"
                  type="number"
                  placeholder={field.placeholder}
                  value={manualForm[field.key as keyof typeof manualForm]}
                  onChange={(e) => setManualForm({ ...manualForm, [field.key]: e.target.value })}
                  slotProps={{
                    htmlInput: {
                      inputMode: "decimal",
                      min: field.min,
                      max: field.max,
                    },
                    input: {
                      endAdornment: (
                        <InputAdornment position="end">
                          <Typography sx={{ fontSize: "12px", fontWeight: 500, color: "#64748B" }}>
                            {field.unit}
                          </Typography>
                        </InputAdornment>
                      ),
                    },
                  }}
                  sx={{
                    "& .MuiOutlinedInput-root": {
                      borderRadius: "10px",
                      bgcolor: "#FFFFFF",
                      fontSize: "14px",
                      fontVariantNumeric: "tabular-nums",
                      color: "#0B1D3A",
                      "& fieldset": { borderColor: "#E5E5E5" },
                      "&:hover fieldset": { borderColor: "#94B3E8" },
                      "&.Mui-focused": { bgcolor: "#FFFFFF" },
                      "&.Mui-focused fieldset": { borderColor: "#2855FF", borderWidth: "1.5px" },
                    },
                  }}
                />
              </Box>
            ))}
          </Box>

          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "1fr", sm: "repeat(3, 1fr)" },
              gap: 2,
              "& input[type=number]::-webkit-outer-spin-button, & input[type=number]::-webkit-inner-spin-button": {
                WebkitAppearance: "none",
                margin: 0,
              },
              "& input[type=number]": {
                MozAppearance: "textfield",
              },
            }}
          >
            {[
              { key: "temperature", label: "Temperature", unit: "°F", placeholder: "98.6", step: "0.1" },
              { key: "weight", label: "Weight", unit: "kg", placeholder: "70", step: "0.1" },
              { key: "bloodSugar", label: "Blood sugar", unit: "mg/dL", placeholder: "90" },
            ].map((field) => (
              <Box key={field.key}>
                <Typography
                  component="label"
                  sx={{ display: "block", fontSize: "12.5px", fontWeight: 500, color: "#0B1D3A", mb: 0.75 }}
                >
                  {field.label}
                </Typography>
                <TextField
                  fullWidth
                  size="small"
                  type="number"
                  placeholder={field.placeholder}
                  value={manualForm[field.key as keyof typeof manualForm]}
                  onChange={(e) => setManualForm({ ...manualForm, [field.key]: e.target.value })}
                  slotProps={{
                    htmlInput: {
                      inputMode: "decimal",
                      step: field.step,
                    },
                    input: {
                      endAdornment: (
                        <InputAdornment position="end">
                          <Typography sx={{ fontSize: "11.5px", fontWeight: 500, color: "#64748B" }}>
                            {field.unit}
                          </Typography>
                        </InputAdornment>
                      ),
                    },
                  }}
                  sx={{
                    "& .MuiOutlinedInput-root": {
                      borderRadius: "10px",
                      bgcolor: "#FFFFFF",
                      fontSize: "14px",
                      fontVariantNumeric: "tabular-nums",
                      color: "#0B1D3A",
                      "& fieldset": { borderColor: "#E5E5E5" },
                      "&:hover fieldset": { borderColor: "#94B3E8" },
                      "&.Mui-focused": { bgcolor: "#FFFFFF" },
                      "&.Mui-focused fieldset": { borderColor: "#2855FF", borderWidth: "1.5px" },
                    },
                  }}
                />
              </Box>
            ))}
          </Box>

          <Divider sx={{ borderColor: "#EEF3FA" }} />

          <Stack direction="row" spacing={1.25} sx={{ justifyContent: "flex-end" }}>
            <MuiButton
              type="button"
              variant="outlined"
              onClick={() => setIsManualModalOpen(false)}
              sx={{
                borderRadius: "10px",
                px: 2.25,
                py: 0.85,
                fontSize: "13px",
                fontWeight: 500,
                textTransform: "none",
                color: "#0B1D3A",
                borderColor: "#E5E5E5",
                "&:hover": { borderColor: "#2855FF", bgcolor: "#FFFFFF" },
              }}
            >
              Cancel
            </MuiButton>
            <MuiButton
              type="submit"
              variant="contained"
              disableElevation
              disabled={isSubmittingManual}
              sx={{
                borderRadius: "10px",
                px: 2.75,
                py: 0.85,
                fontSize: "13px",
                fontWeight: 500,
                textTransform: "none",
                bgcolor: "#2855FF",
                "&:hover": { bgcolor: "#1E44D9" },
              }}
            >
              {isSubmittingManual ? "Saving..." : "Save vitals"}
            </MuiButton>
          </Stack>
        </Box>
      </Modal>
    </Box>
  )
}
