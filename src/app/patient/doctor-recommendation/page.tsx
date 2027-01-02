"use client";

import { useState, useEffect } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Clock, Calendar, Stethoscope, MessageSquare, Search, MapPin, Star, BadgeCheck } from "lucide-react";
import { useRouter } from "next/navigation";
import Box from "@mui/material/Box";
import MuiButton from "@mui/material/Button";
import InputAdornment from "@mui/material/InputAdornment";
import MenuItem from "@mui/material/MenuItem";
import Paper from "@mui/material/Paper";
import Select from "@mui/material/Select";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import api from "@/lib/apiClient";
import { Modal } from "@/components/ui/modal";
import Link from "next/link";
import { getSocket } from "@/lib/socketClient";
import { useAuth } from "@/context/AuthContext";
import { formatDoctorName } from "@/lib/utils";

const getDoctorInitials = (fullName?: string) => {
  if (!fullName) return "DR";
  const cleaned = fullName.replace(/^dr\.?\s*/i, "").trim();
  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "DR";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
};

type ConsultationMode = "chat" | "voice" | "video";
type ConsultationPricing = Partial<Record<ConsultationMode, number>>;

interface Doctor {
  _id: string;
  fullName?: string;
  specialization?: string;
  hospitalName?: string;
  yearsOfExperience?: number;
  averageRating?: number;
  onlineStatus?: string;
  breakExpiresAt?: string | null;
  dailyBreak?: {
    enabled?: boolean;
    startTime?: string;
    endTime?: string;
  };
  pricingInfo?: {
    effectivePricing?: ConsultationPricing;
  };
  consultationPricing?: ConsultationPricing;
}

interface DoctorStatusPayload {
  doctorId: string;
  status: string;
  breakExpiresAt?: string | null;
}

interface ConsultationChat {
  _id: string;
  status?: string;
  features?: ConsultationMode[];
  paymentStatus?: string;
  isPaid?: boolean;
  scheduledTime?: string;
  doctorCallTime?: string;
}

interface RazorpayOrderData {
  keyId?: string;
  amount?: number | string;
  currency?: string;
  razorpayOrderId?: string;
}

interface RazorpayResult {
  razorpay_order_id?: string;
  razorpay_payment_id?: string;
  razorpay_signature?: string;
  cancelled?: boolean;
  error?: string;
}

interface RazorpayInstance {
  on: (event: string, cb: (resp: { error?: { description?: string } }) => void) => void;
  open: () => void;
}

interface WindowWithRazorpay extends Window {
  Razorpay?: new (options: Record<string, unknown>) => RazorpayInstance;
}

const CONSULTATION_PRICES: Record<ConsultationMode, number> = { chat: 100, voice: 200, video: 300 };
const calculateTotal = (features: ConsultationMode[]) => {
  if (!features || features.length === 0) return 0;
  return CONSULTATION_PRICES[features[0]] || 100;
};
export default function DoctorRecommendation() {
  const prefersReducedMotion = useReducedMotion();
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [specialization, setSpecialization] = useState("All");
  const router = useRouter();
  const { user } = useAuth();

  // Step 1 modal – choose consultation type
  const [consultationModalOpen, setConsultationModalOpen] = useState(false);
  const [pendingDoctorId, setPendingDoctorId] = useState<string | null>(null);
  const [isWaitingForDoctor, setIsWaitingForDoctor] = useState(false);
  const [pendingChatId, setPendingChatId] = useState<string | null>(null);

  // Step 2 modal – simulated checkout
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [pendingFeatures, setPendingFeatures] = useState<ConsultationMode[]>([]);
  const [selectedMode, setSelectedMode] = useState<ConsultationMode>('chat');
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);

  // Consultation Timing Selection
  const [callScheduleType, setCallScheduleType] = useState<'now' | 'scheduled'>('now'); // 'now' or 'scheduled'
  const [scheduledCallTime, setScheduledCallTime] = useState('');

  const pendingDoctor = doctors.find(d => d._id === pendingDoctorId);
  const activeDoctorPricing: ConsultationPricing =
    pendingDoctor?.pricingInfo?.effectivePricing ||
    pendingDoctor?.consultationPricing ||
    CONSULTATION_PRICES;
  const isPendingDoctorBusy = pendingDoctor?.onlineStatus === 'busy';

  const openConsultationModal = (doctorId: string) => {
    const doc = doctors.find(d => d._id === doctorId);
    setPendingDoctorId(doctorId);
    setSelectedMode('chat');
    setCallScheduleType(doc?.onlineStatus === 'busy' ? 'scheduled' : 'now');
    setScheduledCallTime('');
    setConsultationModalOpen(true);
  };

  const loadRazorpayScript = () =>
    new Promise<boolean>((resolve) => {
      if (typeof window !== 'undefined' && (window as WindowWithRazorpay).Razorpay) {
        resolve(true)
        return
      }
      const script = document.createElement('script')
      script.src = 'https://checkout.razorpay.com/v1/checkout.js'
      script.onload = () => resolve(true)
      script.onerror = () => resolve(false)
      document.body.appendChild(script)
    })

  const openRazorpayCheckout = (orderData: RazorpayOrderData) =>
    new Promise<RazorpayResult>((resolve) => {
      const razorpayKey = orderData.keyId
      if (!razorpayKey) {
        resolve({ error: 'Payment gateway key is missing. Please try again later.' })
        return
      }
      const RazorpayCtor = (window as WindowWithRazorpay).Razorpay
      if (!RazorpayCtor) {
        resolve({ error: 'Payment gateway failed to initialize.' })
        return
      }
      const options: Record<string, unknown> = {
        key: razorpayKey,
        amount: Math.round(Number(orderData.amount || 0) * 100),
        currency: orderData.currency || 'INR',
        name: 'MediAI',
        description: 'Consultation Payment',
        order_id: orderData.razorpayOrderId,
        handler: (response: RazorpayResult) => resolve(response),
        modal: { ondismiss: () => resolve({ cancelled: true }) },
        theme: { color: '#0d9488' }
      }
      const rzp = new RazorpayCtor(options)
      rzp.on('payment.failed', (resp) => {
        resolve({ error: resp?.error?.description || 'Payment failed in Razorpay checkout.' })
      })
      rzp.open()
    })

  const ensurePayment = async (featuresArray: ConsultationMode[], doctorId: string | null, chatId: string | null): Promise<{ paid: boolean; error?: string }> => {
    try {
      const { data } = await api.post("/payment/consultation", { features: featuresArray, doctorId, chatId });
      if (data.success && !data.requiresPayment) {
        return { paid: true };
      }
      if (data.requiresPayment) {
        const loaded = await loadRazorpayScript()
        if (!loaded) {
          return { paid: false, error: 'Failed to connect to Razorpay checkout. Check your internet connection or ad blocker.' }
        }
        const response = await openRazorpayCheckout(data.data)
        if (!response || response.cancelled) {
          return { paid: false, error: 'Payment was cancelled.' }
        }
        if (response.error) {
          return { paid: false, error: response.error }
        }
        const verifyRes = await api.post("/payment/consultation", {
          features: featuresArray,
          doctorId,
          chatId,
          razorpay_order_id: response.razorpay_order_id,
          razorpay_payment_id: response.razorpay_payment_id,
          razorpay_signature: response.razorpay_signature
        });
        if (verifyRes.data.success) {
          return { paid: true };
        }
        return { paid: false, error: verifyRes.data?.message || 'Payment verification failed.' };
      }
      return { paid: false, error: data?.message || 'Failed to start payment.' };
    } catch (err: unknown) {
      console.error("Payment error:", err);
      const apiError = err as { response?: { data?: { message?: string } }; message?: string };
      const message = apiError?.response?.data?.message || apiError?.message || 'Payment connection failed. Please try again.';
      return { paid: false, error: message };
    }
  };

  // User picks one mode (chat, voice, or video) → send request to doctor
  const handleRequestConsultation = async () => {
    const effectiveSchedule = isPendingDoctorBusy ? 'scheduled' : callScheduleType;
    if (effectiveSchedule === 'scheduled' && !scheduledCallTime) {
      alert("Please select your preferred date and time for the consultation.");
      return;
    }

    const featuresPayload: ConsultationMode[] = [selectedMode];
    setPendingFeatures(featuresPayload);
    setIsWaitingForDoctor(true);
    try {
      const res = await api.post("/chats/request", {
        doctorId: pendingDoctorId,
        mode: selectedMode,
        features: featuresPayload,
        callScheduleType: effectiveSchedule,
        scheduledTime: effectiveSchedule === 'scheduled' ? scheduledCallTime : undefined
      });
      if (res.data.success) {
        const createdChat = res.data.data;
        setPendingChatId(createdChat._id);
        if (effectiveSchedule === 'scheduled') {
          setIsWaitingForDoctor(false);
          setConsultationModalOpen(false);
          alert(
            `Consultation requested for ${new Date(scheduledCallTime).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}. You will pay when the scheduled time arrives.`
          );
          router.push(`/patient/chat?chatId=${createdChat._id}`);
        }
      }
    } catch (err: unknown) {
      console.error("Failed to request consultation", err);
      setIsWaitingForDoctor(false);
      const apiError = err as { response?: { data?: { message?: string } } };
      alert(apiError?.response?.data?.message || "Failed to send consultation request.");
    }
  };

  // User confirms payment in checkout modal
  const handleConfirmPayment = async () => {
    setIsProcessingPayment(true);
    const result = await ensurePayment(pendingFeatures, pendingDoctorId, pendingChatId);
    
    setIsProcessingPayment(false);
    
    if (result.paid) {
      const chosenMode = pendingFeatures[0] || 'chat';
      if (chosenMode === 'video') {
        router.push(`/patient/video-call?chatId=${pendingChatId}&isVideo=true`);
      } else if (chosenMode === 'voice') {
        router.push(`/patient/video-call?chatId=${pendingChatId}&isVideo=false`);
      } else {
        router.push(`/patient/chat?chatId=${pendingChatId}`);
      }
    } else {
      alert(result.error || "Payment failed. Please try again.");
    }
  };

  const handleStartChat = (doctorId: string) => {
    openConsultationModal(doctorId);
  };

  // Fetch doctors
  useEffect(() => {
    const fetchDoctors = async () => {
      try {
        const res = await api.get("/doctors");
        if (res.data.success) setDoctors(res.data.data);
      } catch (err) {
        console.error("Failed to fetch doctors:", err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchDoctors();
  }, []);

  // Socket for live doctor status and chat acceptance
  useEffect(() => {
    const socket = getSocket();
    if (!socket) return;
    
    const handleConnect = () => {
      if (user?._id || user?.id) {
        socket.emit("joinRoom", `patient_${user._id || user.id}`);
      }
    };

    const handleDoctorStatus = (data: DoctorStatusPayload) => {
      setDoctors((prev) =>
        prev.map((doc) => (doc._id === data.doctorId ? { ...doc, onlineStatus: data.status, breakExpiresAt: data.breakExpiresAt } : doc))
      );
    };

    const handleConsultationResponded = (chat: ConsultationChat) => {
      const mode: ConsultationMode = chat.features?.[0] || 'chat';
      if (chat.status === 'accepted' || (chat.status === 'active' && chat.paymentStatus !== 'paid' && !chat.isPaid)) {
        setPendingFeatures([mode]);
        setPendingChatId(chat._id);
        setConsultationModalOpen(false);
        setIsWaitingForDoctor(false);
        setPaymentModalOpen(true);
      } else if (chat.status === 'active' && (chat.paymentStatus === 'paid' || chat.isPaid)) {
        setConsultationModalOpen(false);
        setIsWaitingForDoctor(false);
        if (mode === 'video') {
          router.push(`/patient/video-call?chatId=${chat._id}&isVideo=true`);
        } else if (mode === 'voice') {
          router.push(`/patient/video-call?chatId=${chat._id}&isVideo=false`);
        } else {
          router.push(`/patient/chat?chatId=${chat._id}`);
        }
      } else if (chat.status === 'rescheduled') {
        setIsWaitingForDoctor(false);
        setConsultationModalOpen(false);
        const when = chat.scheduledTime || (chat.doctorCallTime ? new Date(chat.doctorCallTime).toLocaleString() : 'a later time');
        alert(`The doctor is currently busy and scheduled your consultation for ${when}. You will pay at the scheduled time.`);
        router.push(`/patient/chat?chatId=${chat._id}`);
      } else if (chat.status === 'ended') {
        setIsWaitingForDoctor(false);
        setConsultationModalOpen(false);
        alert("The doctor could not accept your request at this time.");
      }
    };

    socket.on("connect", handleConnect);
    socket.on("doctorStatusChanged", handleDoctorStatus);
    socket.on("consultationResponded", handleConsultationResponded);

    const handleCustomResponded = (e: Event) => {
      const detail = (e as CustomEvent<ConsultationChat>).detail;
      if (detail) handleConsultationResponded(detail);
    };
    window.addEventListener("consultationResponded", handleCustomResponded);

    if (socket.connected && (user?._id || user?.id)) {
      socket.emit("joinRoom", `patient_${user._id || user.id}`);
    }

    return () => {
      socket.off("connect", handleConnect);
      socket.off("doctorStatusChanged", handleDoctorStatus);
      socket.off("consultationResponded", handleConsultationResponded);
      window.removeEventListener("consultationResponded", handleCustomResponded);
    };
  }, [user, router]);

  // Polling fallback when waiting for doctor response to guarantee no infinite spinner
  useEffect(() => {
    let interval: ReturnType<typeof setInterval> | undefined;
    if (isWaitingForDoctor && pendingChatId) {
      interval = setInterval(async () => {
        try {
          const res = await api.get(`/chats/${pendingChatId}`);
          if (res.data.success && res.data.data) {
            const chat = res.data.data;
            if (chat.status === 'active' || chat.status === 'accepted') {
              setConsultationModalOpen(false);
              setIsWaitingForDoctor(false);
              setPaymentModalOpen(true);
              if (interval) clearInterval(interval);
            } else if (chat.status === 'ended' || chat.status === 'rescheduled') {
              setIsWaitingForDoctor(false);
              setConsultationModalOpen(false);
              if (interval) clearInterval(interval);
              alert("The doctor could not accept your request at this time.");
            }
          }
        } catch {
          // Ignore polling errors
        }
      }, 2000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isWaitingForDoctor, pendingChatId]);

  const filteredDoctors = doctors.filter((doc) => {
    const matchesSearch =
      doc.fullName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      doc.specialization?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesSpec = specialization === "All" || doc.specialization === specialization;
    return matchesSearch && matchesSpec;
  });

  const uniqueSpecializations = ["All", ...new Set(doctors.map((d) => d.specialization).filter((spec): spec is string => Boolean(spec)))];

  if (isLoading) {
    return (
      <Box sx={{ display: "flex", flexDirection: "column", height: "60vh", alignItems: "center", justifyContent: "center", gap: 2 }}>
        <div className="size-10 animate-spin rounded-full border-3 border-cobalt border-t-transparent" />
        <Typography sx={{ fontSize: 14, fontWeight: 500, color: "#6b6b6b" }}>
          Finding recommended specialists...
        </Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
      {/* Header */}
      <Stack
        direction={{ xs: "column", sm: "row" }}
        spacing={2}
        sx={{ alignItems: { sm: "flex-end" }, justifyContent: "space-between" }}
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
            Recommended Doctors
          </Typography>
          <Typography sx={{ fontSize: 14, color: "#6b6b6b", mt: 0.5 }}>
            Based on your recent symptom check and medical history
          </Typography>
        </Box>
        <Typography
          sx={{
            fontSize: 13,
            fontWeight: 500,
            color: "#6b6b6b",
            fontVariantNumeric: "tabular-nums",
            flexShrink: 0,
          }}
        >
          {filteredDoctors.length} {filteredDoctors.length === 1 ? "specialist" : "specialists"}
        </Typography>
      </Stack>

      {/* Filter Bar */}
      <Paper
        elevation={0}
        sx={{
          p: 1.5,
          borderRadius: "14px",
          border: "1px solid #E5E5E5",
          bgcolor: "#FFFFFF",
        }}
      >
        <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5}>
          <TextField
            fullWidth
            size="small"
            placeholder="Search doctors, specialties, or clinics"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <Search size={16} strokeWidth={1.75} color="#898D94" />
                  </InputAdornment>
                ),
              },
            }}
            sx={{
              "& .MuiOutlinedInput-root": {
                borderRadius: "10px",
                bgcolor: "#FFFFFF",
                fontSize: 14,
                color: "#0B1D3A",
                "& fieldset": { borderColor: "#E2E8F0" },
                "&:hover fieldset": { borderColor: "#CBD5E1" },
                "&.Mui-focused fieldset": { borderColor: "#2855FF", borderWidth: "1.5px" },
                "&.Mui-focused": { bgcolor: "#FFFFFF" },
              },
            }}
          />

          <Select
            size="small"
            value={specialization}
            onChange={(e) => setSpecialization(e.target.value)}
            displayEmpty
            sx={{
              minWidth: { xs: "100%", sm: 210 },
              borderRadius: "10px",
              bgcolor: "#FFFFFF",
              fontSize: 14,
              color: "#0B1D3A",
              "& .MuiOutlinedInput-notchedOutline": { borderColor: "#E2E8F0" },
              "&:hover .MuiOutlinedInput-notchedOutline": { borderColor: "#CBD5E1" },
              "&.Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: "#2855FF", borderWidth: "1.5px" },
            }}
          >
            {uniqueSpecializations.map((spec) => (
              <MenuItem key={spec} value={spec} sx={{ fontSize: 14 }}>
                {spec === "All" ? "All Specialties" : spec}
              </MenuItem>
            ))}
          </Select>
        </Stack>
      </Paper>

      {/* Doctor Cards Grid */}
      {filteredDoctors.length > 0 ? (
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr", md: "repeat(2, minmax(0, 1fr))", xl: "repeat(3, minmax(0, 1fr))" },
            gap: 2.5,
          }}
        >
          {filteredDoctors.map((doctor, idx) => {
            const isAvailable = doctor.onlineStatus === "available" || !doctor.onlineStatus;
            const isBusy = doctor.onlineStatus === "busy";
            const formatTime12 = (t?: string) => {
              if (!t) return "";
              const [h, m] = t.split(":");
              const hours = parseInt(h, 10);
              const ampm = hours >= 12 ? "PM" : "AM";
              return `${(hours % 12 || 12).toString().padStart(2, "0")}:${m} ${ampm}`;
            };
            const statusText = isAvailable
              ? "Available"
              : isBusy
              ? "Busy (In chat)"
              : doctor.breakExpiresAt
              ? `On break until ${new Date(doctor.breakExpiresAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`
              : doctor.dailyBreak?.enabled
              ? `Break ${formatTime12(doctor.dailyBreak.startTime)}–${formatTime12(doctor.dailyBreak.endTime)}`
              : "On break";

            const statusColors = isAvailable
              ? { dot: "#10B981", text: "#047857", bg: "#ECFDF5", border: "#A7F3D0" }
              : isBusy
              ? { dot: "#EF4444", text: "#B91C1C", bg: "#FEF2F2", border: "#FECACA" }
              : { dot: "#F59E0B", text: "#B45309", bg: "#FFFBEB", border: "#FDE68A" };

            return (
              <motion.div
                key={doctor._id}
                initial={prefersReducedMotion ? false : { opacity: 0, x: 24 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.4, delay: Math.min(idx * 0.06, 0.3), ease: [0.22, 1, 0.36, 1] }}
              >
                <Paper
                  elevation={0}
                  sx={{
                    height: "100%",
                    p: 2.75,
                    borderRadius: "20px",
                    border: "1px solid #E6EEF8",
                    bgcolor: "#FFFFFF",
                    boxShadow: "0 4px 18px -10px rgba(11, 29, 58, 0.08)",
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                    gap: 2.25,
                    transition: "border-color 180ms ease, box-shadow 200ms ease, transform 200ms ease",
                    "&:hover": {
                      borderColor: "#B6CCF8",
                      boxShadow: "0 14px 32px -14px rgba(40, 85, 255, 0.18)",
                      transform: "translateY(-2px)",
                    },
                  }}
                >
                  <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
                    {/* Card Top: Avatar + Status */}
                    <Stack direction="row" spacing={1.5} sx={{ alignItems: "flex-start", justifyContent: "space-between" }}>
                      <Box
                        sx={{
                          width: 56,
                          height: 56,
                          borderRadius: "16px",
                          bgcolor: "#EEF4FF",
                          border: "1px solid #DCE7F5",
                          color: "#2855FF",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          fontSize: 18,
                          fontWeight: 700,
                          letterSpacing: "-0.02em",
                          flexShrink: 0,
                        }}
                      >
                        {getDoctorInitials(doctor.fullName)}
                      </Box>

                      <Box
                        sx={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: 0.75,
                          px: 1.25,
                          py: 0.45,
                          borderRadius: "999px",
                          bgcolor: statusColors.bg,
                          border: `1px solid ${statusColors.border}`,
                          flexShrink: 0,
                        }}
                      >
                        <Box sx={{ width: 6, height: 6, borderRadius: "9999px", bgcolor: statusColors.dot }} />
                        <Typography sx={{ fontSize: 11.5, fontWeight: 600, color: statusColors.text, lineHeight: 1 }}>
                          {statusText}
                        </Typography>
                      </Box>
                    </Stack>

                    {/* Identity */}
                    <Box sx={{ minWidth: 0 }}>
                      <Stack direction="row" spacing={0.75} sx={{ alignItems: "center" }}>
                        <Typography
                          sx={{
                            fontSize: 17.5,
                            fontWeight: 600,
                            color: "#0B1D3A",
                            letterSpacing: "-0.015em",
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            whiteSpace: "nowrap",
                          }}
                        >
                          {formatDoctorName(doctor.fullName)}
                        </Typography>
                        <BadgeCheck size={16} strokeWidth={2} color="#2855FF" style={{ flexShrink: 0 }} aria-label="Verified doctor" />
                      </Stack>

                      <Stack direction="row" spacing={0.75} sx={{ alignItems: "center", mt: 0.4 }}>
                        <Stethoscope size={14} strokeWidth={1.75} color="#2855FF" />
                        <Typography sx={{ fontSize: 13.5, fontWeight: 500, color: "#2855FF" }}>
                          {doctor.specialization || "General Physician"}
                        </Typography>
                      </Stack>
                    </Box>

                    {/* Metadata Card Block */}
                    <Box
                      sx={{
                        p: 1.5,
                        borderRadius: "12px",
                        bgcolor: "#F8FAFF",
                        border: "1px solid #EEF3FA",
                        display: "flex",
                        flexDirection: "column",
                        gap: 1,
                      }}
                    >
                      <Stack direction="row" sx={{ alignItems: "center", justifyContent: "space-between", gap: 1 }}>
                        <Stack direction="row" spacing={0.75} sx={{ alignItems: "center" }}>
                          <Clock size={14} strokeWidth={1.75} color="#64748B" />
                          <Typography sx={{ fontSize: 12.5, fontWeight: 500, color: "#475569", fontVariantNumeric: "tabular-nums" }}>
                            {doctor.yearsOfExperience || 5}+ yrs exp
                          </Typography>
                        </Stack>

                        <Stack direction="row" spacing={0.5} sx={{ alignItems: "center" }}>
                          <Star size={14} fill="#F59E0B" color="#F59E0B" />
                          <Typography sx={{ fontSize: 12.5, fontWeight: 600, color: "#0B1D3A", fontVariantNumeric: "tabular-nums" }}>
                            {Number(doctor.averageRating ?? 4.9).toFixed(1)}
                          </Typography>
                        </Stack>
                      </Stack>

                      <Stack direction="row" spacing={0.75} sx={{ alignItems: "center", minWidth: 0 }}>
                        <MapPin size={14} strokeWidth={1.75} color="#64748B" style={{ flexShrink: 0 }} />
                        <Typography
                          sx={{
                            fontSize: 12.5,
                            color: "#475569",
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            whiteSpace: "nowrap",
                          }}
                        >
                          {doctor.hospitalName || "MediAI Clinic"}
                        </Typography>
                      </Stack>
                    </Box>
                  </Box>

                  {/* Actions Row */}
                  <Stack direction="row" spacing={1.25} sx={{ alignItems: "center", pt: 0.5 }}>
                    <MuiButton
                      component={Link}
                      href="/patient/appointments"
                      variant="contained"
                      disableElevation
                      startIcon={<Calendar size={15} strokeWidth={1.85} />}
                      sx={{
                        flex: 1,
                        height: 40,
                        borderRadius: "10px",
                        bgcolor: "#2855FF",
                        color: "#FFFFFF",
                        fontSize: 13,
                        fontWeight: 500,
                        textTransform: "none",
                        whiteSpace: "nowrap",
                        "&:hover": { bgcolor: "#1E44D9" },
                      }}
                    >
                      Book Appointment
                    </MuiButton>

                    <MuiButton
                      type="button"
                      variant="outlined"
                      onClick={() => handleStartChat(doctor._id)}
                      startIcon={<MessageSquare size={15} strokeWidth={1.85} />}
                      sx={{
                        flex: 1,
                        height: 40,
                        borderRadius: "10px",
                        borderColor: "#DCE7F5",
                        color: "#0B1D3A",
                        bgcolor: "#FFFFFF",
                        fontSize: 13,
                        fontWeight: 500,
                        textTransform: "none",
                        whiteSpace: "nowrap",
                        "&:hover": {
                          borderColor: "#2855FF",
                          color: "#2855FF",
                          bgcolor: "#F8FAFF",
                        },
                      }}
                    >
                      Start Chat
                    </MuiButton>
                  </Stack>
                </Paper>
              </motion.div>
            );
          })}
        </Box>
      ) : (
        <Paper
          elevation={0}
          sx={{
            textAlign: "center",
            py: 8,
            px: 3,
            bgcolor: "#FFFFFF",
            border: "1px dashed #E5E5E5",
            borderRadius: "16px",
          }}
        >
          <Box
            sx={{
              display: "inline-flex",
              width: 52,
              height: 52,
              alignItems: "center",
              justifyContent: "center",
              borderRadius: "14px",
              bgcolor: "#FFFFFF",
              border: "1px solid #EEF3FA",
              mb: 2,
            }}
          >
            <Search size={22} strokeWidth={1.75} color="#898D94" />
          </Box>
          <Typography sx={{ fontSize: 17, fontWeight: 600, color: "#0B1D3A", mb: 0.5 }}>
            No doctors found
          </Typography>
          <Typography sx={{ fontSize: 13.5, color: "#6b6b6b" }}>
            Try adjusting your search filters or specialty selection
          </Typography>
        </Paper>
      )}


      {consultationModalOpen && (
        <Modal isOpen={consultationModalOpen} onClose={() => {
            setConsultationModalOpen(false);
            setIsWaitingForDoctor(false);
        }} title="Consultation">
          {isWaitingForDoctor ? (
            <div className="flex flex-col items-center justify-center p-8 space-y-4">
              <div className="size-10 animate-spin rounded-full border-4 border-cobalt border-t-transparent"></div>
              <p className="text-slate-700 font-medium text-center">Waiting for the doctor to accept your request...</p>
              <p className="text-sm text-slate-500 text-center">You will be prompted to pay once accepted.</p>
            </div>
          ) : (
            <div className="flex flex-col space-y-4 p-4">
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Choose one consultation option</p>
              <div className="space-y-3">
                {[
                  { id: 'chat' as const, label: 'Chat', desc: 'Instant text consultation', price: activeDoctorPricing.chat ?? CONSULTATION_PRICES.chat },
                  { id: 'voice' as const, label: 'Voice Call', desc: 'Audio consultation', price: activeDoctorPricing.voice ?? CONSULTATION_PRICES.voice },
                  { id: 'video' as const, label: 'Video Call', desc: 'Face-to-face HD video', price: activeDoctorPricing.video ?? CONSULTATION_PRICES.video },
                ].map((opt) => {
                  const selected = selectedMode === opt.id;
                  return (
                    <label
                      key={opt.id}
                      className={`flex items-center gap-3 p-4 rounded-xl border cursor-pointer transition-colors ${
                        selected
                          ? 'bg-[#f5f5f5]/70 border-blue-500 shadow-sm'
                          : 'bg-white border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      <input
                        type="radio"
                        name="consultationMode"
                        checked={selected}
                        onChange={() => setSelectedMode(opt.id)}
                        className="size-4 text-[#0B1D3A]"
                      />
                      <div className="flex-1">
                        <span className="font-bold text-slate-800 block">{opt.label}</span>
                        <span className="text-[11px] text-slate-500 uppercase tracking-wider font-bold">{opt.desc}</span>
                      </div>
                      <span className="font-extrabold text-[#0B1D3A]">₹{opt.price}</span>
                    </label>
                  );
                })}

                <div className="bg-[#f5f5f5]/60 p-4 rounded-xl border border-[#0B1D3A]/10 space-y-3">
                  <p className="text-xs font-bold text-blue-900 uppercase tracking-wider">
                    When would you like to consult?
                  </p>
                  {isPendingDoctorBusy && (
                    <p className="text-xs font-medium text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
                      This doctor is currently busy. Please schedule a time—you will only pay when the scheduled consultation starts.
                    </p>
                  )}
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      disabled={isPendingDoctorBusy}
                      onClick={() => setCallScheduleType('now')}
                      className={`py-2 px-3 rounded-lg text-xs font-bold border transition-all disabled:opacity-40 disabled:cursor-not-allowed ${
                        !isPendingDoctorBusy && callScheduleType === 'now'
                          ? 'bg-cobalt text-white border-cobalt shadow-sm'
                          : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      Start Now (Instant)
                    </button>
                    <button
                      type="button"
                      onClick={() => setCallScheduleType('scheduled')}
                      className={`py-2 px-3 rounded-lg text-xs font-bold border transition-all ${
                        isPendingDoctorBusy || callScheduleType === 'scheduled'
                          ? 'bg-cobalt text-white border-cobalt shadow-sm'
                          : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      Schedule for Later
                    </button>
                  </div>

                  {(isPendingDoctorBusy || callScheduleType === 'scheduled') && (
                    <div className="space-y-1.5 pt-1">
                      <label htmlFor="scheduled-call-time" className="text-[11px] font-semibold text-slate-600 block">Select Date & Time:</label>
                      <input
                        id="scheduled-call-time"
                        type="datetime-local"
                        value={scheduledCallTime}
                        onChange={(e) => setScheduledCallTime(e.target.value)}
                        className="w-full h-10 px-3 rounded-lg border border-[#0B1D3A]/12 bg-white text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        min={new Date().toISOString().slice(0, 16)}
                      />
                      <p className="text-[10px] text-[#0B1D3A] font-medium">
                        No payment is taken now. You will receive a reminder to pay at the scheduled time.
                      </p>
                    </div>
                  )}
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 flex flex-col items-start space-y-2">
                <div className="flex justify-between items-center w-full">
                  <span className="font-bold text-slate-600">
                    {isPendingDoctorBusy || callScheduleType === 'scheduled' ? 'Fee Due at Scheduled Time:' : 'Fee Due After Approval:'}
                  </span>
                  <span className="text-2xl font-black text-slate-900">₹{activeDoctorPricing[selectedMode] ?? CONSULTATION_PRICES[selectedMode]}</span>
                </div>
              </div>

              <MuiButton
                fullWidth
                variant="contained"
                disableElevation
                onClick={handleRequestConsultation}
                sx={{
                  py: 1.5,
                  borderRadius: "12px",
                  bgcolor: "#2855FF",
                  fontSize: 15,
                  fontWeight: 600,
                  textTransform: "none",
                  "&:hover": { bgcolor: "#1E44D9" },
                }}
              >
                Request Consultation
              </MuiButton>
            </div>
          )}
        </Modal>
      )}


      {paymentModalOpen && pendingFeatures && pendingFeatures.length > 0 && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
          <div className="w-full max-w-sm mx-4 rounded-2xl overflow-hidden shadow-2xl">
            {/* Dark header */}
            <div className="bg-[#0f172a] px-8 pt-8 pb-6 flex flex-col items-center text-center">
              <div className="size-14 rounded-full bg-blue-500/20 border border-blue-400/30 flex items-center justify-center mb-4">
                <svg className="size-7 text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
              </div>
              <h2 className="text-2xl font-bold text-white mb-1">Consultation Checkout</h2>
              <p className="text-slate-400 text-sm flex items-center gap-1.5">
                <svg className="size-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
                Secure Test Environment
              </p>
            </div>

            {/* White body */}
            <div className="bg-white px-6 py-6 space-y-5">
              {/* Order summary card */}
              <div className="bg-slate-50 rounded-xl p-4 space-y-3">
                <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Order Summary</p>
                <div className="border-b border-slate-200 pb-3">
                  <p className="font-semibold text-slate-800">
                    {pendingFeatures.map(f => f.charAt(0).toUpperCase() + f.slice(1)).join(' + ')} Consultation
                    {" #"}
                    {(pendingChatId ? String(pendingChatId).slice(-8) : "CONSULT").toUpperCase()}
                  </p>
                </div>
                <div className="flex justify-between items-center pt-1">
                  <span className="text-slate-600 font-medium">Total Due:</span>
                  <span className="text-2xl font-bold text-slate-900">₹{calculateTotal(pendingFeatures)}</span>
                </div>
              </div>

              {/* Pay button */}
              <button
                type="button"
                onClick={handleConfirmPayment}
                disabled={isProcessingPayment}
                className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 disabled:cursor-not-allowed text-white font-bold py-3.5 rounded-xl transition-colors text-base shadow-md shadow-indigo-200"
              >
                {isProcessingPayment ? (
                  <>
                    <div className="size-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Processing...
                  </>
                ) : (
                  <>
                    <svg className="size-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                    </svg>
                    Pay ₹{calculateTotal(pendingFeatures)}
                  </>
                )}
              </button>

              {/* Cancel → go back to step 1 */}
              <button
                type="button"
                onClick={() => {
                  setPaymentModalOpen(false);
                  setConsultationModalOpen(true);
                }}
                disabled={isProcessingPayment}
                className="w-full text-slate-500 hover:text-slate-700 font-medium py-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 transition-colors text-sm disabled:opacity-40"
              >
                Cancel
              </button>

              <p className="text-center text-[11px] text-slate-400">
                Payments are processed securely via Razorpay.
              </p>
            </div>
          </div>
        </div>
      )}
    </Box>
  );
}
