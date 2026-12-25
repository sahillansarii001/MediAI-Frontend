"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Modal } from "@/components/ui/modal"
import {
  HeartPulse,
  Activity,
  Calendar,
  Clock,
  AlertTriangle,
  FileText,
  Pill,
  Stethoscope,
  ArrowUpRight,
} from "lucide-react"
import Link from "next/link"
import api from "@/lib/apiClient"
import { toast } from "react-hot-toast"
import { useAuth } from "@/context/AuthContext"
import { formatDoctorName } from "@/lib/utils"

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

  const now = new Date()
  const year = now.getFullYear()
  const month = now.getMonth()
  const todayDate = now.getDate()
  const monthLabel = now.toLocaleDateString("en-US", { month: "long", year: "numeric" })
  const firstDayOfMonth = new Date(year, month, 1).getDay()
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const appointmentDays = new Set(
    upcomingAppointments
      .map((a) => new Date(a.date))
      .filter((d) => d.getFullYear() === year && d.getMonth() === month)
      .map((d) => d.getDate())
  )

  const quickActions = [
    { label: "AI Checkup", href: "/patient/symptom-checker", icon: Activity },
    { label: "Scan Rx (OCR)", href: "/patient/prescription-ocr", icon: FileText },
    { label: "Book Doctor", href: "/patient/doctor-recommendation", icon: Stethoscope },
  ]

  return (
    <div className="space-y-7 animate-in fade-in duration-300">
      {/* Top Header Row: Greeting + 3 Square Quick Action Cards */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-center">
        <div className="xl:col-span-6 space-y-3">
          <h1 className="font-display text-2xl sm:text-[32px] font-bold tracking-tight text-[#0b1d3a] leading-tight">
            Hello, {String(patientDisplayName || "Patient")}!
          </h1>
          <p className="text-sm text-[#4B5B7C] max-w-md">
            Your vitals, upcoming consultations, and clinical reminders in one calm place.
          </p>
          <div className="pt-1 flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setIsManualModalOpen(true)}
              className="inline-flex items-center gap-2 h-9 px-4 rounded-full bg-white border border-[#DCE7F5] text-xs font-semibold text-[#0b1d3a] hover:border-[#2855FF] hover:text-[#2855FF] hover:-translate-y-0.5 active:scale-[0.97] transition-all cursor-pointer shadow-2xs"
            >
              <HeartPulse className="w-3.5 h-3.5 text-[#2855FF]" />
              Log New Vitals
            </button>
            <Link
              href="/patient/emergency"
              className="inline-flex items-center gap-1.5 h-9 px-4 rounded-full bg-[#FFF0F0] border border-[#F7CACA] text-xs font-semibold text-[#B81D1D] hover:bg-[#FFE3E3] hover:-translate-y-0.5 active:scale-[0.97] transition-all"
            >
              <AlertTriangle className="w-3.5 h-3.5" />
              Emergency SOS
            </Link>
          </div>
        </div>

        <div className="xl:col-span-6 grid grid-cols-3 gap-3.5">
          {quickActions.map((action) => {
            const Icon = action.icon
            return (
              <Link
                key={action.label}
                href={action.href}
                className="group rounded-2xl bg-white border border-[#DCE7F5] p-4 sm:p-5 flex flex-col items-center justify-center text-center gap-3 shadow-2xs hover:border-[#2855FF] hover:shadow-[0_14px_30px_-16px_rgba(40,85,255,0.28)] hover:-translate-y-0.5 active:scale-[0.97] transition-all"
              >
                <div className="w-11 h-11 rounded-xl bg-[#EAF5FF] text-[#2855FF] flex items-center justify-center transition-transform duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover:scale-110 group-hover:-rotate-6">
                  <Icon className="w-5 h-5" />
                </div>
                <span className="text-xs sm:text-[13.5px] font-semibold text-[#0b1d3a]">
                  {action.label}
                </span>
              </Link>
            )
          })}
        </div>
      </div>

      {/* Main 3-Column Bento Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left Column: Upcoming Visits & Reminders */}
        <div className="lg:col-span-4 rounded-2xl bg-white border border-[#DCE7F5] p-5 sm:p-6 flex flex-col justify-between shadow-2xs">
          <div>
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-display text-[17px] font-semibold text-[#0b1d3a]">
                Needs Attention
              </h2>
              <Link
                href="/patient/appointments"
                className="text-xs font-semibold text-[#2855FF] hover:underline"
              >
                See all
              </Link>
            </div>

            <div className="space-y-3">
              {upcomingAppointments.slice(0, 3).map((appt) => (
                <Link
                  key={appt._id}
                  href="/patient/appointments"
                  className="flex items-center justify-between gap-3 p-3.5 rounded-xl border border-[#DCE7F5] bg-[#F8FAFF] hover:bg-white hover:border-[#2855FF] transition-all"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Clock className="w-4 h-4 text-[#2855FF] shrink-0" />
                    <span className="text-[13px] font-semibold text-[#0b1d3a] truncate">
                      {appt.doctor?.fullName
                        ? formatDoctorName(appt.doctor.fullName)
                        : "Doctor Consultation"}
                    </span>
                  </div>
                  <span className="text-xs font-semibold text-[#2855FF] shrink-0 tabular-nums">
                    {new Date(appt.date).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                    })}
                  </span>
                </Link>
              ))}

              {reminders.slice(0, 2).map((rem) => (
                <Link
                  key={rem._id}
                  href="/patient/reminders"
                  className="flex items-center justify-between gap-3 p-3.5 rounded-xl border border-[#DCE7F5] bg-white hover:border-[#2855FF] transition-all"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Pill className="w-4 h-4 text-[#16865D] shrink-0" />
                    <span className="text-[13px] font-medium text-[#0b1d3a] truncate">
                      {rem.medicineName || rem.name}
                    </span>
                  </div>
                  <span className="text-xs font-medium text-[#4B5B7C] shrink-0 tabular-nums">
                    {rem.dosage || rem.time || "Daily"}
                  </span>
                </Link>
              ))}

              {upcomingAppointments.length === 0 && reminders.length === 0 && (
                <div className="rounded-xl border border-dashed border-[#DCE7F5] p-6 text-center">
                  <p className="text-xs text-[#4B5B7C]">
                    No pending visits or medicine reminders right now.
                  </p>
                </div>
              )}
            </div>
          </div>

          <div className="pt-5 mt-5 border-t border-[#F0F4FA] flex items-center justify-between text-xs text-[#4B5B7C]">
            <span>Recent alerts</span>
            <Link
              href="/patient/notifications"
              className="font-semibold text-[#0b1d3a] hover:text-[#2855FF]"
            >
              {notifications.length} total →
            </Link>
          </div>
        </div>

        {/* Center Column: Monthly Health Calendar */}
        <div className="lg:col-span-5 rounded-2xl bg-white border border-[#DCE7F5] p-5 sm:p-6 flex flex-col justify-between shadow-2xs">
          <div>
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-[#2855FF]" />
                <h2 className="font-display text-[17px] font-semibold text-[#0b1d3a]">
                  {monthLabel}
                </h2>
              </div>
              <Link
                href="/patient/appointments"
                className="text-xs font-semibold text-[#2855FF] hover:underline"
              >
                Schedule Visit
              </Link>
            </div>

            <div className="grid grid-cols-7 text-center text-[11px] font-medium text-[#898D94] mb-3">
              {["S", "M", "T", "W", "T", "F", "S"].map((d, i) => (
                <span key={i}>{d}</span>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-y-2 text-center text-xs font-medium">
              {Array.from({ length: firstDayOfMonth }).map((_, idx) => (
                <span key={`empty-${idx}`} />
              ))}
              {Array.from({ length: daysInMonth }).map((_, idx) => {
                const day = idx + 1
                const isToday = day === todayDate
                const hasAppt = appointmentDays.has(day)
                return (
                  <div key={day} className="flex flex-col items-center justify-center">
                    <span
                      className={`w-8 h-8 rounded-lg inline-flex items-center justify-center tabular-nums transition-colors ${
                        isToday
                          ? "bg-[#0b1d3a] text-white font-semibold shadow-xs"
                          : hasAppt
                            ? "bg-[#EAF5FF] text-[#2855FF] font-semibold"
                            : "text-[#101B36] hover:bg-[#F4F8FF]"
                      }`}
                    >
                      {day}
                    </span>
                  </div>
                )
              })}
            </div>
          </div>

          <div className="pt-5 mt-5 border-t border-[#F0F4FA] grid grid-cols-3 text-center text-xs">
            <div>
              <span className="font-bold text-[#0b1d3a] tabular-nums">
                {upcomingAppointments.length}
              </span>{" "}
              <span className="text-[#4B5B7C]">visits</span>
            </div>
            <div>
              <span className="font-bold text-[#0b1d3a] tabular-nums">{reminders.length}</span>{" "}
              <span className="text-[#4B5B7C]">reminders</span>
            </div>
            <div>
              <span className="font-bold text-[#0b1d3a] tabular-nums">{reports.length}</span>{" "}
              <span className="text-[#4B5B7C]">reports</span>
            </div>
          </div>
        </div>

        {/* Right Column: Your Vitals + Navy Spotlight Card */}
        <div className="lg:col-span-3 flex flex-col gap-5">
          <div className="rounded-2xl bg-white border border-[#DCE7F5] p-5 shadow-2xs flex-1">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display text-[17px] font-semibold text-[#0b1d3a]">
                Your Vitals
              </h2>
              <button
                type="button"
                onClick={() => setIsManualModalOpen(true)}
                className="text-xs font-semibold text-[#2855FF] hover:underline cursor-pointer"
              >
                Update
              </button>
            </div>

            <div className="space-y-3 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-[#4B5B7C]">Heart Rate</span>
                <span className="font-semibold text-[#0b1d3a] tabular-nums">
                  {latestVitals?.heartRate ? `${latestVitals.heartRate} bpm` : "--"}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#4B5B7C]">Blood Pressure</span>
                <span className="font-semibold text-[#0b1d3a] tabular-nums">
                  {latestVitals?.systolicBP && latestVitals?.diastolicBP
                    ? `${latestVitals.systolicBP}/${latestVitals.diastolicBP}`
                    : "--"}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#4B5B7C]">Oxygen (SpO2)</span>
                <span className="font-semibold text-[#0b1d3a] tabular-nums">
                  {latestVitals?.oxygenLevel ? `${latestVitals.oxygenLevel}%` : "--"}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#4B5B7C]">Saved Reports</span>
                <Link
                  href="/patient/reports"
                  className="font-semibold text-[#2855FF] hover:underline tabular-nums"
                >
                  {reports.length} files
                </Link>
              </div>
            </div>
          </div>

          <div className="rounded-2xl bg-[#0b1d3a] text-white p-5 shadow-[0_18px_40px_-20px_rgba(11,29,58,0.55)] flex flex-col justify-between gap-4">
            <div>
              <h3 className="font-display text-lg font-semibold text-white mb-1">
                AI Care Assistant
              </h3>
              <p className="text-xs leading-relaxed text-[#C8D7EC]">
                Route symptoms to the right specialty or upload prescriptions for instant OCR.
              </p>
            </div>
            <Link
              href="/patient/symptom-checker"
              className="inline-flex items-center justify-center gap-2 h-10 rounded-full bg-[#2855FF] hover:bg-[#1E44D9] text-white text-xs font-semibold transition-all hover:-translate-y-0.5 active:scale-[0.97]"
            >
              <span>Open AI Helper</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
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
