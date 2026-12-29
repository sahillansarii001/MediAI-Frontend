"use client"

import { useState, useEffect } from "react"
import { motion, useReducedMotion } from "framer-motion"
import { Bell, XCircle, CalendarCheck, CheckCircle, Trash2, CheckCheck, Check, FileText, CreditCard, ArrowUpRight } from "lucide-react"
import Box from "@mui/material/Box"
import Divider from "@mui/material/Divider"
import IconButton from "@mui/material/IconButton"
import MuiButton from "@mui/material/Button"
import Paper from "@mui/material/Paper"
import Stack from "@mui/material/Stack"
import Tooltip from "@mui/material/Tooltip"
import Typography from "@mui/material/Typography"
import Link from "next/link"
import api from "@/lib/apiClient"

export default function NotificationsPage() {
  const prefersReducedMotion = useReducedMotion()
  const [notifications, setNotifications] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [filter, setFilter] = useState("all") // all, unread, appointment

  const fetchNotifications = async () => {
    try {
      setIsLoading(true)
      const res = await api.get('/notifications')
      if (res.data.success) {
        setNotifications(res.data.data.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()))
      }
    } catch (err) {
      console.error("Failed to fetch notifications:", err)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchNotifications()

    const handleCancelledEvent = () => {
      console.log("[NotificationsPage] Received appointmentCancelled custom event. Hot-reloading...");
      fetchNotifications()
    }
    window.addEventListener("appointmentCancelled", handleCancelledEvent)

    return () => {
      window.removeEventListener("appointmentCancelled", handleCancelledEvent)
    }
  }, [])

  const handleMarkAsRead = async (id) => {
    const previous = notifications
    setNotifications((prev) =>
      prev.map((n) => (n._id === id ? { ...n, isRead: true } : n))
    )
    try {
      await api.patch(`/notifications/${id}/read`)
    } catch (err) {
      console.error("Failed to mark as read:", err)
      setNotifications(previous)
    }
  }

  const handleDelete = async (id) => {
    const previous = notifications
    setNotifications((prev) => prev.filter((n) => n._id !== id))
    try {
      await api.delete(`/notifications/${id}`)
    } catch (err) {
      console.error("Failed to delete notification:", err)
      setNotifications(previous)
    }
  }

  const handleMarkAllAsRead = async () => {
    const unreadNotifs = notifications.filter((n) => !n.isRead)
    if (unreadNotifs.length === 0) return
    const previous = notifications
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })))
    try {
      await Promise.all(unreadNotifs.map((n) => api.patch(`/notifications/${n._id}/read`)))
    } catch (err) {
      console.error("Failed to mark all as read:", err)
      setNotifications(previous)
    }
  }

  const filteredNotifications = notifications.filter(notif => {
    if (filter === "unread") return !notif.isRead
    if (filter === "appointment") return notif.type?.includes('appointment')
    return true
  })

  const unreadCount = notifications.filter(n => !n.isRead).length
  const appointmentCount = notifications.filter(n => n.type?.includes('appointment')).length

  const getNotificationVisual = (notif) => {
    const type = notif.type || ""
    const title = (notif.title || "").toLowerCase()
    if (type === "appointment_cancel") {
      return { icon: <XCircle size={18} strokeWidth={1.75} />, color: "#B91C1C", bg: "#FEF2F2", border: "#FECACA" }
    }
    if (type === "appointment_update") {
      return { icon: <CalendarCheck size={18} strokeWidth={1.75} />, color: "#B45309", bg: "#FFFBEB", border: "#FDE68A" }
    }
    if (type === "appointment_confirm" || type.includes("appointment")) {
      return { icon: <CheckCircle size={18} strokeWidth={1.75} />, color: "#2855FF", bg: "#f5f5f5", border: "#D4D4D4" }
    }
    if (title.includes("payment") || type.includes("payment")) {
      return { icon: <CreditCard size={18} strokeWidth={1.75} />, color: "#047857", bg: "#ECFDF5", border: "#A7F3D0" }
    }
    if (title.includes("report") || type.includes("report")) {
      return { icon: <FileText size={18} strokeWidth={1.75} />, color: "#2855FF", bg: "#f5f5f5", border: "#D4D4D4" }
    }
    return { icon: <Bell size={18} strokeWidth={1.75} />, color: "#2855FF", bg: "#f5f5f5", border: "#D4D4D4" }
  }

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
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
            Notifications
          </Typography>
          <Typography sx={{ fontSize: 14, color: "#6b6b6b", mt: 0.5 }}>
            Stay updated with your appointments and health updates
          </Typography>
        </Box>

        {unreadCount > 0 && (
          <MuiButton
            type="button"
            variant="outlined"
            onClick={handleMarkAllAsRead}
            startIcon={<CheckCheck size={15} strokeWidth={1.85} />}
            sx={{
              height: 38,
              px: 2,
              borderRadius: "10px",
              borderColor: "#E5E5E5",
              bgcolor: "#FFFFFF",
              color: "#0B1D3A",
              fontSize: 13.5,
              fontWeight: 500,
              textTransform: "none",
              alignSelf: { xs: "flex-start", sm: "auto" },
              "&:hover": { borderColor: "#2855FF", color: "#2855FF", bgcolor: "#FFFFFF" },
            }}
          >
            Mark all as read
          </MuiButton>
        )}
      </Stack>

      {/* Compact Segmented Filter Bar */}
      <Box
        sx={{
          display: "inline-flex",
          p: 0.5,
          borderRadius: "10px",
          bgcolor: "#EEF3FA",
          alignSelf: "flex-start",
          flexWrap: "wrap",
          gap: 0.25,
        }}
      >
        {[
          { id: "all", label: "All", count: notifications.length },
          { id: "unread", label: "Unread", count: unreadCount },
          { id: "appointment", label: "Appointments", count: appointmentCount },
        ].map((tab) => {
          const isSelected = filter === tab.id
          return (
            <MuiButton
              key={tab.id}
              type="button"
              size="small"
              onClick={() => setFilter(tab.id)}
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
          )
        })}
      </Box>

      {/* Notifications Feed */}
      {isLoading ? (
        <Box sx={{ py: 8, textAlign: "center" }}>
          <div className="h-9 w-9 mx-auto animate-spin rounded-full border-3 border-[#2855FF] border-t-transparent mb-3" />
          <Typography sx={{ fontSize: 14, color: "#6b6b6b" }}>Loading notifications...</Typography>
        </Box>
      ) : filteredNotifications.length > 0 ? (
        <Paper
          elevation={0}
          sx={{
            borderRadius: "16px",
            border: "1px solid #E5E5E5",
            bgcolor: "#FFFFFF",
            overflow: "hidden",
          }}
        >
          {filteredNotifications.map((notif, idx) => {
            const visual = getNotificationVisual(notif)
            const isUnread = !notif.isRead
            return (
              <Box key={notif._id}>
                {idx > 0 && <Divider sx={{ borderColor: "#EEF3FA" }} />}
                <motion.div
                  initial={prefersReducedMotion ? false : { opacity: 0, x: 22 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.36, delay: Math.min(idx * 0.045, 0.25), ease: [0.22, 1, 0.36, 1] }}
                >
                  <Box
                    sx={{
                      px: { xs: 2, sm: 3 },
                      py: { xs: 2, sm: 2.25 },
                      bgcolor: isUnread ? "#FFFFFF" : "#FFFFFF",
                      borderLeft: isUnread ? "3px solid #2855FF" : "3px solid transparent",
                      transition: "background-color 160ms ease",
                      "&:hover": {
                        bgcolor: isUnread ? "#F2F6FF" : "#FAFCFF",
                      },
                    }}
                  >
                    <Stack direction="row" spacing={2} sx={{ alignItems: "flex-start" }}>
                      <Box
                        sx={{
                          width: 40,
                          height: 40,
                          borderRadius: "11px",
                          bgcolor: visual.bg,
                          border: `1px solid ${visual.border}`,
                          color: visual.color,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          flexShrink: 0,
                          mt: 0.25,
                        }}
                      >
                        {visual.icon}
                      </Box>

                      <Box sx={{ flex: 1, minWidth: 0 }}>
                        <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
                          {isUnread && (
                            <Box
                              aria-label="Unread"
                              sx={{
                                width: 7,
                                height: 7,
                                borderRadius: "9999px",
                                bgcolor: "#2855FF",
                                flexShrink: 0,
                              }}
                            />
                          )}
                          <Typography
                            sx={{
                              fontSize: 15,
                              fontWeight: isUnread ? 600 : 500,
                              color: "#0B1D3A",
                              lineHeight: 1.35,
                            }}
                          >
                            {notif.title}
                          </Typography>
                        </Stack>

                        <Typography sx={{ fontSize: 13.5, color: "#475569", mt: 0.5, lineHeight: 1.5 }}>
                          {notif.message}
                        </Typography>

                        <Stack direction="row" spacing={2} sx={{ alignItems: "center", mt: 1, flexWrap: "wrap", rowGap: 0.5 }}>
                          <Typography sx={{ fontSize: 12, color: "#898D94", fontVariantNumeric: "tabular-nums" }}>
                            {new Date(notif.createdAt).toLocaleString()}
                          </Typography>
                          {notif.type?.includes("appointment") && (
                            <Link
                              href="/patient/appointments"
                              className="inline-flex items-center gap-1 text-xs font-medium text-[#1E44D9] hover:underline"
                            >
                              View appointments
                              <ArrowUpRight className="h-3.5 w-3.5" />
                            </Link>
                          )}
                        </Stack>
                      </Box>

                      <Stack direction="row" spacing={0.5} sx={{ alignItems: "center", flexShrink: 0 }}>
                        {isUnread && (
                          <Tooltip title="Mark as read">
                            <IconButton
                              size="small"
                              aria-label="Mark as read"
                              onClick={() => handleMarkAsRead(notif._id)}
                              sx={{
                                width: 32,
                                height: 32,
                                borderRadius: "8px",
                                color: "#2855FF",
                                bgcolor: "#f5f5f5",
                                "&:hover": { bgcolor: "#2855FF", color: "#FFFFFF" },
                              }}
                            >
                              <Check size={15} strokeWidth={2} />
                            </IconButton>
                          </Tooltip>
                        )}
                        <Tooltip title="Delete notification">
                          <IconButton
                            size="small"
                            aria-label="Delete notification"
                            onClick={() => handleDelete(notif._id)}
                            sx={{
                              width: 32,
                              height: 32,
                              borderRadius: "8px",
                              color: "#898D94",
                              "&:hover": { bgcolor: "#FEF2F2", color: "#B91C1C" },
                            }}
                          >
                            <Trash2 size={15} strokeWidth={1.85} />
                          </IconButton>
                        </Tooltip>
                      </Stack>
                    </Stack>
                  </Box>
                </motion.div>
              </Box>
            )
          })}
        </Paper>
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
            <Bell size={22} strokeWidth={1.75} color="#898D94" />
          </Box>
          <Typography sx={{ fontSize: 17, fontWeight: 600, color: "#0B1D3A" }}>
            No notifications
          </Typography>
          <Typography sx={{ fontSize: 13.5, color: "#6b6b6b", mt: 0.5 }}>
            You&apos;re all caught up
          </Typography>
        </Paper>
      )}
    </Box>
  )
}
