"use client"

import { useState, useEffect, useRef } from "react"
import { motion, useReducedMotion } from "framer-motion"
import { useSearchParams, useRouter } from "next/navigation"
import { ChatWindow } from "@/components/shared/ChatWindow"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Video, Phone, Activity, FileText, CheckCircle2, Clock, Calendar, History, Stethoscope, MessageSquare, Trash2, Camera, MapPin, Star } from "lucide-react"
import api from "@/lib/apiClient"
import { toast } from "react-hot-toast"
import { getSocket } from "@/lib/socketClient"
import { IncomingCallModal } from "@/components/shared/IncomingCallModal"
import { RateDoctorDialog } from "@/components/shared/RateDoctorDialog"
import { formatDoctorName } from "@/lib/utils"

export default function DoctorChat() {
  const prefersReducedMotion = useReducedMotion()
  const searchParams = useSearchParams()
  const router = useRouter()
  const doctorId = searchParams.get('doctorId')
  const chatIdParam = searchParams.get('chatId')

  const [doctor, setDoctor] = useState(null)
  const [chat, setChat] = useState(null)
  const [messages, setMessages] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [consultationEnded, setConsultationEnded] = useState(false)
  const [reportReady, setReportReady] = useState(false)
  const [chatHistory, setChatHistory] = useState([])
  const [selectedHistoryChat, setSelectedHistoryChat] = useState(null)
  const [isHistoryModalOpen, setIsHistoryModalOpen] = useState(false)
  const [ratingDialogOpen, setRatingDialogOpen] = useState(false)
  const [ratingTarget, setRatingTarget] = useState<{
    chatId: string
    doctorName: string
    specialization?: string
    mode: "chat" | "voice" | "video"
  } | null>(null)
  const [chatSocket, setChatSocket] = useState(null)
  const [isDoctorTyping, setIsDoctorTyping] = useState(false)
  const [isPaying, setIsPaying] = useState(false)
  const doctorTypingTimerRef = useRef(null)
  const emitTypingTimerRef = useRef(null)

  // Patient Chat History Dashboard States
  const [patientChats, setPatientChats] = useState([])
  const [filterStatus, setFilterStatus] = useState("all")

  const handleDeleteChat = async (chatId) => {
    try {
      const confirmDelete = window.confirm("Are you sure you want to delete this consultation history?")
      if (!confirmDelete) return

      const res = await api.delete(`/chats/${chatId}`)
      if (res.data.success) {
        toast.success("Consultation history deleted successfully")
        setPatientChats(prev => prev.filter(c => c._id !== chatId))
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to delete consultation history")
    }
  }

  // One-time chat initialization when doctorId or chatId changes
  useEffect(() => {
    if (!doctorId && !chatIdParam) return

    const initializeChat = async () => {
      try {
        setIsLoading(true)

        let chatData;
        if (chatIdParam) {
          const chatRes = await api.get(`/chats/${chatIdParam}`);
          chatData = chatRes.data.data;
          if (chatData?.doctor) {
            setDoctor(chatData.doctor);
          }
        } else if (doctorId) {
          const docRes = await api.get(`/doctors/${doctorId}`)
          setDoctor(docRes.data.data)

          const isResuming = searchParams.get('resume') === 'true'
          const chatRes = await api.post('/chats/request', { doctorId, resume: isResuming })
          chatData = chatRes.data.data
        }

        if (!chatData) return;

        // Open call screen directly once the consultation is active and paid
        const chatIsPaid = Boolean(chatData.isPaid || chatData.paymentStatus === 'paid');
        const chatFeatures = chatData.features || ['chat'];
        if (chatIsPaid && chatData.status === 'active' && !chatFeatures.includes('chat')) {
          if (chatFeatures.includes('video')) {
            router.replace(`/patient/video-call?chatId=${chatData._id}&isVideo=true`);
            return;
          }
          if (chatFeatures.includes('voice')) {
            router.replace(`/patient/video-call?chatId=${chatData._id}&isVideo=false`);
            return;
          }
        }

        setChat(chatData)
        const formatted = (chatData.messages || []).map(m => ({
          sender: m.senderModel === 'Doctor' ? 'doctor' : 'user',
          content: m.content,
          imageUrl: m.imageUrl,
          timestamp: m.timestamp,
          _id: m._id
        }))
        setMessages(formatted)

        if (chatData.status === 'ended') setConsultationEnded(true)

        // Fetch chat history with this doctor
        const activeDocId = doctorId || chatData.doctor?._id || chatData.doctor
        if (activeDocId) {
          try {
            const historyRes = await api.get(`/chats/patient/history/${activeDocId}`)
            if (historyRes.data.success) {
              setChatHistory(historyRes.data.data)
            }
          } catch (historyErr) {
            console.error("Failed to fetch chat history:", historyErr)
          }
        }
      } catch (err) {
        toast.error(err.response?.data?.message || "Failed to initialize chat")
      } finally {
        setIsLoading(false)
      }
    }

    initializeChat()
  }, [doctorId, chatIdParam, searchParams])

  // Auto-open history modal when chatId param is present (e.g. from follow-up notification) or redirect to active chat
  useEffect(() => {
    if (!chatIdParam || chatIdParam === 'null' || chatIdParam === 'undefined' || doctorId) return;
    const fetchAndOpenChat = async () => {
      try {
        const res = await api.get(`/chats/${chatIdParam}`);
        if (res.data.success) {
          const chatData = res.data.data;
          
          // If the chat is not ended, ALWAYS redirect to the live chat window!
          if (chatData.status !== 'ended') {
            const docId = chatData.doctor?._id || chatData.doctor;
            router.replace(`/patient/chat?doctorId=${docId}&chatId=${chatData._id}&resume=true`);
            return;
          }

          // Only show past consultation modal if chat is actually ended
          setSelectedHistoryChat(chatData);
          setIsHistoryModalOpen(true);
        }
      } catch (err) {
        console.error('[Follow-up] Failed to load chat:', err);
      }
    };
    fetchAndOpenChat();
  }, [chatIdParam, doctorId, router]);

  // Recurring polling for status, availability, and doctor list updates
  useEffect(() => {
    let interval
    const pollData = async () => {
      if (!doctorId) {
        try {
          const res = await api.get('/chats/patient/all')
          if (res.data.success) {
            setPatientChats(res.data.data)
          }
        } catch (err) {
          console.error("Failed to poll conversations:", err)
        }
      } else {
        try {
          // Only poll doctor details to update their real-time availability/break status
          const docRes = await api.get(`/doctors/${doctorId}`)
          setDoctor(docRes.data.data)
        } catch (err) {
          console.error("Failed to poll doctor details:", err)
        }
      }
    }

    // Initial fetch for patient list if no doctorId
    if (!doctorId) {
      const fetchListOnMount = async () => {
        try {
          setIsLoading(true)
          const res = await api.get('/chats/patient/all')
          if (res.data.success) {
            setPatientChats(res.data.data)
          }
        } catch (err) {
          toast.error("Failed to load your conversations")
        } finally {
          setIsLoading(false)
        }
      }
      fetchListOnMount()
    }

    // Poll every 10 seconds for real-time updates
    interval = setInterval(pollData, 10000)

    return () => clearInterval(interval)
  }, [doctorId])

  // Real-time doctor status via socket
  useEffect(() => {
    if (!doctorId) return;
    const socket = getSocket();
    if (!socket) return;
    const handleDoctorStatus = (data) => {
      if (data.doctorId?.toString() === doctorId) {
        setDoctor(prev => prev ? { ...prev, onlineStatus: data.status, breakExpiresAt: data.breakExpiresAt } : prev);
      }
    };
    socket.on('doctorStatusChanged', handleDoctorStatus);
    return () => {
      socket.off('doctorStatusChanged', handleDoctorStatus);
    };
  }, [doctorId]);

  // Real-time chat messages and consultation status via socket
  useEffect(() => {
    // Don't setup socket if no chat yet or already ended
    if (!chat || !chat._id) return;
    // Don't reconnect if chat is ended — no more events needed
    if (chat.status === 'ended') return;

    const socket = getSocket();
    if (!socket) return;
    setChatSocket(socket);

    const handleConnect = () => {
      socket.emit('joinRoom', `chat_${chat._id}`);
    };

    const handleMessageReceived = (data) => {
      if (data.chatId === chat._id) {
        setIsDoctorTyping(false);
        setMessages(prev => {
          if (prev.some(m => m._id === data.message._id)) return prev;
          return [...prev, {
            sender: data.message.senderModel === 'Doctor' ? 'doctor' : 'user',
            content: data.message.content,
            imageUrl: data.message.imageUrl,
            timestamp: data.message.timestamp,
            status: data.message.status || 'delivered',
            _id: data.message._id
          }];
        });
      }
    };

    const handleMessagesSeen = (data) => {
      if (data.chatId === chat._id) {
        setMessages(prev =>
          prev.map(m => m.sender === 'user' ? { ...m, status: 'seen' } : m)
        );
      }
    };

    const handleDoctorTypingEvent = (data) => {
      if (data.chatId === chat._id && data.senderModel === 'Doctor') {
        setIsDoctorTyping(true);
        if (doctorTypingTimerRef.current) clearTimeout(doctorTypingTimerRef.current);
        doctorTypingTimerRef.current = setTimeout(() => {
          setIsDoctorTyping(false);
        }, 3000);
      }
    };

    const handleDoctorStopTypingEvent = (data) => {
      if (data.chatId === chat._id && data.senderModel === 'Doctor') {
        setIsDoctorTyping(false);
      }
    };

    const handleMessageDeleted = (data) => {
      if (data.chatId === chat._id) {
        setMessages(prev => prev.filter((_, idx) => idx !== data.index));
      }
    };

    const handleConsultationEnded = (data) => {
      if (data.chatId === chat._id) {
        setConsultationEnded(true);
        toast("The consultation has ended", { icon: 'ℹ️' });
        if (!chat?.patientRating?.rating) {
          const mode = chat?.features?.includes('video')
            ? 'video'
            : chat?.features?.includes('voice')
              ? 'voice'
              : 'chat';
          setRatingTarget({
            chatId: chat._id,
            doctorName: doctor?.fullName || chat?.doctor?.fullName || 'Doctor',
            specialization: doctor?.specialization || chat?.doctor?.specialization,
            mode,
          });
          setRatingDialogOpen(true);
        }
      }
    };

    const handleReportReady = (data) => {
      if (data.chatId === chat._id) {
        setReportReady(true);
        toast.success("Your medical report is ready!");
      }
    };

    const handleChatPaid = (updatedChat) => {
      if (updatedChat?._id === chat._id) {
        setChat({ ...updatedChat, isPaid: true, paymentStatus: 'paid' });
        toast.success("Payment confirmed! Your consultation is now active.");
        const paidFeatures = updatedChat.features || ['chat'];
        if (!paidFeatures.includes('chat')) {
          if (paidFeatures.includes('video')) {
            router.push(`/patient/video-call?chatId=${updatedChat._id}&isVideo=true`);
          } else if (paidFeatures.includes('voice')) {
            router.push(`/patient/video-call?chatId=${updatedChat._id}&isVideo=false`);
          }
        }
      }
    };

    const handlePaymentRequired = (payload) => {
      if (!payload?.chatId || payload.chatId === chat._id) {
        toast.error(payload?.message || "Please pay the consultation fee before starting.");
      }
    };

    socket.on('connect', handleConnect);
    socket.on('messageReceived', handleMessageReceived);
    socket.on('messagesSeen', handleMessagesSeen);
    socket.on('typing', handleDoctorTypingEvent);
    socket.on('stopTyping', handleDoctorStopTypingEvent);
    socket.on('messageDeleted', handleMessageDeleted);
    socket.on('consultationEnded', handleConsultationEnded);
    socket.on('reportReady', handleReportReady);
    socket.on('chat_paid', handleChatPaid);
    socket.on('paymentRequired', handlePaymentRequired);

    if (socket.connected) {
      socket.emit('joinRoom', `chat_${chat._id}`);
    }

    const handleConsultationResponded = (updatedChat) => {
      if (updatedChat._id === chat._id) {
        setChat(updatedChat);
        if (updatedChat.status === 'ended') {
          setConsultationEnded(true);
        }
      }
    };
    socket.on('consultationResponded', handleConsultationResponded);

    return () => {
      socket.off('connect', handleConnect);
      socket.off('messageReceived', handleMessageReceived);
      socket.off('messagesSeen', handleMessagesSeen);
      socket.off('typing', handleDoctorTypingEvent);
      socket.off('stopTyping', handleDoctorStopTypingEvent);
      socket.off('messageDeleted', handleMessageDeleted);
      socket.off('consultationEnded', handleConsultationEnded);
      socket.off('reportReady', handleReportReady);
      socket.off('chat_paid', handleChatPaid);
      socket.off('paymentRequired', handlePaymentRequired);
      socket.off('consultationResponded', handleConsultationResponded);
    };
  }, [chat?._id]);

  // Track the currently active chat globally to suppress global popups for this chat
  useEffect(() => {
    if (chat?._id) {
      window.currentActiveChatId = chat._id;
      return () => { window.currentActiveChatId = null; };
    }
  }, [chat?._id]);

  // Polling for chat status and messages (fallback if socket misses an event)
  useEffect(() => {
    let interval;
    if (chat && chat.status !== 'ended') {
      interval = setInterval(async () => {
        try {
          const res = await api.get(`/chats/${chat._id}`)
          const updatedChat = res.data.data
          // Only update if status actually changed to avoid unnecessary re-renders
          setChat(prev => {
            if (
              prev?.status === updatedChat.status &&
              prev?.paymentStatus === updatedChat.paymentStatus &&
              prev?.isPaid === updatedChat.isPaid
            ) return prev;
            return updatedChat;
          })

          // Map backend message format to frontend
          const formattedMessages = updatedChat.messages.map(m => ({
            sender: m.senderModel === 'Doctor' ? 'doctor' : 'user',
            content: m.content,
            imageUrl: m.imageUrl,
            timestamp: m.timestamp,
            status: m.status || 'delivered',
            _id: m._id
          }))
          setMessages(formattedMessages)

          if (updatedChat.status === 'ended') {
            setConsultationEnded(true)
            clearInterval(interval)
          }
        } catch (err) { }
      }, 3000) // Poll every 3s — faster fallback for status changes
    }
    return () => clearInterval(interval)
  }, [chat?._id, chat?.status])

  // Poll for report status once consultation ended
  useEffect(() => {
    let interval;
    if (consultationEnded) {
      const checkReport = async () => {
        try {
          const res = await api.get('/reports/patient')
          if (res.data.success) {
            const hasReport = res.data.data.some(r =>
              (chat && chat.appointment && r.appointment === chat.appointment) ||
              (r.doctor?._id === doctorId || r.doctor === doctorId)
            )
            if (hasReport) {
              setReportReady(true)
              clearInterval(interval)
            }
          }
        } catch (err) {
          console.error("Failed to check report status:", err)
        }
      }
      checkReport()
      interval = setInterval(checkReport, 8000) // Poll every 8s
    }
    return () => clearInterval(interval)
  }, [consultationEnded, chat, doctorId])

  const handlePatientTyping = () => {
    if (!chat?._id) return;
    const socket = getSocket();
    if (!socket) return;
    socket.emit('typing', { chatId: chat._id, senderModel: 'User' });
    if (emitTypingTimerRef.current) clearTimeout(emitTypingTimerRef.current);
    emitTypingTimerRef.current = setTimeout(() => {
      socket.emit('stopTyping', { chatId: chat._id, senderModel: 'User' });
    }, 2500);
  };

  const handleSendMessage = async (content, imageFile) => {
    if (!chat) return
    try {
      if (emitTypingTimerRef.current) clearTimeout(emitTypingTimerRef.current);
      const socket = getSocket();
      if (socket && chat._id) {
        socket.emit('stopTyping', { chatId: chat._id, senderModel: 'User' });
      }

      let imageUrl = null;
      if (imageFile) {
        const formData = new FormData();
        formData.append('image', imageFile);
        const uploadRes = await api.post(`/ai/upload-symptom-image`, formData);
        if (uploadRes.data.success) {
          imageUrl = uploadRes.data.data.url;
        } else {
          throw new Error("Failed to upload image");
        }
      }

      const res = await api.post(`/chats/${chat._id}/messages`, { content, imageUrl })
      // Backend returns updated chat
      const formattedMessages = res.data.data.messages.map(m => ({
        sender: m.senderModel === 'Doctor' ? 'doctor' : 'user',
        content: m.content,
        imageUrl: m.imageUrl,
        timestamp: m.timestamp,
        status: m.status || 'delivered',
        _id: m._id
      }))
      setMessages(formattedMessages)
    } catch (err) {
      const errMsg = err.response?.data?.message || err.message || "Failed to send message"
      toast.error(errMsg)
    }
  }

  const handleEndConsultation = async () => {
    if (!chat) return
    try {
      await api.put(`/chats/${chat._id}/end`)
      setConsultationEnded(true)
      setChat(prev => ({ ...prev, status: 'ended' }))
      toast.success("Consultation ended")
    } catch (err) {
      toast.error("Failed to end consultation")
    }
  }

  const handleDeleteMessage = async (index) => {
    if (!chat) return
    try {
      const res = await api.delete(`/chats/${chat._id}/messages/${index}`)
      const formatted = res.data.data.messages.map(m => ({
        sender: m.senderModel === 'Doctor' ? 'doctor' : 'user',
        content: m.content,
        timestamp: m.timestamp,
        _id: m._id
      }))
      setMessages(formatted)
      toast.success("Message deleted")
    } catch (err) {
      toast.error("Failed to delete message")
    }
  }

  if (isLoading) {
    return <div className="h-[60vh] flex items-center justify-center">Loading consultation...</div>
  }

  if (!doctorId) {
    const filteredChats = patientChats.filter(c => {
      if (filterStatus === "all") return true;
      if (filterStatus === "active") return ['active', 'rescheduled'].includes(c.status);
      if (filterStatus === "requested") return c.status === 'requested';
      if (filterStatus === "ended") return c.status === 'ended';
      return true;
    });

    return (
      <div className="space-y-6 max-w-5xl mx-auto p-4 sm:p-6 animate-in fade-in duration-300">
        {/* Header Section */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#2855FF] text-white p-6 sm:p-8 rounded-2xl shadow-lg relative overflow-hidden">
          <div className="absolute right-0 top-0 translate-x-12 -translate-y-12 w-64 h-64 bg-white/10 rounded-full blur-3xl pointer-events-none" />
          <div className="space-y-2">
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">Your Consultations</h1>
            <p className="text-blue-50 text-sm max-w-xl">
              View your past medical consultations history, check chat transcripts, or resume active conversations with your recommended doctors.
            </p>
          </div>
          <Button
            onClick={() => router.push('/patient/doctor-recommendation')}
            className="shrink-0 bg-white text-[#0B1D3A] hover:bg-[#f5f5f5] font-bold px-6 py-3 rounded-xl shadow-md border border-white/20 transition-all flex items-center gap-2 self-start sm:self-center"
          >
            <Stethoscope className="h-5 w-5" /> Start New Chat
          </Button>
        </div>

        {/* Filter Tabs */}
        <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-2 border-b border-slate-200 pb-3 sm:pb-2">
          {["all", "active", "requested", "ended"].map((tab) => {
            const isActive = filterStatus === tab
            return (
              <motion.button
                key={tab}
                type="button"
                whileTap={prefersReducedMotion ? undefined : { scale: 0.96 }}
                transition={{ type: "spring", stiffness: 500, damping: 30, mass: 0.6 }}
                onClick={() => setFilterStatus(tab)}
                className={`relative px-3 sm:px-4 py-2 sm:py-2.5 rounded-xl sm:rounded-lg text-xs sm:text-sm font-semibold transition-colors duration-200 capitalize text-center whitespace-nowrap cursor-pointer ${
                  isActive
                    ? "text-white"
                    : "bg-slate-50 border border-slate-200/80 text-slate-600 hover:bg-slate-100 sm:bg-transparent sm:border-transparent"
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="patientChatFilterPill"
                    transition={
                      prefersReducedMotion
                        ? { duration: 0 }
                        : { type: "spring", stiffness: 360, damping: 32, mass: 0.6 }
                    }
                    aria-hidden="true"
                    className="absolute inset-0 rounded-xl sm:rounded-lg bg-[#2855FF] shadow-sm"
                  />
                )}
                <span className="relative z-10">
                  {tab === "all" ? "All Chats" : tab === "active" ? "Active Chats" : tab === "requested" ? "Pending Requests" : "Past Consultations"}
                </span>
              </motion.button>
            )
          })}
        </div>

        {/* Conversations Grid */}
        {filteredChats.length === 0 ? (
          <Card className="border-slate-100 shadow-sm py-16 text-center">
            <CardContent className="space-y-4">
              <div className="h-16 w-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto text-slate-400">
                <MessageSquare className="h-8 w-8" />
              </div>
              <div className="space-y-1">
                <h3 className="text-lg font-bold text-slate-800">No conversations found</h3>
                <p className="text-sm text-slate-500 max-w-sm mx-auto">
                  {filterStatus === "all"
                    ? "You haven't initiated any consultations yet. Start one today!"
                    : `You don't have any conversations in the "${filterStatus}" filter.`}
                </p>
              </div>
              {filterStatus === "all" && (
                <Button
                  onClick={() => router.push('/patient/doctor-recommendation')}
                  className="bg-[#2855FF] hover:bg-[#1E44D9] font-bold px-6 rounded-xl"
                >
                  Find a Doctor
                </Button>
              )}
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-8 sm:grid-cols-2">
            {filteredChats.map((c) => {
              const docName = c.doctor?.fullName || "Doctor";
              const spec = c.doctor?.specialization || "General Medicine";
              const lastMsg = c.messages && c.messages.length > 0 ? c.messages[c.messages.length - 1] : null;

              // Status Styling
              let badgeColor = "bg-slate-100 text-slate-700 border-slate-200";
              let badgeText = c.status;
              if (c.status === 'active') {
                badgeColor = "bg-blue-100 text-[#0B1D3A] border-[rgba(11, 29, 58,0.12)]";
                badgeText = "Active Consultation";
              } else if (c.status === 'requested') {
                badgeColor = "bg-amber-100 text-amber-700 border-amber-200 animate-pulse";
                badgeText = "Waiting for Response";
              } else if (c.status === 'rescheduled') {
                badgeColor = "bg-sky-100 text-sky-700 border-sky-200";
                badgeText = "Rescheduled Time";
              } else if (c.status === 'ended') {
                badgeColor = "bg-slate-100 text-slate-600 border-slate-200";
                badgeText = "Completed Session";
              }

              return (
                <Card
                  key={c._id}
                  className="h-full bg-white transition-all duration-300 rounded-[18px] flex flex-col justify-between shadow-sm hover:shadow-md border-0"
                  style={{
                    border: c.status === 'active' ? '1px solid #99f6e4' : '1px solid #e5e7eb',
                    boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.05), 0 2px 4px -2px rgb(0 0 0 / 0.05)'
                  }}
                >
                  <CardContent className="flex-1 flex flex-col justify-start p-5 sm:p-7 gap-4 sm:gap-6">
                    {/* Doctor Info Block */}
                    <div className="flex justify-between items-start sm:items-center gap-3">
                      <div className="flex items-center gap-3.5 min-w-0 flex-1">
                        {/* 52px x 52px Circular Avatar */}
                        <div
                          className="relative rounded-full bg-[#f5f5f5] border-2 border-white shadow-sm shrink-0"
                          style={{ width: '48px', height: '48px', minWidth: '48px', minHeight: '48px' }}
                        >
                          {/* Perfectly Centered Doctor Initial */}
                          <div className="absolute inset-0 flex items-center justify-center text-[#0B1D3A] font-extrabold text-xl leading-none">
                            {docName.charAt(0)}
                          </div>

                          {/* Bottom-Right Status Indicator Dot */}
                          <span
                            className="rounded-full border-2 border-white shadow-sm transition-colors duration-300"
                            style={{
                              position: 'absolute',
                              bottom: '-1px',
                              right: '-1px',
                              width: '14px',
                              height: '14px',
                              backgroundColor: c.status === 'ended'
                                ? '#94a3b8'
                                : c.doctor?.onlineStatus === 'busy'
                                  ? '#ef4444'
                                  : c.doctor?.onlineStatus === 'break'
                                    ? '#f97316'
                                    : '#10b981'
                            }}
                            title={(() => {
                              const formatTime12 = (t) => {
                                if (!t) return '';
                                const [h, m] = t.split(':');
                                const hours = parseInt(h, 10);
                                const ampm = hours >= 12 ? 'PM' : 'AM';
                                const formattedHours = (hours % 12 || 12).toString().padStart(2, '0');
                                return `${formattedHours}:${m} ${ampm}`;
                              };
                              return c.status === 'ended'
                                ? 'Offline / Completed Session'
                                : c.doctor?.onlineStatus === 'break'
                                  ? c.doctor?.breakExpiresAt
                                    ? `On Break (until ${new Date(c.doctor.breakExpiresAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })})`
                                    : c.doctor?.dailyBreak?.enabled
                                      ? `Scheduled Break (${formatTime12(c.doctor.dailyBreak.startTime)} - ${formatTime12(c.doctor.dailyBreak.endTime)})`
                                      : 'On Break'
                                  : 'Active / Available';
                            })()}
                          />
                        </div>
                        <div className="flex flex-col justify-center min-w-0">
                          <h3 className="font-bold text-slate-800 text-[15px] sm:text-base leading-snug truncate">{formatDoctorName(docName)}</h3>
                          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mt-0.5 truncate">{spec}</p>
                        </div>
                      </div>
                      <Badge variant="outline" className={`${badgeColor} py-1 px-2.5 sm:px-3 text-[9px] uppercase font-extrabold tracking-wider sm:tracking-widest rounded-full border shadow-sm shrink-0 self-start sm:self-center whitespace-nowrap`}>
                        {badgeText}
                      </Badge>
                    </div>

                    {/* Doctor Experience, Rating & Facility */}
                    <div className="p-3 rounded-xl bg-[#F8FAFF] border border-[#EEF3FA] flex flex-col gap-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="flex items-center gap-1.5 text-xs font-medium text-slate-600 tabular-nums">
                          <Clock className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                          {c.doctor?.yearsOfExperience || 5}+ yrs exp
                        </span>
                        <span className="flex items-center gap-1 text-xs font-semibold text-[#0B1D3A] tabular-nums">
                          <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400 shrink-0" />
                          {Number(c.doctor?.averageRating ?? 4.9).toFixed(1)}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5 text-xs text-slate-600 min-w-0">
                        <MapPin className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                        <span className="truncate">
                          {c.doctor?.clinicName || c.doctor?.hospitalName || "MediAI Clinic"}
                        </span>
                      </div>
                    </div>

                    {/* Last Message Snippet */}
                    <div
                      className="p-4 rounded-2xl text-xs text-slate-600 leading-relaxed min-h-14 flex items-center"
                      style={{ backgroundColor: '#f8fafc', border: '1px solid #e5e7eb' }}
                    >
                      <span className="line-clamp-2 w-full font-medium">
                        {lastMsg
                          ? `${lastMsg.senderModel === 'Doctor' ? formatDoctorName(docName) : 'You'}: "${lastMsg.content}"`
                          : "No messages in this chat session yet."}
                      </span>
                    </div>

                    {/* Footer Details & CTAs */}
                    <div
                      className="flex flex-col gap-3 pt-4 mt-auto w-full"
                      style={{ borderTop: '1px solid #e5e7eb' }}
                    >
                      {/* Row 1: Date & Time */}
                      <div className="flex items-center justify-between w-full">
                        <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider flex items-center gap-1.5 shrink-0">
                          <Calendar className="h-4 w-4 text-blue-500" />
                          {new Date(c.updatedAt).toLocaleString([], { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' })}
                        </span>
                      </div>

                      {/* Row 2: CTA Buttons */}
                      <div className="flex items-center justify-end gap-2 sm:gap-3 w-full">
                        {c.status === 'ended' ? (
                          <>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => {
                                setSelectedHistoryChat(c)
                                setIsHistoryModalOpen(true)
                              }}
                              className="flex-1 sm:flex-initial text-xs border-[rgba(11, 29, 58,0.12)] text-[#0B1D3A] bg-[#f5f5f5] hover:bg-blue-100 hover:text-blue-800 font-bold px-3 sm:px-4 py-2 rounded-xl transition-all duration-200 shadow-sm h-9 flex items-center justify-center whitespace-nowrap"
                            >
                              <History className="h-3.5 w-3.5 mr-1.5 shrink-0" /> History
                            </Button>

                            <Button
                              size="sm"
                              onClick={() => router.push(`/patient/chat?doctorId=${c.doctor?._id || c.doctor}`)}
                              className="flex-1 sm:flex-initial sm:min-w-32.5 bg-[#2855FF] hover:bg-[#1E44D9] text-white font-bold text-xs px-3 sm:px-4 py-2 rounded-xl transition-all duration-200 shadow-sm h-9 flex items-center justify-center whitespace-nowrap"
                            >
                              Consult Again
                            </Button>

                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleDeleteChat(c._id)}
                              className="border-red-200 text-red-500 bg-red-50/50 hover:bg-red-50 hover:text-red-600 font-bold w-9 p-0 rounded-xl transition-all duration-200 shadow-sm h-9 flex items-center justify-center shrink-0"
                              title="Delete Consultation History"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </>
                        ) : (
                          <Button
                            onClick={() => router.push(`/patient/chat?doctorId=${c.doctor?._id || c.doctor}&resume=true`)}
                            className="w-full sm:w-auto sm:min-w-37.5 bg-[#2855FF] hover:bg-[#1E44D9] font-bold text-white text-xs shadow-md shadow-blue-100/50 px-5 py-2 rounded-xl transition-all duration-200 h-9 flex items-center justify-center shrink-0"
                          >
                            <MessageSquare className="h-3.5 w-3.5 mr-1.5" /> Resume Chat
                          </Button>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}

        {/* Previous Consultation History Modal (Rendered from our shared modal state) */}
        {isHistoryModalOpen && selectedHistoryChat && (
          <div className="fixed inset-0 z-100 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden animate-in zoom-in-95 duration-200 flex flex-col max-h-[80vh]">
              <div className="bg-[#2855FF] p-5 text-white flex justify-between items-center shrink-0">
                <div>
                  <h3 className="text-lg font-bold">Past Consultation</h3>
                  <p className="text-blue-100 text-xs mt-0.5">
                    {new Date(selectedHistoryChat.createdAt).toLocaleString()} with {formatDoctorName(selectedHistoryChat.doctor?.fullName || "Doctor")}
                  </p>
                </div>
                <button
                  onClick={() => {
                    setIsHistoryModalOpen(false)
                    setSelectedHistoryChat(null)
                    // Remove chatId from URL so it doesn't pop up again on refresh
                    router.replace('/patient/chat')
                  }}
                  className="text-white hover:text-blue-100 text-sm font-bold bg-white/10 hover:bg-white/20 h-8 w-8 rounded-full flex items-center justify-center transition-all"
                >
                  ✕
                </button>
              </div>

              <div className="p-6 overflow-y-auto flex-1 space-y-4">
                <div className="space-y-3">
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Chat Transcript</p>
                  <div className="space-y-3 bg-slate-50 p-4 rounded-xl border border-slate-100 max-h-75 overflow-y-auto">
                    {selectedHistoryChat.messages && selectedHistoryChat.messages.length > 0 ? (
                      selectedHistoryChat.messages.map((m, idx) => {
                        const isDoctor = m.senderModel === 'Doctor';
                        return (
                          <div
                            key={idx}
                            className={`flex flex-col ${isDoctor ? 'items-start' : 'items-end'}`}
                          >
                            <span className="text-[10px] text-slate-400 mb-0.5 font-medium">
                              {isDoctor ? formatDoctorName(selectedHistoryChat.doctor?.fullName) : 'You'}
                            </span>
                            <div
                              className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm shadow-sm relative ${isDoctor
                                  ? 'bg-white text-slate-800 border border-slate-100 rounded-tl-none'
                                  : 'bg-[#2855FF] text-white rounded-tr-none'
                                }`}
                            >
                              <div>{m.content}</div>
                              {m.timestamp && (
                                <div className={`text-[9px] mt-1 text-right leading-none ${isDoctor ? 'text-slate-400' : 'text-blue-200'
                                  }`}>
                                  {new Date(m.timestamp).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit', hour12: true })}
                                </div>
                              )}
                            </div>
                          </div>
                        )
                      })
                    ) : (
                      <p className="text-sm text-slate-400 italic text-center py-4">No messages in this session.</p>
                    )}
                  </div>
                </div>
              </div>

              <div className="p-4 border-t border-slate-100 bg-slate-50 flex justify-end shrink-0">
                <Button
                  onClick={() => {
                    setIsHistoryModalOpen(false)
                    setSelectedHistoryChat(null)
                  }}
                  className="bg-slate-200 hover:bg-slate-300 text-slate-700 px-6 rounded-xl font-bold"
                >
                  Close
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  if (!doctor) return null

  // If status is "requested", show waiting screen
  if (chat?.status === 'requested') {
    return (
      <div className="h-[calc(100vh-8rem)] flex items-center justify-center p-4">
        <Card className="max-w-md w-full text-center p-8 space-y-6 shadow-xl border-blue-100">
          <div className="relative mx-auto w-24 h-24">
            <div className="absolute inset-0 rounded-full border-4 border-blue-100 border-t-blue-600 animate-spin" />
            <div className="absolute inset-2 rounded-full bg-slate-100 flex items-center justify-center overflow-hidden">
              <span className="text-3xl font-bold text-[#0B1D3A]">{doctor.fullName.charAt(0)}</span>
            </div>
          </div>
          <div>
            <h2 className="text-2xl font-bold text-slate-900">Requesting Consultation</h2>
            <p className="text-slate-500 mt-2">Waiting for {formatDoctorName(doctor.fullName)} to accept your request...</p>
          </div>
          <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
            <p className="text-xs text-slate-400 uppercase font-bold tracking-wider mb-2">Doctor Availability</p>
            {doctor.onlineStatus === 'busy' ? (
              <div className="flex items-center justify-center gap-2 text-red-600 font-bold">
                <span className="h-2 w-2 rounded-full bg-red-500 animate-pulse" />
                Doctor is busy in another consultation
              </div>
            ) : doctor.onlineStatus === 'break' ? (
              <div className="flex items-center justify-center gap-2 text-orange-600 font-bold">
                <span className="h-2 w-2 rounded-full bg-orange-500 animate-pulse" />
                Doctor is currently on break
              </div>
            ) : (
              <div className="flex items-center justify-center gap-2 text-[#0B1D3A] font-medium">
                <span className="h-2 w-2 rounded-full bg-[#f5f5f5]0 animate-pulse" />
                Doctor is online
              </div>
            )}
          </div>
          {(() => {
            const handleCancelRequest = async () => {
              if (!chat) return
              try {
                await api.put(`/chats/${chat._id}/cancel`)
                toast.success("Request cancelled successfully")
                router.push('/patient/doctor-recommendation')
              } catch (err) {
                toast.error("Failed to cancel request")
              }
            }

            return (
              <Button variant="outline" className="w-full" onClick={handleCancelRequest}>
                Cancel Request
              </Button>
            )
          })()}
        </Card>
      </div>
    )
  }

  // If status is "rescheduled" and there are NO messages, show blocking screen
  if (chat?.status === 'rescheduled' && (!chat.messages || chat.messages.length === 0)) {
    return (
      <div className="h-[calc(100vh-8rem)] flex items-center justify-center p-4">
        <Card className="max-w-md w-full text-center p-8 space-y-6 shadow-xl border-amber-100">
          <div className="h-16 w-16 bg-amber-100 rounded-full flex items-center justify-center mx-auto text-amber-600">
            <Clock className="h-8 w-8" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-slate-900">Doctor is Busy</h2>
            <p className="text-slate-500 mt-2">{formatDoctorName(doctor.fullName)} has declined your consultation request.</p>
          </div>
          <div className="p-5 bg-amber-50 rounded-xl border border-amber-100 text-left">
            <p className="text-xs text-amber-600 uppercase font-bold mb-3">Status</p>
            <div className="flex items-center gap-3 text-slate-900 font-bold text-lg">
              <Calendar className="h-5 w-5 text-amber-600" />
              Doctor is currently busy
            </div>
          </div>
          <p className="text-sm text-slate-500">Please try again later or book a scheduled appointment.</p>
          <Button className="w-full bg-[#2855FF] hover:bg-[#1E44D9]" onClick={() => router.push('/patient/appointments')}>View Appointments</Button>
        </Card>
      </div>
    )
  }

  const loadRazorpayScript = () =>
    new Promise((resolve) => {
      if (typeof window !== 'undefined' && (window as any).Razorpay) {
        resolve(true)
        return
      }
      const script = document.createElement('script')
      script.src = 'https://checkout.razorpay.com/v1/checkout.js'
      script.onload = () => resolve(true)
      script.onerror = () => resolve(false)
      document.body.appendChild(script)
    })

  const handlePayForChat = async () => {
    if (!chat?._id) return
    const featuresToPay = (chat.features && chat.features.length > 0) ? [chat.features[0]] : ['chat']
    const selectedMode = featuresToPay[0]
    const targetDoctorId = doctor?._id || chat.doctor?._id || chat.doctor
    const redirectAfterPay = () => {
      if (selectedMode === 'video') {
        router.push(`/patient/video-call?chatId=${chat._id}&isVideo=true`)
      } else if (selectedMode === 'voice') {
        router.push(`/patient/video-call?chatId=${chat._id}&isVideo=false`)
      }
    }
    setIsPaying(true)
    try {
      const { data } = await api.post('/payment/consultation', {
        features: featuresToPay,
        doctorId: targetDoctorId,
        chatId: chat._id
      })
      if (data.success && !data.requiresPayment) {
        setChat(prev => prev ? { ...prev, paymentStatus: 'paid', isPaid: true, status: 'active' } : prev)
        toast.success('Payment successful! Consultation started.')
        redirectAfterPay()
        return
      }
      if (data.requiresPayment) {
        const loaded = await loadRazorpayScript()
        if (!loaded) {
          toast.error('Failed to connect to Razorpay checkout. Check your internet connection or ad blocker.')
          return
        }
        const razorpayKey = data.data?.keyId || process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID
        if (!razorpayKey) {
          toast.error('Payment gateway key is missing. Please try again later.')
          return
        }
        const rzp = new (window as any).Razorpay({
          key: razorpayKey,
          amount: Math.round(Number(data.data?.amount || 0) * 100),
          currency: data.data?.currency || 'INR',
          name: 'MediAI',
          description: 'Consultation Payment',
          order_id: data.data?.razorpayOrderId,
          handler: async (response: any) => {
            try {
              const verifyRes = await api.post('/payment/consultation', {
                features: featuresToPay,
                doctorId: targetDoctorId,
                chatId: chat._id,
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature
              })
              if (verifyRes.data?.success) {
                setChat(prev => prev ? { ...prev, paymentStatus: 'paid', isPaid: true, status: 'active' } : prev)
                toast.success('Payment successful! Consultation started.')
                redirectAfterPay()
              } else {
                toast.error(verifyRes.data?.message || 'Payment verification failed.')
              }
            } catch (verifyErr: any) {
              toast.error(verifyErr?.response?.data?.message || 'Payment verification failed.')
            } finally {
              setIsPaying(false)
            }
          },
          modal: { ondismiss: () => setIsPaying(false) },
          theme: { color: '#2855FF' }
        })
        rzp.on('payment.failed', (resp: any) => {
          toast.error(resp?.error?.description || 'Payment connection failed. Please try again.')
          setIsPaying(false)
        })
        rzp.open()
        return
      }
      toast.error(data?.message || 'Failed to initiate payment.')
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Payment connection failed. Please try again.')
    } finally {
      setIsPaying(false)
    }
  }

  // Block chatting/calling until the consultation fee is paid (including doctor-scheduled consultations)
  const isChatPaid = Boolean(chat?.isPaid || chat?.paymentStatus === 'paid')
  const isScheduledUnpaid = Boolean(
    chat &&
    chat.status === 'rescheduled' &&
    !isChatPaid &&
    (chat.doctorCallTime || chat.patientScheduledTime)
  )
  if (chat && !isChatPaid && ((!['ended', 'requested', 'rescheduled', 'declined'].includes(chat.status)) || isScheduledUnpaid)) {
    const modePricing = { chat: 100, voice: 200, video: 300 }
    const selectedMode = (chat.features && chat.features.length > 0) ? chat.features[0] : 'chat'
    const fee = chat.amount > 0 ? chat.amount : (modePricing[selectedMode] || 100)
    const scheduledWhen = chat.doctorCallTime || chat.patientScheduledTime
    return (
      <div className="h-[calc(100vh-8rem)] flex items-center justify-center p-4">
        <Card className="max-w-md w-full text-center p-8 space-y-6 shadow-xl border-blue-100">
          <div className="h-16 w-16 bg-[#f5f5f5] rounded-full flex items-center justify-center mx-auto text-[#0B1D3A] font-bold text-2xl">
            ₹
          </div>
          <div>
            <h2 className="text-2xl font-bold text-slate-900">
              {isScheduledUnpaid ? 'Scheduled Consultation' : 'Complete Payment to Start'}
            </h2>
            <p className="text-slate-500 mt-2">
              {isScheduledUnpaid
                ? `${formatDoctorName(doctor.fullName)} scheduled your consultation for ${new Date(scheduledWhen).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}. Pay when the scheduled time arrives to start.`
                : `${formatDoctorName(doctor.fullName)} accepted your consultation. Please pay the fee to start your ${selectedMode === 'video' ? 'video call' : selectedMode === 'voice' ? 'voice call' : 'chat'}.`}
            </p>
          </div>
          <div className="p-4 bg-slate-50 rounded-xl border border-slate-100 flex items-center justify-between text-sm">
            <span className="font-medium text-slate-600 capitalize">
              {selectedMode === 'video' ? 'Video Call' : selectedMode === 'voice' ? 'Voice Call' : 'Chat'} Consultation
            </span>
            <span className="font-bold text-slate-900 text-lg">₹{fee}</span>
          </div>
          <div className="space-y-3">
            <Button
              className="w-full bg-[#2855FF] hover:bg-[#1E44D9] text-white font-semibold"
              onClick={handlePayForChat}
              disabled={isPaying}
            >
              {isPaying ? 'Connecting to payment...' : `Pay ₹${fee} to Start`}
            </Button>
            <Button variant="outline" className="w-full" onClick={() => router.push('/patient/doctor-recommendation')}>
              Back to Doctors
            </Button>
          </div>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-[calc(100vh-8rem)] md:h-[calc(100vh-8rem)] flex flex-col md:flex-row gap-6">
      {/* Main Chat Area */}
      <div className="flex flex-col h-[75vh] md:h-full w-full md:w-8/12">
        {chat?.status === 'rescheduled' && chat.messages?.length > 0 && (
          <div className="mb-4 p-4 bg-amber-50 border border-amber-200 rounded-xl flex items-center gap-3 text-amber-800 text-sm font-semibold shadow-sm animate-in slide-in-from-top duration-300 shrink-0">
            <Clock className="h-5 w-5 text-amber-500 animate-pulse" />
            <span>{formatDoctorName(doctor.fullName)} has rescheduled your consultation to {chat.scheduledTime || "To be confirmed"}. You can still read their messages here.</span>
          </div>
        )}
        {doctor?.onlineStatus === 'break' && (
          <div className="mb-4 p-4 bg-orange-50 border border-orange-200 rounded-xl flex items-center gap-3 text-orange-800 text-sm font-semibold shadow-sm animate-in slide-in-from-top duration-300 shrink-0">
            <Clock className="h-5 w-5 text-orange-500 animate-pulse" />
            <span>{formatDoctorName(doctor.fullName)} is currently on break. You can compose messages, but they will not be sent until the break ends.</span>
          </div>
        )}
        <ChatWindow
          title={`Consultation with ${formatDoctorName(doctor.fullName)}`}
          subtitle={(() => {
            const formatTime12 = (t) => {
              if (!t) return '';
              const [h, m] = t.split(':');
              const hours = parseInt(h, 10);
              const ampm = hours >= 12 ? 'PM' : 'AM';
              const formattedHours = (hours % 12 || 12).toString().padStart(2, '0');
              return `${formattedHours}:${m} ${ampm}`;
            };
            return `${doctor.specialization} \u2022 ${(doctor.onlineStatus === 'available' || !doctor.onlineStatus)
                ? 'Available'
                : doctor.onlineStatus === 'busy'
                  ? 'Busy (In Consultation)'
                  : doctor.breakExpiresAt
                    ? `On Break (until ${new Date(doctor.breakExpiresAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })})`
                    : doctor.dailyBreak?.enabled
                      ? `Scheduled Break (${formatTime12(doctor.dailyBreak.startTime)} - ${formatTime12(doctor.dailyBreak.endTime)})`
                      : 'On Break'
              }`;
          })()}
          messages={messages}
          onSendMessage={handleSendMessage}
          onDeleteMessage={!consultationEnded ? handleDeleteMessage : undefined}
          onTyping={handlePatientTyping}
          isTyping={isDoctorTyping}
          typingText={`${formatDoctorName(doctor.fullName)} is typing...`}
          disabled={consultationEnded || chat?.status !== 'active' || !isChatPaid}
          headerRight={
            <div className="flex items-center gap-2">
              {(chat?.features || []).includes('voice') && (
                <Button variant="ghost" size="icon" className="text-slate-600" disabled={!isChatPaid} onClick={() => router.push(`/patient/video-call?chatId=${chat._id}&isVideo=false`)}>
                  <Phone className="h-5 w-5" />
                </Button>
              )}
              {(chat?.features || []).includes('video') && (
                <Button variant="ghost" size="icon" className="text-slate-600 bg-slate-100" disabled={!isChatPaid} onClick={() => router.push(`/patient/video-call?chatId=${chat._id}&isVideo=true`)}>
                  <Video className="h-5 w-5" />
                </Button>
              )}
              {!consultationEnded && (
                <Button variant="danger" size="sm" onClick={handleEndConsultation}>
                  End
                </Button>
              )}
            </div>
          }
        />

        {!consultationEnded && (
          <div className="mt-4 flex items-center justify-center gap-2 text-xs font-medium text-slate-500 bg-white border border-slate-200 py-2 px-4 rounded-full self-center shadow-sm">
            <Activity className="h-4 w-4 text-blue-500 animate-pulse" />
            AI is silently taking clinical notes
          </div>
        )}
      </div>

      {/* Sidebar Area */}
      <div className="w-full md:w-4/12 h-full overflow-y-auto space-y-4">
        {consultationEnded ? (
          <Card className="border-[rgba(11, 29, 58,0.12)] bg-[#f5f5f5]">
            <CardContent className="p-6 text-center">
              <div className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-blue-100 mb-4">
                <CheckCircle2 className="h-6 w-6 text-[#0B1D3A]" />
              </div>
              <h3 className="text-lg font-semibold text-slate-900 mb-1">Consultation Ended</h3>
              <p className="text-sm text-slate-600 mb-4">Thank you for your time.</p>

              {!reportReady ? (
                <div className="p-3 bg-white rounded-lg border border-blue-100 text-sm flex items-center justify-center gap-2 text-[#0B1D3A] font-medium">
                  <Activity className="h-4 w-4 animate-spin" />
                  AI drafting report for doctor review...
                </div>
              ) : (
                <div className="space-y-3 animate-in fade-in">
                  <div className="p-3 bg-white rounded-lg border border-blue-100 text-sm flex items-center justify-between">
                    <span className="font-medium text-slate-900 flex items-center gap-2">
                      <FileText className="h-4 w-4 text-[#0B1D3A]" /> Medical Report
                    </span>
                    <Badge variant="success">Verified</Badge>
                  </div>
                  <Button className="w-full" onClick={() => router.push('/patient/reports')}>View Final Report</Button>
                </div>
              )}

              <div className="mt-4 pt-4 border-t border-slate-200">
                {chat?.patientRating?.rating ? (
                  <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-xs font-semibold">
                    <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-500" />
                    Rated {chat.patientRating.rating}/5
                  </div>
                ) : (
                  <Button
                    variant="outline"
                    className="w-full border-[#DCE7F5] bg-white hover:bg-[#EFF4FF] text-[#1E44D9] font-semibold"
                    onClick={() => {
                      const mode = chat?.features?.includes('video')
                        ? 'video'
                        : chat?.features?.includes('voice')
                          ? 'voice'
                          : 'chat';
                      setRatingTarget({
                        chatId: chat._id,
                        doctorName: doctor?.fullName || chat?.doctor?.fullName || 'Doctor',
                        specialization: doctor?.specialization || chat?.doctor?.specialization,
                        mode,
                      });
                      setRatingDialogOpen(true);
                    }}
                  >
                    <Star className="h-4 w-4 mr-2 text-amber-500 fill-amber-400" />
                    Rate Doctor
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardContent className="p-6 text-center">
              <div className="h-20 w-20 mx-auto rounded-full bg-[#f5f5f5] flex items-center justify-center overflow-hidden mb-4 border-2 border-white shadow-sm">
                <span className="text-3xl font-bold text-[#0B1D3A]">{doctor.fullName.charAt(0)}</span>
              </div>
              <h3 className="text-lg font-semibold text-slate-900">{formatDoctorName(doctor.fullName)}</h3>
              <p className="text-sm text-slate-500 mb-2">{doctor.specialization}</p>
              <Badge
                className="font-extrabold text-[9px] uppercase px-2.5 py-0.5 border shadow-sm"
                style={{
                  color: (doctor.onlineStatus === 'available' || !doctor.onlineStatus) ? '#10b981' : doctor.onlineStatus === 'busy' ? '#ef4444' : '#f97316',
                  borderColor: (doctor.onlineStatus === 'available' || !doctor.onlineStatus) ? '#a7f3d0' : doctor.onlineStatus === 'busy' ? '#fecaca' : '#fed7aa',
                  backgroundColor: (doctor.onlineStatus === 'available' || !doctor.onlineStatus) ? '#ecfdf5' : doctor.onlineStatus === 'busy' ? '#fef2f2' : '#fff7ed'
                }}
              >
                {(() => {
                  const formatTime12 = (t) => {
                    if (!t) return '';
                    const [h, m] = t.split(':');
                    const hours = parseInt(h, 10);
                    const ampm = hours >= 12 ? 'PM' : 'AM';
                    const formattedHours = (hours % 12 || 12).toString().padStart(2, '0');
                    return `${formattedHours}:${m} ${ampm}`;
                  };
                  return (doctor.onlineStatus === 'available' || !doctor.onlineStatus)
                    ? '🟢 Available'
                    : doctor.onlineStatus === 'busy'
                      ? '🔴 Busy (In Chat)'
                      : doctor.breakExpiresAt
                        ? `🟠 On Break (until ${new Date(doctor.breakExpiresAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })})`
                        : doctor.dailyBreak?.enabled
                          ? `🟠 Scheduled Break (${formatTime12(doctor.dailyBreak.startTime)} - ${formatTime12(doctor.dailyBreak.endTime)})`
                          : '🟠 On Break';
                })()}
              </Badge>
            </CardContent>
          </Card>
        )}

        <Card>
          <CardContent className="p-5">
            <h4 className="font-semibold text-slate-900 mb-3 text-sm">Patient Context</h4>
            <div className="space-y-3">
              <div className="p-3 bg-slate-50 rounded-lg border border-slate-100">
                <p className="text-xs font-semibold text-slate-500 uppercase mb-1 text-[10px]">Medical History Summary</p>
                <p className="text-sm text-slate-700">Detailed AI analysis will appear here as you chat.</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {chatHistory.length > 0 && (
          <Card>
            <CardContent className="p-5">
              <h4 className="font-semibold text-slate-900 mb-3 text-sm flex items-center gap-1.5">
                <History className="h-4 w-4 text-[#0B1D3A]" />
                Previous Consultations
              </h4>
              <div className="space-y-2 max-h-55 overflow-y-auto pr-1">
                {chatHistory.map((pastChat) => (
                  <div
                    key={pastChat._id}
                    className="p-3 bg-slate-50 hover:bg-[#f5f5f5]/50 rounded-lg border border-slate-100 cursor-pointer transition-all flex justify-between items-center"
                    onClick={() => {
                      setSelectedHistoryChat(pastChat)
                      setIsHistoryModalOpen(true)
                    }}
                  >
                    <div>
                      <p className="text-xs font-semibold text-slate-700">
                        {new Date(pastChat.createdAt).toLocaleDateString()}
                      </p>
                      <p className="text-[10px] text-slate-400 mt-0.5">
                        {pastChat.messages?.length || 0} messages
                      </p>
                    </div>
                    <Button variant="ghost" size="sm" className="h-7 text-xs text-[#0B1D3A] hover:text-[#0B1D3A] font-medium px-2.5 hover:bg-[#f5f5f5] rounded-lg">
                      View
                    </Button>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Previous Consultation History Modal */}
      {isHistoryModalOpen && selectedHistoryChat && (
        <div className="fixed inset-0 z-100 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden animate-in zoom-in-95 duration-200 flex flex-col max-h-[80vh]">
            <div className="bg-[#2855FF] p-5 text-white flex justify-between items-center shrink-0">
              <div>
                <h3 className="text-lg font-bold">Past Consultation</h3>
                <p className="text-blue-100 text-xs mt-0.5">
                  {new Date(selectedHistoryChat.createdAt).toLocaleString()} with {formatDoctorName(doctor.fullName)}
                </p>
              </div>
              <button
                onClick={() => {
                  setIsHistoryModalOpen(false)
                  setSelectedHistoryChat(null)
                }}
                className="text-white hover:text-blue-100 text-sm font-bold bg-white/10 hover:bg-white/20 h-8 w-8 rounded-full flex items-center justify-center transition-all"
              >
                ✕
              </button>
            </div>

            <div className="p-6 overflow-y-auto flex-1 space-y-4">
              <div className="space-y-3">
                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Chat Transcript</p>
                <div className="space-y-3 bg-slate-50 p-4 rounded-xl border border-slate-100 max-h-75 overflow-y-auto">
                  {selectedHistoryChat.messages && selectedHistoryChat.messages.length > 0 ? (
                    selectedHistoryChat.messages.map((m, idx) => {
                      const isDoctor = m.senderModel === 'Doctor';
                      return (
                        <div
                          key={idx}
                          className={`flex flex-col ${isDoctor ? 'items-start' : 'items-end'}`}
                        >
                          <span className="text-[10px] text-slate-400 mb-0.5 font-medium">
                            {isDoctor ? formatDoctorName(doctor.fullName) : 'You'}
                          </span>
                          <div
                            className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm shadow-sm relative ${isDoctor
                                ? 'bg-white text-slate-800 border border-slate-100 rounded-tl-none'
                                : 'bg-[#2855FF] text-white rounded-tr-none'
                              }`}
                          >
                            <div>{m.content}</div>
                            {m.timestamp && (
                              <div className={`text-[9px] mt-1 text-right leading-none ${isDoctor ? 'text-slate-400' : 'text-blue-200'
                                }`}>
                                {new Date(m.timestamp).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit', hour12: true })}
                              </div>
                            )}
                          </div>
                        </div>
                      )
                    })
                  ) : (
                    <p className="text-sm text-slate-400 italic text-center py-4">No messages in this session.</p>
                  )}
                </div>
              </div>
            </div>

            <div className="p-4 border-t border-slate-100 bg-slate-50 flex justify-end shrink-0">
              <Button
                onClick={() => {
                  setIsHistoryModalOpen(false)
                  setSelectedHistoryChat(null)
                }}
                className="bg-slate-200 hover:bg-slate-300 text-slate-700 px-6 rounded-xl"
              >
                Close
              </Button>
            </div>
          </div>
        </div>
      )}
      
      <RateDoctorDialog
        open={ratingDialogOpen}
        onClose={() => setRatingDialogOpen(false)}
        chatId={ratingTarget?.chatId || null}
        doctorName={ratingTarget?.doctorName}
        specialization={ratingTarget?.specialization}
        mode={ratingTarget?.mode}
        onRated={({ rating, review }) => {
          setChat((prev) =>
            prev ? { ...prev, patientRating: { rating, review, ratedAt: new Date().toISOString() } } : prev
          );
        }}
      />

      {/* Incoming Call Modal */}
      <IncomingCallModal socket={chatSocket} />
    </div>
  )
}
