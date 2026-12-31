"use client"

import { useState, useEffect, useRef } from "react"
import { motion, useReducedMotion } from "framer-motion"
import { Button } from "@/components/ui/button"
import { Input, Label } from "@/components/ui/input"
import { Modal } from "@/components/ui/modal"
import { Calendar as CalendarIcon, Clock, Video, MapPin, Search, Plus, MessageCircle, BellRing, X, AlertCircle, CreditCard } from "lucide-react"
import Box from "@mui/material/Box"
import InputAdornment from "@mui/material/InputAdornment"
import MenuItem from "@mui/material/MenuItem"
import MuiButton from "@mui/material/Button"
import Paper from "@mui/material/Paper"
import Select from "@mui/material/Select"
import Stack from "@mui/material/Stack"
import TextField from "@mui/material/TextField"
import Typography from "@mui/material/Typography"
import api from "@/lib/apiClient"
import { toast } from "react-hot-toast"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { formatDoctorName } from "@/lib/utils"
import { RateDoctorDialog } from "@/components/shared/RateDoctorDialog"

export default function AppointmentsPage() {
  const prefersReducedMotion = useReducedMotion()
  const router = useRouter()
  const searchParams = useSearchParams()
  const [ratingDialogOpen, setRatingDialogOpen] = useState(false)
  const [ratingTarget, setRatingTarget] = useState<{
    chatId: string
    doctorName: string
    specialization?: string
    mode: "chat" | "voice" | "video"
  } | null>(null)

  useEffect(() => {
    const rateChatId = searchParams.get("rateChatId")
    const rateModeParam = searchParams.get("rateMode")
    if (!rateChatId) return

    let active = true
    api
      .get(`/chats/${rateChatId}`)
      .then((res) => {
        if (!active || !res.data?.success) return
        const chatData = res.data.data
        if (chatData && !chatData.patientRating?.rating) {
          const mode: "chat" | "voice" | "video" =
            rateModeParam === "video" || rateModeParam === "voice"
              ? rateModeParam
              : chatData.features?.includes("video")
                ? "video"
                : chatData.features?.includes("voice")
                  ? "voice"
                  : "chat"
          setRatingTarget({
            chatId: chatData._id,
            doctorName: chatData.doctor?.fullName || "Doctor",
            specialization: chatData.doctor?.specialization,
            mode,
          })
          setRatingDialogOpen(true)
        }
      })
      .catch(() => {})
    return () => {
      active = false
    }
  }, [searchParams])
  const [activeTab, setActiveTab] = useState("upcoming")
  const [typeFilter, setTypeFilter] = useState("all")
  const [appointments, setAppointments] = useState([])
  const [doctors, setDoctors] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState("")
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")
  const [chatNowAlert, setChatNowAlert] = useState(null) // { doctorName, doctorId, aptId }

  // Patient Rescheduling modal states
  const [isRescheduleModalOpen, setIsRescheduleModalOpen] = useState(false)
  const [selectedAppointment, setSelectedAppointment] = useState(null)
  const [rescheduleData, setRescheduleData] = useState({ date: "", time: "" })

  const [formData, setFormData] = useState({
    doctor: "",
    date: "",
    time: "",
    consultationType: "video",
    reason: ""
  })

  const selectedDoc = doctors.find(d => d._id === formData.doctor);

  const getAvailabilityText = (doc) => {
    if (!doc.weeklyAvailability || doc.weeklyAvailability.length === 0) {
      return "Monday till Friday (09:00 AM - 05:00 PM)";
    }
    const availableDays = doc.weeklyAvailability
      .filter(d => d.available)
      .map(d => d.day);

    if (availableDays.length === 0) {
      return "Not accepting appointments";
    }

    const standardOrder = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
    const activeDays = standardOrder.filter(d => availableDays.includes(d));

    let availabilityString = "";
    if (activeDays.length === 1) {
      availabilityString = activeDays[0];
    } else {
      const indices = activeDays.map(d => standardOrder.indexOf(d));
      let isContinuous = true;
      for (let k = 1; k < indices.length; k++) {
        if (indices[k] !== indices[k - 1] + 1) {
          isContinuous = false;
          break;
        }
      }
      if (isContinuous && activeDays.length > 1) {
        availabilityString = `${activeDays[0]} till ${activeDays[activeDays.length - 1]}`;
      } else {
        availabilityString = `${activeDays.slice(0, -1).join(', ')} and ${activeDays[activeDays.length - 1]}`;
      }
    }

    const firstActiveDay = doc.weeklyAvailability.find(d => d.available);
    let timeRange = "";
    if (firstActiveDay && firstActiveDay.startTime && firstActiveDay.endTime) {
      const format12h = (timeStr) => {
        if (!timeStr) return "";
        const [h, m] = timeStr.split(":");
        const hr = parseInt(h);
        const ampm = hr >= 12 ? "PM" : "AM";
        const hr12 = hr % 12 || 12;
        return `${hr12}:${m} ${ampm}`;
      };
      timeRange = ` (${format12h(firstActiveDay.startTime)} - ${format12h(firstActiveDay.endTime)})`;
    }

    return `${availabilityString}${timeRange}`;
  };

  const fetchAppointments = async (isPolling = false) => {
    const token = sessionStorage.getItem('token');
    const role = sessionStorage.getItem('role');

    if (!token) {
      setError("Please login to view appointments");
      return;
    }

    if (role !== 'patient') {
      setError("Access denied. This page is for patients only.");
      return;
    }
    try {
      if (!isPolling) setIsLoading(true)
      setError("")
      const res = await api.get('/appointments/patient')
      if (res.data.success) {
        setAppointments(res.data.data.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()))
      }
    } catch (err) {
      console.error("Appointment fetch error:", err.response?.data || err.message || err)
      const errorMsg = err.response?.data?.message || err.message || "Failed to load appointments."
      setError(errorMsg)
    } finally {
      if (!isPolling) setIsLoading(false)
    }
  }

  const fetchDoctors = async () => {
    try {
      const res = await api.get('/doctors')
      if (res.data.success) {
        setDoctors(res.data.data)
      }
    } catch (err) {
      console.error("Failed to fetch doctors:", err)
    }
  }

  useEffect(() => {
    fetchAppointments()
    fetchDoctors()

    const handleCancelledEvent = () => {
      console.log("[AppointmentsPage] Received appointmentCancelled custom event. Hot-reloading...");
      fetchAppointments()
    }
    window.addEventListener("appointmentCancelled", handleCancelledEvent)

    const interval = setInterval(() => fetchAppointments(true), 10000) // Poll every 10s
    return () => {
      clearInterval(interval)
      window.removeEventListener("appointmentCancelled", handleCancelledEvent)
    }
  }, [])


  useEffect(() => {
    const checkAppointmentTime = () => {
      const now = new Date()
      // Load alerted IDs from localStorage to persist across reloads
      let alertedIds = []
      try {
        const stored = localStorage.getItem('alertedAptIds')
        if (stored) alertedIds = JSON.parse(stored)
      } catch (e) {}
      const alertedSet = new Set(alertedIds)

      appointments.forEach(apt => {
        if (alertedSet.has(apt._id)) return
        if (apt.status !== 'confirmed' && apt.status !== 'scheduled' && apt.status !== 'pending') return

        // Parse appointment date + time string (e.g. "10:30 AM")
        const aptDate = new Date(apt.date)
        if (apt.time) {
          const [timePart, modifier] = apt.time.split(' ')
          let [hours, minutes] = timePart.split(':').map(Number)
          if (modifier === 'PM' && hours !== 12) hours += 12
          if (modifier === 'AM' && hours === 12) hours = 0
          aptDate.setHours(hours, minutes, 0, 0)
        }

        // Trigger popup within a ±5 min window of appointment time
        const diffMs = aptDate.getTime() - now.getTime()
        if (diffMs >= -5 * 60 * 1000 && diffMs <= 5 * 60 * 1000) {
          alertedSet.add(apt._id)
          try {
            localStorage.setItem('alertedAptIds', JSON.stringify([...alertedSet]))
          } catch(e) {}
          setChatNowAlert({
            doctorName: apt.doctor?.fullName || 'your doctor',
            doctorId: apt.doctor?._id,
            aptId: apt._id,
            time: apt.time,
            consultationType: apt.consultationType,
          })
        }
      })
    }

    checkAppointmentTime() // run immediately
    const timer = setInterval(checkAppointmentTime, 60 * 1000) // check every minute
    return () => clearInterval(timer)
  }, [appointments])

  const handleStartVideoCall = async (apt) => {
    try {
      const res = await api.post('/chats', { appointmentId: apt._id })
      if (res.data.success) {
        const chatId = res.data.data._id
        window.location.href = `/patient/video-call?chatId=${chatId}&isVideo=true`
      }
    } catch (err) {
      console.error("Failed to start video call", err)
      toast.error(err.response?.data?.message || "Failed to start video call")
    }
  }

  const handleBookAppointment = async (e) => {
    e.preventDefault()
    try {
      // Map consultationType to backend enum
      const payload = {
        ...formData,
        consultationType: formData.consultationType === "video" ? "online" : formData.consultationType === "chat" ? "chat" : "offline",
        reason: formData.reason || "General Consultation" // Ensure reason is not empty
      }

      const res = await api.post('/appointments', payload)
      if (res.data.success) {
        setIsBookingModalOpen(false)
        setFormData({
          doctor: "", date: "", time: "", consultationType: "video", reason: ""
        })
        toast.success("Appointment requested successfully! Waiting for doctor's approval.")
        fetchAppointments()
      }
    } catch (err) {
      console.error("Failed to book appointment", err)
      toast.error(err.response?.data?.message || err.message || "Failed to book appointment")
    }
  }

  const handleAcceptReschedule = async (id) => {
    try {
      await api.put(`/appointments/${id}`, { status: 'approved_pending_payment' })
      toast.success("Schedule accepted! Please complete your payment now.")
      fetchAppointments()
    } catch (err) {
      console.error("Failed to accept schedule", err)
      toast.error(err.response?.data?.message || "Failed to accept schedule")
    }
  }

  const handlePayment = async (aptId) => {
    try {
      toast.success("Redirecting to checkout...")
      const paymentRes = await api.post('/payment/checkout', {
        itemId: aptId,
        type: 'appointment'
      })

      if (paymentRes.data.success) {
        router.push(paymentRes.data.data.url)
      } else {
        toast.error("Failed to initiate payment")
      }
    } catch (err) {
      console.error("Payment error:", err)
      toast.error(err.response?.data?.message || "Failed to process payment request")
    }
  }

  const handleOpenReschedule = (appointment) => {
    setSelectedAppointment(appointment)
    setRescheduleData({
      date: new Date(appointment.date).toISOString().split('T')[0],
      time: appointment.time
    })
    setIsRescheduleModalOpen(true)
  }

  const handleRescheduleSubmit = async (e) => {
    e.preventDefault()
    try {
      await api.put(`/appointments/${selectedAppointment._id}`, rescheduleData)
      setIsRescheduleModalOpen(false)
      fetchAppointments()
      toast.success("Suggested new schedule to doctor.")
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to reschedule")
    }
  }

  const handleCancelAppointment = async (id) => {
    if (!confirm("Are you sure you want to cancel this appointment?")) return;
    try {
      await api.put(`/appointments/${id}`, { status: 'cancelled' })
      toast.success("Appointment cancelled")
      fetchAppointments()
    } catch (err) {
      console.error("Failed to cancel appointment", err)
      toast.error(err.response?.data?.message || "Failed to cancel appointment")
    }
  }

  const getStatusMeta = (status: string) => {
    switch (status) {
      case "scheduled":
      case "confirmed":
        return { label: "Confirmed", dot: "#2855FF", text: "#1E44D9", bg: "#f5f5f5", border: "#D4D4D4" };
      case "pending":
        return { label: "Awaiting approval", dot: "#F59E0B", text: "#B45309", bg: "#FFFBEB", border: "#FDE68A" };
      case "pending_reschedule_by_doctor":
        return { label: "Doctor rescheduled", dot: "#2855FF", text: "#1E44D9", bg: "#f5f5f5", border: "#D4D4D4" };
      case "pending_reschedule_by_patient":
        return { label: "Reschedule sent", dot: "#64748B", text: "#475569", bg: "#F8FAFC", border: "#E2E8F0" };
      case "approved_pending_payment":
        return { label: "Payment required", dot: "#F59E0B", text: "#B45309", bg: "#FFFBEB", border: "#FDE68A" };
      case "completed":
        return { label: "Completed", dot: "#10B981", text: "#047857", bg: "#ECFDF5", border: "#A7F3D0" };
      case "cancelled":
        return { label: "Cancelled", dot: "#EF4444", text: "#B91C1C", bg: "#FEF2F2", border: "#FECACA" };
      default:
        return { label: status, dot: "#64748B", text: "#475569", bg: "#F8FAFC", border: "#E2E8F0" };
    }
  };

  const upcomingCount = appointments.filter((apt) =>
    ["pending", "pending_reschedule_by_doctor", "pending_reschedule_by_patient", "approved_pending_payment", "scheduled", "confirmed"].includes(apt.status)
  ).length;
  const pastCount = appointments.filter((apt) => apt.status === "completed" || apt.status === "cancelled").length;

  const filteredAppointments = appointments.filter((apt) => {
    const isUpcoming = ["pending", "pending_reschedule_by_doctor", "pending_reschedule_by_patient", "approved_pending_payment", "scheduled", "confirmed"].includes(apt.status);
    const isPast = apt.status === "completed" || apt.status === "cancelled";

    const matchesTab = activeTab === "upcoming" ? isUpcoming : isPast;
    const matchesType = typeFilter === "all" || apt.consultationType === typeFilter;

    const docName = apt.doctor?.fullName || "";
    const matchesSearch = docName.toLowerCase().includes(searchQuery.toLowerCase());

    return matchesTab && matchesType && matchesSearch;
  });

  return (
    <div className="space-y-6">


      {chatNowAlert && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
          <div className="relative bg-white rounded-2xl shadow-2xl max-w-sm w-full overflow-hidden animate-in zoom-in-95 fade-in">
            {/* Teal top bar */}
            <div className="h-2 bg-linear-to-r from-blue-400 to-blue-600" />

            {/* Close */}
            <button
              onClick={() => setChatNowAlert(null)}
              className="absolute top-4 right-4 p-1 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="p-6">
              {/* Icon */}
              <div className="mx-auto mb-4 h-14 w-14 flex items-center justify-center rounded-full bg-[#f5f5f5] ring-4 ring-blue-100">
                <BellRing className="h-7 w-7 text-[#0B1D3A] animate-bounce" />
              </div>

              <h2 className="text-xl font-bold text-slate-900 text-center">It's appointment time!</h2>
              <p className="text-slate-500 text-sm text-center mt-2">
                Your appointment with <span className="font-semibold text-slate-700">{formatDoctorName(chatNowAlert.doctorName)}</span> is happening now.
              </p>
              <p className="text-xs text-slate-400 text-center mt-1">⏰ {chatNowAlert.time}</p>

              <div className="mt-6 flex flex-col gap-3">
                <Link
                  href={`/patient/chat?doctorId=${chatNowAlert.doctorId}`}
                  onClick={() => setChatNowAlert(null)}
                >
                  <Button className="w-full bg-[#2855FF] hover:bg-[#1E44D9] text-white gap-2 h-11 text-base shadow-sm">
                    <MessageCircle className="h-5 w-5" /> Chat Now!
                  </Button>
                </Link>

                {chatNowAlert.consultationType === 'online' && (
                  <Button variant="outline" className="w-full gap-2 h-10 border-indigo-200 text-indigo-700 hover:bg-indigo-50" onClick={() => {
                    const apt = appointments.find(a => a._id === chatNowAlert.aptId)
                    if (apt) handleStartVideoCall(apt)
                    setChatNowAlert(null)
                  }}>
                    <Video className="h-4 w-4" /> Join Video Call
                  </Button>
                )}

                <button
                  onClick={() => setChatNowAlert(null)}
                  className="text-xs text-slate-400 hover:text-slate-600 text-center mt-1 underline underline-offset-2"
                >
                  Dismiss
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <Stack
        direction={{ xs: "column", sm: "row" }}
        spacing={2}
        sx={{ alignItems: { sm: "center" }, justifyContent: "space-between" }}
      >
        <Box>
          <Typography
            component="h1"
            sx={{
              fontFamily: "var(--font-display), sans-serif",
              fontSize: { xs: 22, sm: 26 },
              fontWeight: 600,
              letterSpacing: "-0.02em",
              color: "#0B1D3A",
              lineHeight: 1.2,
            }}
          >
            Appointments
          </Typography>
          <Typography sx={{ fontSize: 14, color: "#6b6b6b", mt: 0.5 }}>
            Manage your upcoming and past consultations
          </Typography>
        </Box>

        <MuiButton
          type="button"
          variant="contained"
          disableElevation
          onClick={() => setIsBookingModalOpen(true)}
          startIcon={<Plus size={16} strokeWidth={2} />}
          sx={{
            height: 40,
            px: 2.25,
            borderRadius: "10px",
            bgcolor: "#2855FF",
            color: "#FFFFFF",
            fontSize: 13.5,
            fontWeight: 500,
            textTransform: "none",
            alignSelf: { xs: "flex-start", sm: "auto" },
            "&:hover": { bgcolor: "#1E44D9" },
          }}
        >
          Book Appointment
        </MuiButton>
      </Stack>

      {error && (
        <Paper
          elevation={0}
          sx={{
            p: 2,
            borderRadius: "12px",
            bgcolor: "#FEF2F2",
            border: "1px solid #FECACA",
            color: "#B91C1C",
            display: "flex",
            alignItems: "center",
            gap: 1.5,
          }}
        >
          <AlertCircle size={18} />
          <Typography sx={{ fontSize: 14, fontWeight: 500 }}>{error}</Typography>
        </Paper>
      )}

      {/* Tabs and Filters */}
      <Paper
        elevation={0}
        sx={{
          p: 1.5,
          borderRadius: "14px",
          border: "1px solid #E5E5E5",
          bgcolor: "#FFFFFF",
        }}
      >
        <Stack
          direction={{ xs: "column", md: "row" }}
          spacing={1.5}
          sx={{ alignItems: { md: "center" }, justifyContent: "space-between" }}
        >
          <Box
            sx={{
              display: "inline-flex",
              p: 0.5,
              borderRadius: "10px",
              bgcolor: "#F1F5F9",
              alignSelf: "flex-start",
            }}
          >
            {[
              { id: "upcoming", label: "Upcoming", count: upcomingCount },
              { id: "past", label: "Past", count: pastCount },
            ].map((tab) => {
              const isSelected = activeTab === tab.id;
              return (
                <MuiButton
                  key={tab.id}
                  type="button"
                  size="small"
                  onClick={() => setActiveTab(tab.id)}
                  sx={{
                    px: 1.75,
                    py: 0.65,
                    borderRadius: "8px",
                    fontSize: 13.5,
                    fontWeight: isSelected ? 600 : 500,
                    textTransform: "none",
                    color: isSelected ? "#0B1D3A" : "#6b6b6b",
                    bgcolor: isSelected ? "#FFFFFF" : "transparent",
                    boxShadow: isSelected ? "0 1px 3px rgba(11,29,58,0.08)" : "none",
                    "&:hover": {
                      bgcolor: isSelected ? "#FFFFFF" : "rgba(255,255,255,0.5)",
                      color: "#0B1D3A",
                    },
                  }}
                >
                  {tab.label}
                  <Box
                    component="span"
                    sx={{
                      ml: 0.75,
                      fontSize: 12,
                      fontWeight: 500,
                      color: isSelected ? "#2855FF" : "#898D94",
                      fontVariantNumeric: "tabular-nums",
                    }}
                  >
                    {tab.count}
                  </Box>
                </MuiButton>
              );
            })}
          </Box>

          <Stack direction={{ xs: "column", sm: "row" }} spacing={1.25} sx={{ flex: { md: "0 1 auto" } }}>
            <Select
              size="small"
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              sx={{
                minWidth: { xs: "100%", sm: 165 },
                borderRadius: "10px",
                bgcolor: "#FFFFFF",
                fontSize: 13.5,
                color: "#0B1D3A",
                "& .MuiOutlinedInput-notchedOutline": { borderColor: "#E2E8F0" },
                "&:hover .MuiOutlinedInput-notchedOutline": { borderColor: "#CBD5E1" },
                "&.Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: "#2855FF", borderWidth: "1.5px" },
              }}
            >
              <MenuItem value="all" sx={{ fontSize: 13.5 }}>All types</MenuItem>
              <MenuItem value="online" sx={{ fontSize: 13.5 }}>Video consultation</MenuItem>
              <MenuItem value="chat" sx={{ fontSize: 13.5 }}>Chat consultation</MenuItem>
              <MenuItem value="offline" sx={{ fontSize: 13.5 }}>Clinic visit</MenuItem>
            </Select>

            <TextField
              size="small"
              placeholder="Search doctor"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <Search size={15} strokeWidth={1.75} color="#898D94" />
                    </InputAdornment>
                  ),
                },
              }}
              sx={{
                width: { xs: "100%", sm: 230 },
                "& .MuiOutlinedInput-root": {
                  borderRadius: "10px",
                  bgcolor: "#FFFFFF",
                  fontSize: 13.5,
                  color: "#0B1D3A",
                  "& fieldset": { borderColor: "#E2E8F0" },
                  "&:hover fieldset": { borderColor: "#CBD5E1" },
                  "&.Mui-focused fieldset": { borderColor: "#2855FF", borderWidth: "1.5px" },
                  "&.Mui-focused": { bgcolor: "#FFFFFF" },
                },
              }}
            />
          </Stack>
        </Stack>
      </Paper>

      {/* Appointments List */}
      <Stack spacing={2}>
        {isLoading ? (
          <Box sx={{ py: 8, textAlign: "center" }}>
            <div className="h-9 w-9 mx-auto animate-spin rounded-full border-3 border-[#2855FF] border-t-transparent mb-3" />
            <Typography sx={{ fontSize: 14, color: "#6b6b6b" }}>Loading appointments...</Typography>
          </Box>
        ) : filteredAppointments.length > 0 ? (
          filteredAppointments.map((apt, idx) => {
            const statusMeta = getStatusMeta(apt.status);
            const aptDateObj = new Date(apt.date);
            const monthLabel = aptDateObj.toLocaleString("default", { month: "short" });
            const dayNum = aptDateObj.getDate();

            return (
              <motion.div
                key={apt._id}
                initial={prefersReducedMotion ? false : { opacity: 0, x: 24 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.38, delay: Math.min(idx * 0.05, 0.25), ease: [0.22, 1, 0.36, 1] }}
              >
                <Paper
                  elevation={0}
                  sx={{
                    p: { xs: 2.25, sm: 2.75 },
                    borderRadius: "16px",
                    border: "1px solid #E5E5E5",
                    bgcolor: "#FFFFFF",
                    transition: "border-color 180ms ease, box-shadow 200ms ease",
                    "&:hover": {
                      borderColor: "#B6CCF8",
                      boxShadow: "0 10px 24px -16px rgba(11, 29, 58, 0.14)",
                    },
                  }}
                >
                  <Stack
                    direction={{ xs: "column", md: "row" }}
                    spacing={2.5}
                    sx={{ alignItems: { md: "center" }, justifyContent: "space-between" }}
                  >
                    {/* Left: Compact Date Tile + Details */}
                    <Stack direction={{ xs: "column", sm: "row" }} spacing={2.25} sx={{ alignItems: { sm: "center" }, minWidth: 0, flex: 1 }}>
                      <Box
                        sx={{
                          width: { xs: "100%", sm: 92 },
                          borderRadius: "12px",
                          bgcolor: "#FFFFFF",
                          border: "1px solid #E5E5E5",
                          borderTop: { xs: "1px solid #E5E5E5", sm: "3px solid #2855FF" },
                          borderLeft: { xs: "3px solid #2855FF", sm: "1px solid #E5E5E5" },
                          overflow: "hidden",
                          display: "flex",
                          flexDirection: { xs: "row", sm: "column" },
                          alignItems: "stretch",
                          flexShrink: 0,
                        }}
                      >
                        {/* Month Strip */}
                        <Box
                          sx={{
                            bgcolor: { xs: "#EEF4FF", sm: "#f5f5f5" },
                            borderBottom: { xs: "none", sm: "1px solid #E2E8F0" },
                            borderRight: { xs: "1px solid #DCE7F5", sm: "none" },
                            px: { xs: 1.75, sm: 1.5 },
                            py: { xs: 1.15, sm: 0.65 },
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            minWidth: { xs: 58, sm: "auto" },
                          }}
                        >
                          <Typography
                            sx={{
                              fontSize: 11,
                              fontWeight: 600,
                              color: "#1E44D9",
                              letterSpacing: "0.08em",
                              textTransform: "uppercase",
                              lineHeight: 1.1,
                            }}
                          >
                            {monthLabel}
                          </Typography>
                        </Box>

                        {/* Day & Weekday */}
                        <Box
                          sx={{
                            flex: 1,
                            py: { xs: 0.9, sm: 1.1 },
                            px: { xs: 1.75, sm: 1.5 },
                            display: "flex",
                            flexDirection: { xs: "row", sm: "column" },
                            alignItems: { xs: "baseline", sm: "center" },
                            justifyContent: { xs: "flex-start", sm: "center" },
                            gap: { xs: 1, sm: 0.15 },
                          }}
                        >
                          <Typography
                            sx={{
                              fontSize: { xs: 21, sm: 26 },
                              fontWeight: 700,
                              color: "#0B1D3A",
                              lineHeight: 1.05,
                              fontVariantNumeric: "tabular-nums",
                            }}
                          >
                            {dayNum}
                          </Typography>
                          <Typography
                            sx={{
                              fontSize: { xs: 12.5, sm: 11.5 },
                              fontWeight: 500,
                              color: "#64748B",
                            }}
                          >
                            {aptDateObj.toLocaleString("default", { weekday: "short" })}
                          </Typography>
                        </Box>

                        {/* Time Footer */}
                        <Box
                          sx={{
                            bgcolor: { xs: "#F4F7FC", sm: "#F8FAFC" },
                            borderTop: { xs: "none", sm: "1px solid #EEF3FA" },
                            borderLeft: { xs: "1px solid #E6EEF8", sm: "none" },
                            px: { xs: 1.75, sm: 1.5 },
                            py: { xs: 0.9, sm: 0.6 },
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            gap: 0.6,
                          }}
                        >
                          <Clock size={12} strokeWidth={2} color="#2855FF" />
                          <Typography
                            sx={{
                              fontSize: { xs: 12, sm: 11.5 },
                              fontWeight: { xs: 600, sm: 500 },
                              color: { xs: "#0B1D3A", sm: "#334155" },
                              fontVariantNumeric: "tabular-nums",
                            }}
                          >
                            {apt.time}
                          </Typography>
                        </Box>
                      </Box>

                      <Box sx={{ minWidth: 0, flex: 1 }}>
                        <Stack direction="row" spacing={1.25} sx={{ alignItems: "center", flexWrap: "wrap", rowGap: 0.75 }}>
                          <Typography sx={{ fontSize: 17, fontWeight: 600, color: "#0B1D3A", letterSpacing: "-0.015em" }}>
                            {formatDoctorName(apt.doctor?.fullName || "Unknown")}
                          </Typography>

                          <Box
                            sx={{
                              display: "inline-flex",
                              alignItems: "center",
                              gap: 0.75,
                              px: 1.25,
                              py: 0.35,
                              borderRadius: "999px",
                              bgcolor: statusMeta.bg,
                              border: `1px solid ${statusMeta.border}`,
                            }}
                          >
                            <Box sx={{ width: 6, height: 6, borderRadius: "9999px", bgcolor: statusMeta.dot }} />
                            <Typography sx={{ fontSize: 11.5, fontWeight: 600, color: statusMeta.text, lineHeight: 1 }}>
                              {statusMeta.label}
                            </Typography>
                          </Box>
                        </Stack>

                        <Typography sx={{ fontSize: 13.5, fontWeight: 500, color: "#6b6b6b", mt: 0.35 }}>
                          {apt.doctor?.specialization || "Specialist"}
                        </Typography>

                        {apt.reason && (
                          <Typography sx={{ fontSize: 13, color: "#64748B", mt: 0.75 }}>
                            Reason: {apt.reason}
                          </Typography>
                        )}

                        <Stack direction="row" spacing={2.5} sx={{ alignItems: "center", flexWrap: "wrap", rowGap: 0.75, mt: 1.5 }}>
                          <Stack direction="row" spacing={0.75} sx={{ alignItems: "center" }}>
                            {apt.consultationType === "online" ? (
                              <Video size={14} strokeWidth={1.75} color="#2855FF" />
                            ) : apt.consultationType === "chat" ? (
                              <MessageCircle size={14} strokeWidth={1.75} color="#2855FF" />
                            ) : (
                              <MapPin size={14} strokeWidth={1.75} color="#6b6b6b" />
                            )}
                            <Typography sx={{ fontSize: 12.5, fontWeight: 500, color: "#475569" }}>
                              {apt.consultationType === "online"
                                ? "Video consultation"
                                : apt.consultationType === "chat"
                                ? "Chat consultation"
                                : "Clinic visit"}
                            </Typography>
                          </Stack>

                          <Stack direction="row" spacing={0.75} sx={{ alignItems: "center" }}>
                            <CreditCard size={14} strokeWidth={1.75} color={apt.paymentStatus === "paid" ? "#047857" : "#B45309"} />
                            <Typography
                              sx={{
                                fontSize: 12.5,
                                fontWeight: 500,
                                color: apt.paymentStatus === "paid" ? "#047857" : "#B45309",
                                fontVariantNumeric: "tabular-nums",
                              }}
                            >
                              {apt.paymentStatus === "paid" ? `Paid ₹${apt.amount || 500}` : "Payment pending"}
                            </Typography>
                          </Stack>
                        </Stack>
                      </Box>
                    </Stack>

                    {/* Right: Unified Action Column */}
                    <Stack
                      direction={{ xs: "row", md: "column" }}
                      spacing={1}
                      sx={{
                        flexWrap: { xs: "wrap", md: "nowrap" },
                        minWidth: { md: 172 },
                        flexShrink: 0,
                        pt: { xs: 1.5, md: 0 },
                        pl: { md: 2.5 },
                        borderTop: { xs: "1px solid #EEF3FA", md: "none" },
                        borderLeft: { md: "1px solid #EEF3FA" },
                      }}
                    >
                      {apt.status === "pending_reschedule_by_doctor" && (
                        <>
                          <MuiButton
                            type="button"
                            variant="contained"
                            disableElevation
                            onClick={() => handleAcceptReschedule(apt._id)}
                            sx={{
                              flex: { xs: 1, md: "none" },
                              height: 36,
                              borderRadius: "9px",
                              bgcolor: "#2855FF",
                              fontSize: 12.5,
                              fontWeight: 500,
                              textTransform: "none",
                              "&:hover": { bgcolor: "#1E44D9" },
                            }}
                          >
                            Accept Suggested Time
                          </MuiButton>
                          <MuiButton
                            type="button"
                            variant="outlined"
                            onClick={() => handleOpenReschedule(apt)}
                            sx={{
                              flex: { xs: 1, md: "none" },
                              height: 36,
                              borderRadius: "9px",
                              borderColor: "#E5E5E5",
                              color: "#0B1D3A",
                              fontSize: 12.5,
                              fontWeight: 500,
                              textTransform: "none",
                              "&:hover": { borderColor: "#2855FF", color: "#2855FF", bgcolor: "#FFFFFF" },
                            }}
                          >
                            Suggest New Time
                          </MuiButton>
                        </>
                      )}

                      {apt.status === "approved_pending_payment" && (
                        <MuiButton
                          type="button"
                          variant="contained"
                          disableElevation
                          onClick={() => handlePayment(apt._id)}
                          sx={{
                            flex: { xs: 1, md: "none" },
                            height: 38,
                            borderRadius: "9px",
                            bgcolor: "#2855FF",
                            fontSize: 13,
                            fontWeight: 600,
                            textTransform: "none",
                            "&:hover": { bgcolor: "#1E44D9" },
                          }}
                        >
                          Pay Now to Book
                        </MuiButton>
                      )}

                      {(apt.status === "confirmed" || apt.status === "scheduled") && (
                        <>
                          {apt.consultationType === "online" ? (
                            <>
                              <MuiButton
                                type="button"
                                variant="contained"
                                disableElevation
                                startIcon={<Video size={14} strokeWidth={2} />}
                                onClick={() => handleStartVideoCall(apt)}
                                sx={{
                                  flex: { xs: 1, md: "none" },
                                  height: 36,
                                  borderRadius: "9px",
                                  bgcolor: "#2855FF",
                                  fontSize: 13,
                                  fontWeight: 500,
                                  textTransform: "none",
                                  "&:hover": { bgcolor: "#1E44D9" },
                                }}
                              >
                                Video Call
                              </MuiButton>
                              <MuiButton
                                type="button"
                                variant="outlined"
                                startIcon={<MessageCircle size={14} strokeWidth={1.85} />}
                                onClick={() => (window.location.href = `/patient/chat?doctorId=${apt.doctor?._id}`)}
                                sx={{
                                  flex: { xs: 1, md: "none" },
                                  height: 36,
                                  borderRadius: "9px",
                                  borderColor: "#E5E5E5",
                                  color: "#0B1D3A",
                                  fontSize: 13,
                                  fontWeight: 500,
                                  textTransform: "none",
                                  "&:hover": { borderColor: "#2855FF", color: "#2855FF", bgcolor: "#FFFFFF" },
                                }}
                              >
                                Chat
                              </MuiButton>
                            </>
                          ) : (
                            <MuiButton
                              type="button"
                              variant="contained"
                              disableElevation
                              startIcon={<MessageCircle size={14} strokeWidth={2} />}
                              onClick={() => (window.location.href = `/patient/chat?doctorId=${apt.doctor?._id}`)}
                              sx={{
                                flex: { xs: 1, md: "none" },
                                height: 36,
                                borderRadius: "9px",
                                bgcolor: "#2855FF",
                                fontSize: 13,
                                fontWeight: 500,
                                textTransform: "none",
                                "&:hover": { bgcolor: "#1E44D9" },
                              }}
                            >
                              Chat
                            </MuiButton>
                          )}
                        </>
                      )}

                      {apt.status !== "cancelled" && apt.status !== "completed" && (
                        <MuiButton
                          type="button"
                          variant="outlined"
                          onClick={() => handleCancelAppointment(apt._id)}
                          sx={{
                            flex: { xs: 1, md: "none" },
                            height: 34,
                            borderRadius: "9px",
                            borderColor: "#FECACA",
                            color: "#B91C1C",
                            bgcolor: "#FFFFFF",
                            fontSize: 12.5,
                            fontWeight: 500,
                            textTransform: "none",
                            "&:hover": { borderColor: "#FCA5A5", bgcolor: "#FEF2F2" },
                          }}
                        >
                          Cancel
                        </MuiButton>
                      )}

                      {(apt.status === "completed" || apt.status === "cancelled") && (
                        <MuiButton
                          type="button"
                          variant="contained"
                          disableElevation
                          onClick={() => setIsBookingModalOpen(true)}
                          sx={{
                            flex: { xs: 1, md: "none" },
                            height: 36,
                            borderRadius: "9px",
                            bgcolor: "#2855FF",
                            fontSize: 13,
                            fontWeight: 500,
                            textTransform: "none",
                            "&:hover": { bgcolor: "#1E44D9" },
                          }}
                        >
                          Book Follow-up
                        </MuiButton>
                      )}
                    </Stack>
                  </Stack>
                </Paper>
              </motion.div>
            );
          })
        ) : (
          <Paper
            elevation={0}
            sx={{
              textAlign: "center",
              py: 7,
              px: 3,
              bgcolor: "#FFFFFF",
              border: "1px dashed #E5E5E5",
              borderRadius: "16px",
            }}
          >
            <Box
              sx={{
                display: "inline-flex",
                width: 48,
                height: 48,
                alignItems: "center",
                justifyContent: "center",
                borderRadius: "12px",
                bgcolor: "#FFFFFF",
                border: "1px solid #EEF3FA",
                mb: 1.75,
              }}
            >
              <CalendarIcon size={22} strokeWidth={1.75} color="#898D94" />
            </Box>
            <Typography sx={{ fontSize: 17, fontWeight: 600, color: "#0B1D3A" }}>
              No appointments found
            </Typography>
            <Typography sx={{ fontSize: 13.5, color: "#6b6b6b", mt: 0.5, mb: 2.5 }}>
              You have no {activeTab} appointments matching these filters
            </Typography>
            {activeTab === "upcoming" && (
              <MuiButton
                type="button"
                variant="contained"
                disableElevation
                onClick={() => setIsBookingModalOpen(true)}
                sx={{
                  borderRadius: "10px",
                  bgcolor: "#2855FF",
                  textTransform: "none",
                  fontSize: 13.5,
                  fontWeight: 500,
                  "&:hover": { bgcolor: "#1E44D9" },
                }}
              >
                Book your first appointment
              </MuiButton>
            )}
          </Paper>
        )}
      </Stack>

      {/* Booking Modal */}
      <Modal isOpen={isBookingModalOpen} onClose={() => setIsBookingModalOpen(false)} title="Book Appointment">
        <form onSubmit={handleBookAppointment} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="doctor">Select Doctor</Label>
            <select
              id="doctor"
              value={formData.doctor}
              onChange={(e) => setFormData({ ...formData, doctor: e.target.value })}
              className="flex h-10 w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
              required
            >
              <option value="" disabled>Select a doctor...</option>
              {doctors.map(doc => (
                <option key={doc._id} value={doc._id}>
                  {formatDoctorName(doc.fullName)} - {doc.specialization}
                </option>
              ))}
            </select>
            {selectedDoc && (
              <div className="p-3 bg-[#f5f5f5] border border-blue-100 rounded-xl flex items-start gap-2.5 mt-1.5 animate-in slide-in-from-top-1 fade-in duration-200">
                <CalendarIcon className="h-4 w-4 text-[#0B1D3A] shrink-0 mt-0.5" />
                <div className="text-xs">
                  <span className="font-bold text-blue-800">Doctor Availability: </span>
                  <span className="text-slate-600 font-medium capitalize">
                    {getAvailabilityText(selectedDoc)}
                  </span>
                </div>
              </div>
            )}
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="date">Date</Label>
              <Input
                id="date"
                type="date"
                value={formData.date}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="time">Time</Label>
              <Input
                id="time"
                type="time"
                value={formData.time}
                onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                required
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="consultationType">Consultation Type</Label>
            <select
              id="consultationType"
              value={formData.consultationType}
              onChange={(e) => setFormData({ ...formData, consultationType: e.target.value })}
              className="flex h-10 w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
            >
              <option value="video">Video Consultation</option>
              <option value="chat">Chat Consultation</option>
              <option value="in-person">In-person Clinic Visit</option>
            </select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="reason">Reason for Visit</Label>
            <Input
              id="reason"
              placeholder="e.g. Regular checkup, Headache..."
              value={formData.reason}
              onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
              required
            />
          </div>
          <div className="pt-4 flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setIsBookingModalOpen(false)}>Cancel</Button>
            <Button type="submit" className="bg-[#2855FF] hover:bg-[#1E44D9] text-white font-medium">Book Appointment</Button>
          </div>
        </form>
      </Modal>

      {/* Patient Reschedule Suggestion Modal */}
      <Modal isOpen={isRescheduleModalOpen} onClose={() => setIsRescheduleModalOpen(false)} title="Suggest Alternative Timing">
        <form onSubmit={handleRescheduleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="patient-res-date">Preferred Date</Label>
            <Input
              id="patient-res-date"
              type="date"
              value={rescheduleData.date}
              onChange={e => setRescheduleData({ ...rescheduleData, date: e.target.value })}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="patient-res-time">Preferred Time</Label>
            <Input
              id="patient-res-time"
              type="time"
              value={rescheduleData.time}
              onChange={e => setRescheduleData({ ...rescheduleData, time: e.target.value })}
              required
            />
          </div>
          <div className="bg-[#f5f5f5] p-3 rounded-lg border border-blue-100 flex items-start gap-2 animate-pulse">
            <CalendarIcon className="h-4 w-4 text-[#0B1D3A] mt-0.5 shrink-0" />
            <p className="text-xs text-blue-800">
              Note: The doctor will see this timing proposal and can approve it to prompt your checkout payment.
            </p>
          </div>
          <div className="flex justify-end gap-2 pt-4 border-t">
            <Button type="button" variant="outline" onClick={() => setIsRescheduleModalOpen(false)}>Cancel</Button>
            <Button type="submit" className="bg-[#2855FF] hover:bg-[#1E44D9] text-white">Suggest to Doctor</Button>
          </div>
        </form>
      </Modal>

      <RateDoctorDialog
        open={ratingDialogOpen}
        onClose={() => {
          setRatingDialogOpen(false)
          if (searchParams.get("rateChatId")) {
            router.replace("/patient/appointments")
          }
        }}
        chatId={ratingTarget?.chatId || null}
        doctorName={ratingTarget?.doctorName}
        specialization={ratingTarget?.specialization}
        mode={ratingTarget?.mode}
      />
    </div>
  )
}

