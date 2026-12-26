"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Modal } from "@/components/ui/modal"
import {
  HeartPulse,
  Activity,
  Calendar,
  CalendarCheck,
  AlertTriangle,
  FileText,
  Pill,
  Stethoscope,
  ArrowUpRight,
  Bell,
  ChevronRight,
  Droplet,
  Plus,
  ShieldAlert,
  UserCheck,
} from "lucide-react"
import Link from "next/link"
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
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Clean Header Bar */}
      <DashboardReveal delay={0}>
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <p className="font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-[#2855FF] mb-1">
            Patient Health Workspace
          </p>
          <h1 className="font-display text-2xl sm:text-[30px] font-bold tracking-tight text-[#0b1d3a]">
            Welcome back, {String(patientDisplayName || "Patient")}
          </h1>
          <p className="text-sm text-[#4B5B7C] mt-0.5">
            Track your vital signs, upcoming doctor consultations, medicine schedule, and clinical reports.
          </p>
        </div>

        <div className="flex items-center gap-2 sm:gap-2.5 flex-wrap sm:flex-nowrap shrink-0">
          <button
            type="button"
            onClick={() => setIsManualModalOpen(true)}
            className="dash-btn inline-flex items-center gap-2 h-10 px-4 rounded-full bg-white border border-[#DCE7F5] text-xs font-semibold text-[#0b1d3a] hover:border-[#2855FF] hover:text-[#2855FF] cursor-pointer shadow-2xs whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5 text-[#2855FF]" />
            Log Vitals
          </button>
          <Link
            href="/patient/symptom-checker"
            className="dash-btn inline-flex items-center gap-2 h-10 px-5 rounded-full bg-[#2855FF] hover:bg-[#1E44D9] text-white text-xs font-semibold shadow-xs whitespace-nowrap"
          >
            <Activity className="w-3.5 h-3.5 text-white" />
            Start AI Checkup
          </Link>
          <Link
            href="/patient/emergency"
            className="dash-btn inline-flex items-center gap-1.5 h-10 px-4 rounded-full bg-[#FFF0F0] border border-[#F7CACA] text-xs font-semibold text-[#B81D1D] hover:bg-[#FFE3E3] whitespace-nowrap"
          >
            <AlertTriangle className="w-3.5 h-3.5" />
            Emergency SOS
          </Link>
        </div>
      </div>
      </DashboardReveal>

      {/* 4 Vital Metric KPI Cards */}
      <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
        <DashboardReveal delay={0.05}>
        <div className="dash-card rounded-2xl bg-white border border-[#DCE7F5] p-5 shadow-2xs hover:border-[#2855FF] h-full">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-[#4B5B7C]">Resting Heart Rate</span>
            <div className="dash-icon w-9 h-9 rounded-xl bg-[#EAF5FF] text-[#2855FF] flex items-center justify-center">
              <HeartPulse className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-bold text-[#0b1d3a] tabular-nums">
            {latestVitals?.heartRate ? `${latestVitals.heartRate}` : "--"}
            <span className="text-xs font-medium text-[#64748B] ml-1.5">bpm</span>
          </div>
          <p className="text-xs mt-1.5 font-medium text-[#4B5B7C]">
            {latestVitals?.heartRate
              ? latestVitals.heartRate >= 60 && latestVitals.heartRate <= 100
                ? "Normal resting pulse"
                : "Outside 60–100 bpm range"
              : "No records submitted yet"}
          </p>
        </div>
        </DashboardReveal>

        <DashboardReveal delay={0.1}>
        <div className="dash-card rounded-2xl bg-white border border-[#DCE7F5] p-5 shadow-2xs hover:border-[#2855FF] h-full">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-[#4B5B7C]">Blood Pressure</span>
            <div className="dash-icon w-9 h-9 rounded-xl bg-[#EAF5FF] text-[#2855FF] flex items-center justify-center">
              <Activity className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-bold text-[#0b1d3a] tabular-nums">
            {latestVitals?.systolicBP && latestVitals?.diastolicBP
              ? `${latestVitals.systolicBP}/${latestVitals.diastolicBP}`
              : "--"}
            <span className="text-xs font-medium text-[#64748B] ml-1.5">mmHg</span>
          </div>
          <p className="text-xs mt-1.5 font-medium text-[#4B5B7C]">
            {latestVitals?.systolicBP
              ? latestVitals.systolicBP <= 125
                ? "Optimal pressure"
                : "Elevated systolic reading"
              : "Regular checks recommended"}
          </p>
        </div>
        </DashboardReveal>

        <DashboardReveal delay={0.15}>
        <div className="dash-card rounded-2xl bg-white border border-[#DCE7F5] p-5 shadow-2xs hover:border-[#2855FF] h-full">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-[#4B5B7C]">Blood Oxygen (SpO2)</span>
            <div className="dash-icon w-9 h-9 rounded-xl bg-[#EAF5FF] text-[#2855FF] flex items-center justify-center">
              <Droplet className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-bold text-[#0b1d3a] tabular-nums">
            {latestVitals?.oxygenLevel ? `${latestVitals.oxygenLevel}` : "--"}
            <span className="text-xs font-medium text-[#64748B] ml-1.5">%</span>
          </div>
          <p className="text-xs mt-1.5 font-medium text-[#4B5B7C]">
            {latestVitals?.oxygenLevel
              ? latestVitals.oxygenLevel >= 95
                ? "Healthy oxygenation"
                : "Low oxygenation"
              : "Pulse oximeter reading"}
          </p>
        </div>
        </DashboardReveal>

        <DashboardReveal delay={0.2}>
        <Link href="/patient/appointments" className="block h-full">
          <div className="dash-card rounded-2xl bg-white border border-[#DCE7F5] p-5 shadow-2xs hover:border-[#2855FF] h-full">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold text-[#4B5B7C]">Upcoming Visits</span>
              <div className="dash-icon w-9 h-9 rounded-xl bg-[#EAF5FF] text-[#2855FF] flex items-center justify-center">
                <Calendar className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl sm:text-3xl font-bold text-[#0b1d3a] tabular-nums">
              {upcomingAppointments.length}
            </div>
            <p className="text-xs mt-1.5 font-semibold text-[#2855FF]">
              {upcomingAppointments.length > 0
                ? `Next: ${new Date(upcomingAppointments[0].date).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                  })}`
                : "Schedule a consultation →"}
            </p>
          </div>
        </Link>
        </DashboardReveal>
      </div>

      {/* Main 2-Column Clinical Workspace */}
      <div className="grid gap-6 grid-cols-1 lg:grid-cols-12">
        {/* Left Column (7 cols): Upcoming Consultations + Clinical Reports */}
        <div className="lg:col-span-7 space-y-6">
          {/* Upcoming Consultations */}
          <div className="rounded-2xl bg-white border border-[#DCE7F5] p-5 sm:p-6 shadow-2xs">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display text-base font-semibold text-[#0b1d3a] flex items-center gap-2">
                <CalendarCheck className="w-4 h-4 text-[#2855FF]" />
                Upcoming Consultations
              </h2>
              <Link
                href="/patient/appointments"
                className="text-xs font-semibold text-[#2855FF] hover:underline inline-flex items-center gap-0.5"
              >
                View all <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {upcomingAppointments.length === 0 ? (
              <div className="flex flex-col items-center justify-center text-center py-7 border border-dashed border-[#DCE7F5] rounded-xl bg-[#F8FAFF]">
                <Calendar className="w-7 h-7 text-[#898D94] mb-2" />
                <p className="text-xs text-[#4B5B7C] font-medium mb-3">
                  No upcoming consultations scheduled
                </p>
                <Link href="/patient/doctor-recommendation">
                  <Button size="sm" variant="outline" className="text-xs h-8 rounded-full">
                    Find a Doctor
                  </Button>
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {upcomingAppointments.slice(0, 4).map((appt) => (
                  <div
                    key={appt._id}
                    className="p-3.5 rounded-xl bg-[#F8FAFF] border border-[#DCE7F5] hover:border-[#2855FF] transition-colors flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-9 h-9 rounded-lg bg-[#EAF5FF] text-[#2855FF] flex items-center justify-center shrink-0">
                        <Stethoscope className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[#0b1d3a] truncate">
                          {appt.doctor?.fullName
                            ? formatDoctorName(appt.doctor.fullName)
                            : "Doctor Consultation"}
                        </p>
                        <p className="text-xs text-[#4B5B7C] truncate">
                          {appt.doctor?.specialization || "Specialist"} • {appt.time}
                        </p>
                      </div>
                    </div>
                    <span className="px-2.5 py-1 rounded-full bg-white border border-[#DCE7F5] text-xs font-semibold text-[#2855FF] shrink-0 tabular-nums">
                      {new Date(appt.date).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                      })}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Physician-Approved Clinical Reports */}
          <div className="rounded-2xl bg-white border border-[#DCE7F5] p-5 sm:p-6 shadow-2xs">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display text-base font-semibold text-[#0b1d3a] flex items-center gap-2">
                <FileText className="w-4 h-4 text-[#2855FF]" />
                Clinical Reports
              </h2>
              <Link
                href="/patient/reports"
                className="text-xs font-semibold text-[#2855FF] hover:underline inline-flex items-center gap-0.5"
              >
                View all <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {reports.length === 0 ? (
              <div className="text-center py-7 border border-dashed border-[#DCE7F5] rounded-xl bg-[#F8FAFF]">
                <p className="text-xs text-[#4B5B7C] font-medium">
                  No physician-approved reports issued yet
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {reports.slice(0, 3).map((report) => (
                  <Link
                    key={report._id}
                    href="/patient/reports"
                    className="block p-3.5 rounded-xl bg-[#F8FAFF] border border-[#DCE7F5] hover:border-[#2855FF] transition-colors"
                  >
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <p className="text-sm font-semibold text-[#0b1d3a] truncate">
                        {report.diagnosis || "Consultation Report"}
                      </p>
                      <ArrowUpRight className="w-4 h-4 text-[#4B5B7C] shrink-0" />
                    </div>
                    <p className="text-xs text-[#4B5B7C]">
                      {report.doctor?.fullName
                        ? formatDoctorName(report.doctor.fullName)
                        : "Attending Physician"}{" "}
                      • {new Date(report.createdAt).toLocaleDateString()}
                    </p>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Column (5 cols): Medicine Schedule, Clinical Tools & Recent Alerts */}
        <div className="lg:col-span-5 space-y-6">
          {/* Medicine Schedule */}
          <div className="rounded-2xl bg-white border border-[#DCE7F5] p-5 sm:p-6 shadow-2xs">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display text-base font-semibold text-[#0b1d3a] flex items-center gap-2">
                <Pill className="w-4 h-4 text-[#2855FF]" />
                Medicine Schedule
              </h2>
              <Link
                href="/patient/reminders"
                className="text-xs font-semibold text-[#2855FF] hover:underline"
              >
                Manage
              </Link>
            </div>

            {reminders.length === 0 ? (
              <div className="text-center py-6 border border-dashed border-[#DCE7F5] rounded-xl bg-[#F8FAFF]">
                <p className="text-xs text-[#4B5B7C] mb-3">No active medicine reminders</p>
                <Link href="/patient/reminders">
                  <Button size="sm" variant="outline" className="text-xs h-8 rounded-full">
                    Add Reminder
                  </Button>
                </Link>
              </div>
            ) : (
              <div className="space-y-2.5">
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
                    <div
                      key={rem._id}
                      className="p-3.5 rounded-xl bg-[#F8FAFF] border border-[#DCE7F5] flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[#0b1d3a] truncate">
                          {formattedName}
                        </p>
                        {scheduleDetails && (
                          <p className="text-xs text-[#4B5B7C] truncate">
                            {scheduleDetails}
                          </p>
                        )}
                      </div>
                      <span className="px-2.5 py-1 rounded-full bg-white border border-[#DCE7F5] text-xs font-semibold text-[#2855FF] shrink-0 tabular-nums">
                        {rem.time || "Daily"}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Clinical Services Panel */}
          <div className="rounded-2xl bg-white border border-[#DCE7F5] p-5 sm:p-6 text-[#0b1d3a] shadow-2xs">
            <h2 className="font-display text-base font-semibold mb-4">Clinical Services</h2>
            <div className="grid grid-cols-2 gap-3">
              <Link
                href="/patient/symptom-checker"
                className="p-3.5 rounded-xl bg-[#F4F8FF] hover:bg-[#EAF5FF] border border-[#DCE7F5] hover:border-[#2855FF] transition-colors flex flex-col gap-1.5"
              >
                <Activity className="w-4 h-4 text-[#2855FF]" />
                <span className="text-xs font-semibold text-[#0b1d3a]">Symptom Checker</span>
              </Link>
              <Link
                href="/patient/prescription-ocr"
                className="p-3.5 rounded-xl bg-[#F4F8FF] hover:bg-[#EAF5FF] border border-[#DCE7F5] hover:border-[#2855FF] transition-colors flex flex-col gap-1.5"
              >
                <FileText className="w-4 h-4 text-[#2855FF]" />
                <span className="text-xs font-semibold text-[#0b1d3a]">Scan Prescription</span>
              </Link>
              <Link
                href="/patient/doctor-recommendation"
                className="p-3.5 rounded-xl bg-[#F4F8FF] hover:bg-[#EAF5FF] border border-[#DCE7F5] hover:border-[#2855FF] transition-colors flex flex-col gap-1.5"
              >
                <UserCheck className="w-4 h-4 text-[#2855FF]" />
                <span className="text-xs font-semibold text-[#0b1d3a]">Find Specialists</span>
              </Link>
              <Link
                href="/patient/emergency"
                className="p-3.5 rounded-xl bg-[#FFF5F5] hover:bg-[#FFE3E3] border border-[#F7CACA] transition-colors flex flex-col gap-1.5"
              >
                <ShieldAlert className="w-4 h-4 text-[#B81D1D]" />
                <span className="text-xs font-semibold text-[#B81D1D]">SOS Dispatch</span>
              </Link>
            </div>
          </div>

          {/* Recent Alerts */}
          <div className="rounded-2xl bg-white border border-[#DCE7F5] p-5 sm:p-6 shadow-2xs">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display text-base font-semibold text-[#0b1d3a] flex items-center gap-2">
                <Bell className="w-4 h-4 text-[#2855FF]" />
                Recent Notifications
              </h2>
              <Link
                href="/patient/notifications"
                className="text-xs font-semibold text-[#2855FF] hover:underline"
              >
                View all
              </Link>
            </div>

            {notifications && notifications.slice(0, 3).length > 0 ? (
              <div className="space-y-2.5">
                {notifications.slice(0, 3).map((notif) => (
                  <div
                    key={notif._id}
                    className="p-3 rounded-xl bg-[#F8FAFF] border border-[#DCE7F5] text-xs"
                  >
                    <p className="font-semibold text-[#0b1d3a]">{notif.title}</p>
                    <p className="text-[#4B5B7C] mt-0.5 line-clamp-1">{notif.message}</p>
                    <p className="text-[10px] text-[#898D94] mt-1">
                      {new Date(notif.createdAt).toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-[#898D94] text-center py-4">No recent alerts</p>
            )}
          </div>
        </div>
      </div>

      {/* Manual Vitals Modal */}
      <Modal
        isOpen={isManualModalOpen}
        onClose={() => setIsManualModalOpen(false)}
        title="Record Clinical Patient Vitals"
      >
        <form onSubmit={handleManualSubmit} className="space-y-4">
          <p className="text-xs text-slate-500">
            Keep your clinical vitals up-to-date. Values will immediately reflect on your health
            dashboard and physician consultations.
          </p>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                Heart Rate (bpm)
              </label>
              <input
                type="number"
                placeholder="e.g. 72"
                value={manualForm.heartRate}
                onChange={(e) => setManualForm({ ...manualForm, heartRate: e.target.value })}
                className="w-full h-10 px-3 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2855FF] text-slate-900"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                Oxygen Level SpO2 (%)
              </label>
              <input
                type="number"
                placeholder="e.g. 98"
                min="0"
                max="100"
                value={manualForm.oxygenLevel}
                onChange={(e) => setManualForm({ ...manualForm, oxygenLevel: e.target.value })}
                className="w-full h-10 px-3 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2855FF] text-slate-900"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                Systolic BP (mmHg)
              </label>
              <input
                type="number"
                placeholder="e.g. 120"
                value={manualForm.systolicBP}
                onChange={(e) => setManualForm({ ...manualForm, systolicBP: e.target.value })}
                className="w-full h-10 px-3 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2855FF] text-slate-900"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                Diastolic BP (mmHg)
              </label>
              <input
                type="number"
                placeholder="e.g. 80"
                value={manualForm.diastolicBP}
                onChange={(e) => setManualForm({ ...manualForm, diastolicBP: e.target.value })}
                className="w-full h-10 px-3 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2855FF] text-slate-900"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                Temperature (°F)
              </label>
              <input
                type="number"
                step="0.1"
                placeholder="e.g. 98.6"
                value={manualForm.temperature}
                onChange={(e) => setManualForm({ ...manualForm, temperature: e.target.value })}
                className="w-full h-10 px-3 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2855FF] text-slate-900"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                Weight (kg)
              </label>
              <input
                type="number"
                step="0.1"
                placeholder="e.g. 70"
                value={manualForm.weight}
                onChange={(e) => setManualForm({ ...manualForm, weight: e.target.value })}
                className="w-full h-10 px-3 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2855FF] text-slate-900"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
              Blood Sugar (mg/dL)
            </label>
            <input
              type="number"
              placeholder="e.g. 90"
              value={manualForm.bloodSugar}
              onChange={(e) => setManualForm({ ...manualForm, bloodSugar: e.target.value })}
              className="w-full h-10 px-3 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2855FF] text-slate-900"
            />
          </div>

          <div className="flex gap-3 justify-end pt-4 border-t border-slate-100">
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsManualModalOpen(false)}
              className="rounded-xl"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="cobalt"
              className="px-6 rounded-xl"
              disabled={isSubmittingManual}
            >
              {isSubmittingManual ? "Saving..." : "Save Vitals"}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
