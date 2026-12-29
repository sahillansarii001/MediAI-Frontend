"use client"

import { useEffect, useState, useRef, useCallback } from "react"
import { useRouter, usePathname } from "next/navigation"
import { Sidebar } from "@/components/layout/Sidebar"
import { Topbar } from "@/components/layout/Topbar"
import { Modal } from "@/components/ui/modal"
import { Button } from "@/components/ui/button"
import { MessageSquare, Clock, Check, Calendar } from "lucide-react"
import api from "@/lib/apiClient"
import { useAuth } from "@/context/AuthContext"
import { toast } from "react-hot-toast"
import { getSocket } from "@/lib/socketClient"
import { IncomingCallModal } from "@/components/shared/IncomingCallModal"
import { DashboardPageTransition } from "@/components/shared/DashboardMotion"

export default function DoctorLayout({ children }) {
  const router = useRouter()
  const pathname = usePathname()
  const { user, role, token, authLoaded } = useAuth()
  const [isReady, setIsReady] = useState(false)

  // Consultation Request State
  const [incomingRequest, setIncomingRequest] = useState(null)
  const [isRescheduling, setIsRescheduling] = useState(false)
  const [rescheduleTime, setRescheduleTime] = useState("")
  const [globalSocket, setGlobalSocket] = useState(null)
  // Track dismissed/rejected chat IDs so polling never re-shows them
  const dismissedChatIds = useRef(new Set())
  // Preload the notification sound once so there is no gap on second play
  const notificationAudio = useRef(null)
  const lastPlayedRequestId = useRef(null)
  const soundTimers = useRef([])

  useEffect(() => {
    // Eagerly create and load the audio object once on mount
    const audio = new Audio("https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3");
    audio.preload = "auto";
    audio.load();
    notificationAudio.current = audio;
  }, [])

  // Play sound 3 times with a short gap when a NEW incoming request arrives
  useEffect(() => {
    if (
      incomingRequest &&
      incomingRequest._id !== lastPlayedRequestId.current &&
      !pathname.includes(incomingRequest._id)
    ) {
      lastPlayedRequestId.current = incomingRequest._id;

      // Cancel any previous pending repeats
      soundTimers.current.forEach(t => clearTimeout(t));
      soundTimers.current = [];

      const playOnce = () => {
        try {
          if (notificationAudio.current) {
            notificationAudio.current.currentTime = 0;
            notificationAudio.current.play().catch(e => console.log('Audio error:', e));
          }
        } catch (err) {}
      };

      // Play immediately, then repeat 2 more times with 1800ms (medium) gap
      playOnce();
      soundTimers.current.push(setTimeout(playOnce, 1800));
      soundTimers.current.push(setTimeout(playOnce, 3600));
    }

    // If request is dismissed, cancel any scheduled repeats
    if (!incomingRequest) {
      soundTimers.current.forEach(t => clearTimeout(t));
      soundTimers.current = [];
    }
  }, [incomingRequest, pathname])

  useEffect(() => {
    if (authLoaded) {
      if (!token) {
        router.push('/auth/login?role=doctor')
      } else if (role !== 'doctor') {
        router.push(`/${role}/dashboard`)
      } else if (user?.verificationStatus !== 'approved') {
        const status = user?.verificationStatus || 'pending'
        router.push(`/auth/register?role=doctor&status=${status}`)
      } else {
        setIsReady(true)
      }
    }
  }, [authLoaded, token, role, user?.verificationStatus, router])

  // Socket.io Setup
  useEffect(() => {
    const doctorId = user?._id || user?.id;
    if (isReady && role === 'doctor' && doctorId) {
      const socket = getSocket();
      if (!socket) return;
      setGlobalSocket(socket);

      const handleConnect = () => {
        socket.emit("joinRoom", `doctor_${doctorId}`);
      };

      const handleNewChatRequest = (chatData) => {
        if (chatData.status === 'requested') {
          setIncomingRequest(chatData);
          toast.success("New consultation request!");
        }
      };

      const handleCancelChatRequest = (data) => {
        toast.error("Patient cancelled the consultation request");
        setIncomingRequest(prev => {
          if (prev && prev._id === data.chatId) return null;
          return prev;
        });
      };

      const handleUserProfileUpdated = (updatedUser) => {
        const stored = JSON.parse(sessionStorage.getItem("user") || "{}");
        const base = stored.user || stored;
        if (base._id === updatedUser._id || base.id === updatedUser._id) {
          const updatedData = { ...base, ...updatedUser };
          sessionStorage.setItem("user", JSON.stringify(updatedData));
          window.dispatchEvent(new CustomEvent("profileUpdated"));
          toast.success("Your profile was updated by an admin");
        }
      };

      const handleVideoCallReminder = (data) => {
        const mode = data.mode || 'video';
        const modeLabel = mode === 'video' ? 'Video Call' : mode === 'voice' ? 'Voice Call' : 'Chat';
        toast((t) => (
          <div className="flex flex-col gap-2">
            <span className="font-bold text-sm">Scheduled {modeLabel} Reminder</span>
            <span className="text-xs">
              {data.requiresPayment
                ? `Scheduled ${modeLabel.toLowerCase()} with ${data.patientName || 'Patient'} (${data.timeStr}) is due. Waiting for patient payment.`
                : `You have a ${modeLabel.toLowerCase()} consultation with ${data.patientName || 'Patient'} scheduled around ${data.timeStr}.`}
            </span>
            <Button
              size="sm"
              className="bg-[#2855FF] hover:bg-[#1E44D9] text-[#0B1D3A] font-bold text-xs mt-1"
              onClick={() => {
                toast.dismiss(t.id);
                if (data.requiresPayment || mode === 'chat') {
                  router.push(`/doctor/chat/${data.chatId}`);
                } else {
                  router.push(`/doctor/video-call?chatId=${data.chatId}&isVideo=${mode === 'video' ? 'true' : 'false'}`);
                }
              }}
            >
              {data.requiresPayment ? 'Open Waiting Screen' : `Start ${modeLabel}`}
            </Button>
          </div>
        ), { duration: 15000, position: 'top-right' });
      };

      const handleChatPaid = (paidChat) => {
        if (!paidChat?._id) return;
        window.dispatchEvent(new CustomEvent('chatPaid', { detail: paidChat }));
        const features = paidChat.features || ['chat'];
        const isVideoOnly = features.includes('video') && !features.includes('chat');
        const isVoiceOnly = features.includes('voice') && !features.includes('chat');
        if (isVideoOnly) {
          toast.success("Patient has paid! Starting video call...");
          router.push(`/doctor/video-call?chatId=${paidChat._id}&isVideo=true`);
        } else if (isVoiceOnly) {
          toast.success("Patient has paid! Starting voice call...");
          router.push(`/doctor/video-call?chatId=${paidChat._id}&isVideo=false`);
        } else {
          toast.success("Patient has paid! Consultation is now active.");
          if (!window.location.pathname.includes(`/doctor/chat/${paidChat._id}`)) {
            router.push(`/doctor/chat/${paidChat._id}`);
          }
        }
      };

      socket.on("connect", handleConnect);
      socket.on("newChatRequest", handleNewChatRequest);
      socket.on("cancelChatRequest", handleCancelChatRequest);
      socket.on("userProfileUpdated", handleUserProfileUpdated);
      socket.on("videoCallReminder", handleVideoCallReminder);
      socket.on("chat_paid", handleChatPaid);

      if (socket.connected) {
        socket.emit("joinRoom", `doctor_${doctorId}`);
      }

      return () => {
        socket.off("connect", handleConnect);
        socket.off("newChatRequest", handleNewChatRequest);
        socket.off("cancelChatRequest", handleCancelChatRequest);
        socket.off("userProfileUpdated", handleUserProfileUpdated);
        socket.off("videoCallReminder", handleVideoCallReminder);
        socket.off("chat_paid", handleChatPaid);
      };
    }
  }, [isReady, role, user]);

  // Keep a ref to incomingRequest so polling closure isn't stale
  const incomingRequestRef = useRef(incomingRequest)
  useEffect(() => { incomingRequestRef.current = incomingRequest }, [incomingRequest])

  // Polling for incoming consultation requests (Fallback)
  useEffect(() => {
    let interval;
    if (isReady && role === 'doctor') {
      interval = setInterval(async () => {
        try {
          const res = await api.get('/chats/doctor/pending')
          if (res.data.success) {
            if (res.data.data.length > 0) {
              // Filter out any IDs the doctor has already dismissed/rejected
              const newRequest = res.data.data.find(
                (c) => !dismissedChatIds.current.has(c._id)
              )
              const current = incomingRequestRef.current;
              if (newRequest) {
                if (!current || current._id !== newRequest._id) {
                  setIncomingRequest(newRequest)
                }
              } else if (current) {
                setIncomingRequest(null)
              }
            } else if (incomingRequestRef.current) {
              // The request was cancelled or accepted elsewhere
              setIncomingRequest(null)
            }
          }
        } catch (err) { }
      }, 10000) // Poll every 10s as a fallback
    }
    return () => clearInterval(interval)
  }, [isReady, role]) // No longer depends on incomingRequest — uses ref instead

  const [doctorCallTime, setDoctorCallTime] = useState("")

  const isVideoConsultation = incomingRequest?.features?.includes('video')

  const handleAccept = async () => {
    try {
      // Mark as accepted first; backend activates chat/call only after payment completes.
      const payload: Record<string, any> = { status: 'accepted' }
      if (isVideoConsultation && doctorCallTime) {
        payload.doctorCallTime = doctorCallTime
      }

      const res = await api.put(`/chats/${incomingRequest._id}/respond`, payload)
      const updatedChat = res.data?.data
      const isPaid = Boolean(updatedChat?.isPaid || updatedChat?.paymentStatus === 'paid')

      // Only mark busy right away if already paid
      if (isPaid) {
        try {
          await api.patch('/auth/profile', { onlineStatus: 'busy' })
          const stored = JSON.parse(sessionStorage.getItem("user") || "{}")
          const base = stored.user || stored
          const updated = { ...base, onlineStatus: 'busy' }
          sessionStorage.setItem("user", JSON.stringify(updated))
          window.dispatchEvent(new CustomEvent("profileUpdated"))
        } catch (statusErr) {
          console.error("Failed to update status to busy:", statusErr)
        }
      }

      dismissedChatIds.current.add(incomingRequest._id)
      
      const reqId = incomingRequest._id
      const isVideo = isVideoConsultation
      const isScheduledForLater = incomingRequest.callScheduleType === 'scheduled' || !!doctorCallTime

      setIncomingRequest(null)

      if (!isPaid) {
        toast.success("Request accepted. Waiting for patient payment before starting.")
        router.push(`/doctor/chat/${reqId}`)
        return
      }

      toast.success("Consultation accepted!")
      if (isVideo) {
        if (isScheduledForLater) {
          toast.success("Video call scheduled. You will receive a reminder at the designated time.")
          router.push(`/doctor/appointments`)
        } else {
          router.push(`/doctor/video-call?chatId=${reqId}&isVideo=true`)
        }
      } else {
        router.push(`/doctor/chat/${reqId}`)
      }
    } catch (err) {
      toast.error("Failed to accept consultation")
    }
  }

  const handleBusy = async () => {
    try {
      // Mark as ended in DB so it never appears in pending again
      await api.put(`/chats/${incomingRequest._id}/respond`, { status: 'rescheduled', scheduledTime: 'Doctor is busy' })
    } catch (err) {
      // Even if backend fails, still dismiss locally
    } finally {
      dismissedChatIds.current.add(incomingRequest._id)
      setIncomingRequest(null)
      setIsRescheduling(false)
      toast("Request dismissed")
    }
  }

  const handleReschedule = async () => {
    if (!rescheduleTime) return toast.error("Please select a time")
    try {
      await api.put(`/chats/${incomingRequest._id}/respond`, {
        status: 'rescheduled',
        doctorCallTime: rescheduleTime,
        scheduledTime: new Date(rescheduleTime).toLocaleString()
      })
      toast.success("Scheduled! Patient will pay when the scheduled time arrives.")
      dismissedChatIds.current.add(incomingRequest._id)
      setIncomingRequest(null)
      setIsRescheduling(false)
      setRescheduleTime("")
    } catch (err) {
      toast.error("Failed to schedule consultation")
    }
  }

  if (!authLoaded || !isReady) {
    return (
      <div className="h-screen flex flex-col items-center justify-center bg-slate-50">
        <div className="h-10 w-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mb-4"></div>
        <p className="text-slate-600 font-medium">Verifying doctor access...</p>
      </div>
    )
  }

  return (
    <div className="flex h-screen bg-[#2855FF] overflow-hidden">
      <Sidebar role="doctor" />
      <div className="flex flex-col flex-1 overflow-hidden bg-[#FFFFFF] sm:rounded-l-[28px] shadow-[-12px_0_32px_-14px_rgba(8,20,40,0.4)]">
        <Topbar role="doctor" />
        <main className="flex-1 overflow-y-auto overflow-x-hidden p-4 sm:p-7">
          <DashboardPageTransition className="mx-auto max-w-7xl">
            {children}
          </DashboardPageTransition>
        </main>
      </div>

      {/* Incoming Consultation Modal */}
      {incomingRequest && !pathname.includes(incomingRequest._id) && (
        <div className="fixed inset-0 z-100 bg-slate-900/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden animate-in zoom-in-95 fade-in duration-300 border border-slate-100">
            <div className="bg-linear-to-br from-blue-50 to-blue-50 p-8 text-center relative border-b border-slate-100">
              <button
                onClick={handleBusy}
                className="absolute top-4 right-4 h-8 w-8 rounded-full bg-white hover:bg-slate-50 flex items-center justify-center text-slate-400 hover:text-slate-600 font-bold transition-all shadow-sm border border-slate-200"
                title="Decline"
              >✕</button>
              
              <div className="relative mx-auto w-20 h-20 mb-6">
                <div className="absolute inset-0 rounded-full border-2 border-[rgba(11, 29, 58,0.12)] animate-ping"></div>
                <div className="relative h-20 w-20 bg-linear-to-b from-blue-500 to-blue-500 rounded-full flex items-center justify-center shadow-lg shadow-blue-500/30 border-4 border-white">
                  <MessageSquare className="h-8 w-8 text-white" />
                </div>
                <div className="absolute -bottom-1 -right-1 h-5 w-5 bg-[#f5f5f5]0 rounded-full border-4 border-white flex items-center justify-center">
                   <div className="h-2 w-2 bg-white rounded-full animate-pulse"></div>
                </div>
              </div>
              
              <h3 className="text-2xl font-extrabold text-slate-900 tracking-tight">Consultation Request</h3>
              <p className="text-[#0B1D3A] text-sm mt-2 font-medium">{incomingRequest.patient?.fullName} wants to connect with you</p>
            </div>

            <div className="p-8 space-y-6 bg-white">
              <div className="flex items-center gap-4 p-5 bg-slate-50 rounded-2xl border border-slate-100">
                <div className="h-14 w-14 rounded-full bg-blue-100 flex items-center justify-center text-[#0B1D3A] font-bold text-xl border border-[rgba(11, 29, 58,0.12)] shadow-sm">
                  {incomingRequest.patient?.fullName?.charAt(0)}
                </div>
                <div className="flex-1 overflow-hidden">
                  <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider mb-1">Patient</p>
                  <p className="text-xl font-bold text-slate-900 truncate">{incomingRequest.patient?.fullName}</p>
                </div>
              </div>

              {/* Details of selected consultation mode */}
              <div className="p-4 bg-[#f5f5f5] rounded-2xl border border-[rgba(11, 29, 58,0.12)]/70 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-blue-800 uppercase tracking-wider">
                    {incomingRequest.features?.includes('video')
                      ? 'Video Call Consultation'
                      : incomingRequest.features?.includes('voice')
                        ? 'Voice Call Consultation'
                        : 'Chat Consultation'}
                  </span>
                  {incomingRequest.callScheduleType === 'scheduled' && (
                    <span className="text-[10px] bg-blue-200/70 text-blue-900 font-extrabold px-2 py-0.5 rounded-full">
                      Scheduled
                    </span>
                  )}
                </div>

                {incomingRequest.patientScheduledTime && (
                  <div className="text-xs text-blue-950 font-medium">
                    <p className="text-[10px] text-[#0B1D3A] font-bold uppercase">Patient Preferred Time:</p>
                    <p className="font-bold text-sm text-blue-900 mt-0.5">
                      {new Date(incomingRequest.patientScheduledTime).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}
                    </p>
                  </div>
                )}

                {isVideoConsultation && (
                  <div className="space-y-1.5">
                    <label className="text-[11px] font-bold text-slate-700 block">
                      Doctor Calling Time (Optional):
                    </label>
                    <input
                      type="datetime-local"
                      value={doctorCallTime}
                      onChange={(e) => setDoctorCallTime(e.target.value)}
                      className="w-full h-10 px-3 rounded-xl border border-[rgba(11, 29, 58,0.12)] bg-white text-xs font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      min={new Date().toISOString().slice(0, 16)}
                    />
                  </div>
                )}
              </div>

              {isRescheduling ? (
                <div className="space-y-4 animate-in slide-in-from-bottom-2">
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-slate-700">Schedule Consultation Time</label>
                    <input
                      type="datetime-local"
                      className="w-full h-12 px-4 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 text-slate-900 bg-white"
                      value={rescheduleTime}
                      min={new Date().toISOString().slice(0, 16)}
                      onChange={(e) => setRescheduleTime(e.target.value)}
                    />
                    <p className="text-[11px] text-slate-500">Patient will be asked to pay when this scheduled time arrives.</p>
                  </div>
                  <div className="flex gap-3">
                    <Button variant="outline" className="flex-1 h-12 rounded-xl border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-900" onClick={() => setIsRescheduling(false)}>Back</Button>
                    <Button className="flex-1 h-12 rounded-xl bg-[#2855FF] hover:bg-[#1E44D9] text-[#0B1D3A] font-bold" onClick={handleReschedule}>Confirm Time</Button>
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="grid grid-cols-2 gap-3">
                    <Button variant="outline" className="h-12 rounded-xl border-slate-200 bg-white text-slate-700 font-bold hover:bg-slate-50 hover:text-slate-900 transition-all shadow-sm" onClick={() => setIsRescheduling(true)}>
                      Busy / Schedule
                    </Button>
                    <Button className="h-12 rounded-xl bg-[#2855FF] hover:bg-[#1E44D9] text-[#0B1D3A] font-extrabold shadow-lg shadow-blue-600/20 hover:shadow-xl hover:shadow-blue-600/30 transition-all flex items-center justify-center gap-2" onClick={handleAccept}>
                      Accept & Request Pay
                    </Button>
                  </div>
                  <Button variant="ghost" className="w-full h-9 text-xs text-slate-500 hover:text-red-600" onClick={handleBusy}>
                    Dismiss Request
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
      
      {/* Global Incoming Call Modal */}
      {globalSocket && <IncomingCallModal socket={globalSocket} />}
    </div>
  )
}
