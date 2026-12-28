"use client"

import { useState, useEffect } from "react"
import { motion, useReducedMotion } from "framer-motion"
import { Modal } from "@/components/ui/modal"
import { Bell, Plus, Check, X, Clock, Moon, Sun, Sunrise, Trash2, Edit2 } from "lucide-react"
import Box from "@mui/material/Box"
import Divider from "@mui/material/Divider"
import IconButton from "@mui/material/IconButton"
import MuiButton from "@mui/material/Button"
import Paper from "@mui/material/Paper"
import Stack from "@mui/material/Stack"
import TextField from "@mui/material/TextField"
import Tooltip from "@mui/material/Tooltip"
import Typography from "@mui/material/Typography"
import api from "@/lib/apiClient"
import { toast } from "react-hot-toast"

const formatMedicineTitle = (name?: string) => {
  if (!name) return "Medication"
  const trimmed = name.trim()
  if (!trimmed) return "Medication"
  return trimmed.charAt(0).toUpperCase() + trimmed.slice(1)
}

export default function MedicineReminders() {
  const prefersReducedMotion = useReducedMotion()
  const [isAddModalOpen, setIsAddModalOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [reminders, setReminders] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [periodFilter, setPeriodFilter] = useState("all")

  const [formData, setFormData] = useState({
    medicineName: "",
    time: "",
    period: "Morning",
    instructions: ""
  })

  const fetchReminders = async (isPolling = false) => {
    try {
      if (!isPolling) setIsLoading(true)
      const res = await api.get('/medicines/patient')
      if (res.data.success) {
        setReminders(res.data.data.sort((a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()))
      }
    } catch (err) {
      console.error("Failed to fetch medicine reminders:", err)
    } finally {
      if (!isPolling) setIsLoading(false)
    }
  }

  const [triggeredAlarms, setTriggeredAlarms] = useState(new Set())

  useEffect(() => {
    fetchReminders()
    const interval = setInterval(() => fetchReminders(true), 30000)
    return () => clearInterval(interval)
  }, [])

  // Alarm checking effect
  useEffect(() => {
    if (!reminders || reminders.length === 0) return

    const checkAlarms = () => {
      const now = new Date()
      const currentHours = now.getHours().toString().padStart(2, '0')
      const currentMinutes = now.getMinutes().toString().padStart(2, '0')
      const currentTime = `${currentHours}:${currentMinutes}`

      reminders.forEach(reminder => {
        if (reminder.status === 'pending' && reminder.time === currentTime) {
          const alarmKey = `${reminder._id}-${currentTime}`
          if (!triggeredAlarms.has(alarmKey)) {
            setTriggeredAlarms(prev => {
              const next = new Set(prev)
              next.add(alarmKey)
              return next
            })

            toast(`Time to take your medicine: ${reminder.medicineName}`, {
              duration: 10000,
              icon: '🔔',
              style: {
                border: '1px solid #2855FF',
                padding: '16px',
                color: '#0b1d3a',
                fontWeight: '600'
              },
            })

            if ('speechSynthesis' in window) {
              window.speechSynthesis.cancel()
              const utterance = new SpeechSynthesisUtterance(
                `Reminder! It is time to take your medicine: ${reminder.medicineName}. ${reminder.instructions ? reminder.instructions : ''}`
              )
              utterance.rate = 0.9
              window.speechSynthesis.speak(utterance)
            }
          }
        }
      })
    }

    const interval = setInterval(checkAlarms, 5000)
    checkAlarms()

    return () => clearInterval(interval)
  }, [reminders, triggeredAlarms])

  const handleSaveReminder = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      if (editingId) {
        await api.put(`/medicines/${editingId}`, formData)
        toast.success("Reminder updated")
      } else {
        await api.post('/medicines', formData)
        toast.success("Reminder added")
      }
      fetchReminders()
      setIsAddModalOpen(false)
      setEditingId(null)
      setFormData({ medicineName: "", time: "", period: "Morning", instructions: "" })
    } catch (err) {
      console.error("Failed to save reminder:", err)
      toast.error("Failed to save reminder")
    }
  }

  const openEditModal = (reminder: any) => {
    setEditingId(reminder._id)
    setFormData({
      medicineName: reminder.medicineName,
      time: reminder.time,
      period: reminder.period,
      instructions: reminder.instructions || ""
    })
    setIsAddModalOpen(true)
  }

  const handleCloseModal = () => {
    setIsAddModalOpen(false)
    setEditingId(null)
    setFormData({ medicineName: "", time: "", period: "Morning", instructions: "" })
  }

  const handleDeleteReminder = async (id: string) => {
    if (!confirm("Are you sure you want to delete this reminder?")) return
    const previous = reminders
    setReminders((prev) => prev.filter((r) => r._id !== id))
    try {
      await api.delete(`/medicines/${id}`)
      toast.success("Reminder deleted")
    } catch (err) {
      console.error("Failed to delete reminder:", err)
      setReminders(previous)
      toast.error("Failed to delete reminder")
    }
  }

  const toggleStatus = async (id: string, newStatus: string) => {
    const previous = reminders
    setReminders((prev) => prev.map((r) => (r._id === id ? { ...r, status: newStatus } : r)))
    try {
      await api.put(`/medicines/${id}/status`, { status: newStatus })
    } catch (err) {
      console.error("Failed to update status:", err)
      setReminders(previous)
    }
  }

  const getPeriodIcon = (period: string) => {
    const p = period.toLowerCase()
    if (p === 'morning') return <Sunrise size={16} strokeWidth={1.85} color="#2855FF" />
    if (p === 'afternoon') return <Sun size={16} strokeWidth={1.85} color="#2855FF" />
    if (p === 'night') return <Moon size={16} strokeWidth={1.85} color="#2855FF" />
    return <Clock size={16} strokeWidth={1.85} color="#2855FF" />
  }

  const pendingReminders = reminders.filter(r => r.status === 'pending')
  const takenCount = reminders.filter(r => r.status === 'taken').length
  const nextReminder = pendingReminders.length > 0 ? pendingReminders[0] : null
  const visiblePeriods = periodFilter === "all" ? ["Morning", "Afternoon", "Night"] : [periodFilter]

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 3, pb: 5 }}>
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
              color: "#0b1d3a",
              lineHeight: 1.2,
            }}
          >
            Medicine Reminders
          </Typography>
          <Typography sx={{ fontSize: 14, color: "#5B6B8A", mt: 0.5 }}>
            Manage your daily medication schedule
          </Typography>
        </Box>

        <Stack direction="row" spacing={1.5} sx={{ alignItems: "center" }}>
          {reminders.length > 0 && (
            <Typography
              sx={{
                fontSize: 13,
                fontWeight: 500,
                color: "#5B6B8A",
                fontVariantNumeric: "tabular-nums",
              }}
            >
              {takenCount} of {reminders.length} taken
            </Typography>
          )}
          <MuiButton
            type="button"
            variant="contained"
            disableElevation
            onClick={() => {
              setEditingId(null)
              setFormData({ medicineName: "", time: "", period: "Morning", instructions: "" })
              setIsAddModalOpen(true)
            }}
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
              "&:hover": { bgcolor: "#1E44D9" },
            }}
          >
            Add Reminder
          </MuiButton>
        </Stack>
      </Stack>

      {/* Period Filter Segmented Control */}
      {reminders.length > 0 && (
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
            { id: "all", label: "All", count: reminders.length },
            { id: "Morning", label: "Morning", count: reminders.filter(r => r.period?.toLowerCase() === "morning").length },
            { id: "Afternoon", label: "Afternoon", count: reminders.filter(r => r.period?.toLowerCase() === "afternoon").length },
            { id: "Night", label: "Night", count: reminders.filter(r => r.period?.toLowerCase() === "night").length },
          ].map((tab) => {
            const isSelected = periodFilter === tab.id
            return (
              <MuiButton
                key={tab.id}
                type="button"
                size="small"
                onClick={() => setPeriodFilter(tab.id)}
                sx={{
                  px: 1.75,
                  py: 0.65,
                  borderRadius: "8px",
                  fontSize: 13,
                  fontWeight: isSelected ? 600 : 500,
                  textTransform: "none",
                  color: isSelected ? "#0b1d3a" : "#5B6B8A",
                  bgcolor: isSelected ? "#FFFFFF" : "transparent",
                  boxShadow: isSelected ? "0 1px 3px rgba(11,29,58,0.08)" : "none",
                  "&:hover": {
                    bgcolor: isSelected ? "#FFFFFF" : "rgba(255,255,255,0.5)",
                    color: "#0b1d3a",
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
      )}

      {/* Next Medication Banner */}
      {nextReminder && (
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        >
          <Paper
            elevation={0}
            sx={{
              p: 2.25,
              borderRadius: "14px",
              bgcolor: "#F4F8FF",
              border: "1px solid #D4E2FF",
              borderLeft: "3px solid #2855FF",
            }}
          >
            <Stack
              direction={{ xs: "column", sm: "row" }}
              spacing={2}
              sx={{ alignItems: { sm: "center" }, justifyContent: "space-between" }}
            >
              <Stack direction="row" spacing={1.75} sx={{ alignItems: "center" }}>
                <Box
                  sx={{
                    width: 40,
                    height: 40,
                    borderRadius: "11px",
                    bgcolor: "#FFFFFF",
                    border: "1px solid #D4E2FF",
                    color: "#2855FF",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                  }}
                >
                  <Bell size={18} strokeWidth={1.85} />
                </Box>
                <Box>
                  <Typography sx={{ fontSize: 12, fontWeight: 600, color: "#1E44D9" }}>
                    Next medication
                  </Typography>
                  <Typography sx={{ fontSize: 14.5, fontWeight: 600, color: "#0b1d3a", mt: 0.15 }}>
                    {formatMedicineTitle(nextReminder.medicineName)}{" "}
                    <Box component="span" sx={{ fontWeight: 500, color: "#5B6B8A", fontVariantNumeric: "tabular-nums" }}>
                      · {nextReminder.time}
                    </Box>
                  </Typography>
                </Box>
              </Stack>

              <Stack direction="row" spacing={1.25} sx={{ alignItems: "center" }}>
                <MuiButton
                  type="button"
                  size="small"
                  variant="outlined"
                  onClick={() => toggleStatus(nextReminder._id, "skipped")}
                  sx={{
                    flex: { xs: 1, sm: "none" },
                    height: 36,
                    px: 2,
                    borderRadius: "9px",
                    borderColor: "#D4E2FF",
                    bgcolor: "#FFFFFF",
                    color: "#475569",
                    fontSize: 13,
                    fontWeight: 500,
                    textTransform: "none",
                    "&:hover": { borderColor: "#94A3B8", bgcolor: "#F8FAFC" },
                  }}
                >
                  Skip
                </MuiButton>
                <MuiButton
                  type="button"
                  size="small"
                  variant="contained"
                  disableElevation
                  onClick={() => toggleStatus(nextReminder._id, "taken")}
                  sx={{
                    flex: { xs: 1, sm: "none" },
                    height: 36,
                    px: 2,
                    borderRadius: "9px",
                    bgcolor: "#2855FF",
                    color: "#FFFFFF",
                    fontSize: 13,
                    fontWeight: 500,
                    textTransform: "none",
                    "&:hover": { bgcolor: "#1E44D9" },
                  }}
                >
                  Take Now
                </MuiButton>
              </Stack>
            </Stack>
          </Paper>
        </motion.div>
      )}

      {/* Schedule Groups */}
      {isLoading ? (
        <Box sx={{ py: 8, textAlign: "center" }}>
          <div className="h-9 w-9 mx-auto animate-spin rounded-full border-3 border-[#2855FF] border-t-transparent mb-3" />
          <Typography sx={{ fontSize: 14, color: "#5B6B8A" }}>Loading reminders...</Typography>
        </Box>
      ) : reminders.length === 0 ? (
        <Paper
          elevation={0}
          sx={{
            textAlign: "center",
            py: 8,
            px: 3,
            bgcolor: "#FFFFFF",
            border: "1px dashed #DCE7F5",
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
              bgcolor: "#F8FAFF",
              border: "1px solid #EEF3FA",
              mb: 1.75,
            }}
          >
            <Clock size={22} strokeWidth={1.75} color="#898D94" />
          </Box>
          <Typography sx={{ fontSize: 17, fontWeight: 600, color: "#0b1d3a" }}>
            No active reminders
          </Typography>
          <Typography sx={{ fontSize: 13.5, color: "#5B6B8A", mt: 0.5, mb: 2.5 }}>
            Add your first medicine reminder to stay on schedule
          </Typography>
          <MuiButton
            type="button"
            variant="contained"
            disableElevation
            onClick={() => setIsAddModalOpen(true)}
            startIcon={<Plus size={15} strokeWidth={2} />}
            sx={{
              borderRadius: "10px",
              bgcolor: "#2855FF",
              textTransform: "none",
              fontSize: 13.5,
              fontWeight: 500,
              "&:hover": { bgcolor: "#1E44D9" },
            }}
          >
            Add Reminder
          </MuiButton>
        </Paper>
      ) : (
        <Stack spacing={2.5}>
          {visiblePeriods.map((period, groupIdx) => {
            const periodReminders = reminders.filter(r => r.period?.toLowerCase() === period.toLowerCase())
            if (periodReminders.length === 0) return null

            return (
              <motion.div
                key={period}
                initial={prefersReducedMotion ? false : { opacity: 0, x: 22 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.38, delay: groupIdx * 0.06, ease: [0.22, 1, 0.36, 1] }}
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
                  {/* Group Header */}
                  <Box
                    sx={{
                      px: 3,
                      py: 1.5,
                      bgcolor: "#F8FAFF",
                      borderBottom: "1px solid #EEF3FA",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                    }}
                  >
                    <Stack direction="row" spacing={1.25} sx={{ alignItems: "center" }}>
                      {getPeriodIcon(period)}
                      <Typography sx={{ fontSize: 14.5, fontWeight: 600, color: "#0b1d3a" }}>
                        {period}
                      </Typography>
                    </Stack>
                    <Typography sx={{ fontSize: 12.5, fontWeight: 500, color: "#898D94", fontVariantNumeric: "tabular-nums" }}>
                      {periodReminders.length} {periodReminders.length === 1 ? "dose" : "doses"}
                    </Typography>
                  </Box>

                  {/* Reminder Rows */}
                  {periodReminders.map((reminder, idx) => {
                    const isTaken = reminder.status === "taken"
                    const isSkipped = reminder.status === "skipped"
                    const timeMain = reminder.time?.includes(" ") ? reminder.time.split(" ")[0] : reminder.time
                    const timeMeridiem = reminder.time?.includes(" ") ? reminder.time.split(" ")[1] : ""

                    return (
                      <Box key={reminder._id}>
                        {idx > 0 && <Divider sx={{ borderColor: "#EEF3FA" }} />}
                        <Box
                          sx={{
                            px: { xs: 2, sm: 3 },
                            py: 2.25,
                            bgcolor: isTaken ? "#FAFCFF" : "#FFFFFF",
                            transition: "background-color 160ms ease",
                            "&:hover": { bgcolor: "#F8FAFF" },
                          }}
                        >
                          <Stack
                            direction={{ xs: "column", sm: "row" }}
                            spacing={2}
                            sx={{ alignItems: { sm: "center" }, justifyContent: "space-between" }}
                          >
                            <Stack direction="row" spacing={2} sx={{ alignItems: "center", minWidth: 0 }}>
                              <Box
                                sx={{
                                  minWidth: 64,
                                  px: 1.5,
                                  py: 1,
                                  borderRadius: "10px",
                                  bgcolor: "#EEF4FF",
                                  border: "1px solid #D4E2FF",
                                  textAlign: "center",
                                  flexShrink: 0,
                                }}
                              >
                                <Typography sx={{ fontSize: 14, fontWeight: 600, color: "#1E44D9", fontVariantNumeric: "tabular-nums", lineHeight: 1.1 }}>
                                  {timeMain}
                                </Typography>
                                {timeMeridiem && (
                                  <Typography sx={{ fontSize: 10.5, fontWeight: 600, color: "#5B6B8A", mt: 0.25 }}>
                                    {timeMeridiem}
                                  </Typography>
                                )}
                              </Box>

                              <Box sx={{ minWidth: 0 }}>
                                <Typography
                                  sx={{
                                    fontSize: 15.5,
                                    fontWeight: 600,
                                    color: isTaken ? "#475569" : "#0b1d3a",
                                    lineHeight: 1.3,
                                  }}
                                >
                                  {formatMedicineTitle(reminder.medicineName)}
                                </Typography>
                                {reminder.instructions && (
                                  <Typography sx={{ fontSize: 13, color: "#5B6B8A", mt: 0.35 }}>
                                    {reminder.instructions}
                                  </Typography>
                                )}
                              </Box>
                            </Stack>

                            <Stack direction="row" spacing={1} sx={{ alignItems: "center", flexShrink: 0, ml: { xs: 10, sm: 0 } }}>
                              {isTaken ? (
                                <Box
                                  sx={{
                                    display: "inline-flex",
                                    alignItems: "center",
                                    gap: 0.75,
                                    px: 1.5,
                                    py: 0.55,
                                    borderRadius: "999px",
                                    bgcolor: "#ECFDF5",
                                    border: "1px solid #A7F3D0",
                                    color: "#047857",
                                  }}
                                >
                                  <Check size={14} strokeWidth={2.2} />
                                  <Typography sx={{ fontSize: 12.5, fontWeight: 600, lineHeight: 1 }}>
                                    Taken
                                  </Typography>
                                </Box>
                              ) : isSkipped ? (
                                <Box
                                  sx={{
                                    display: "inline-flex",
                                    alignItems: "center",
                                    gap: 0.75,
                                    px: 1.5,
                                    py: 0.55,
                                    borderRadius: "999px",
                                    bgcolor: "#F1F5F9",
                                    border: "1px solid #E2E8F0",
                                    color: "#475569",
                                  }}
                                >
                                  <X size={14} strokeWidth={2} />
                                  <Typography sx={{ fontSize: 12.5, fontWeight: 500, lineHeight: 1 }}>
                                    Skipped
                                  </Typography>
                                </Box>
                              ) : (
                                <>
                                  <MuiButton
                                    type="button"
                                    size="small"
                                    variant="outlined"
                                    onClick={() => toggleStatus(reminder._id, "skipped")}
                                    sx={{
                                      height: 34,
                                      px: 1.5,
                                      borderRadius: "9px",
                                      borderColor: "#DCE7F5",
                                      color: "#475569",
                                      fontSize: 12.5,
                                      fontWeight: 500,
                                      textTransform: "none",
                                      "&:hover": { borderColor: "#CBD5E1", bgcolor: "#F8FAFC" },
                                    }}
                                  >
                                    Skip
                                  </MuiButton>
                                  <MuiButton
                                    type="button"
                                    size="small"
                                    variant="contained"
                                    disableElevation
                                    onClick={() => toggleStatus(reminder._id, "taken")}
                                    startIcon={<Check size={14} strokeWidth={2.1} />}
                                    sx={{
                                      height: 34,
                                      px: 1.75,
                                      borderRadius: "9px",
                                      bgcolor: "#2855FF",
                                      color: "#FFFFFF",
                                      fontSize: 12.5,
                                      fontWeight: 500,
                                      textTransform: "none",
                                      "&:hover": { bgcolor: "#1E44D9" },
                                    }}
                                  >
                                    Mark Taken
                                  </MuiButton>
                                </>
                              )}

                              <Tooltip title="Edit reminder">
                                <IconButton
                                  size="small"
                                  aria-label="Edit reminder"
                                  onClick={() => openEditModal(reminder)}
                                  sx={{
                                    width: 32,
                                    height: 32,
                                    borderRadius: "8px",
                                    color: "#64748B",
                                    "&:hover": { bgcolor: "#EEF4FF", color: "#2855FF" },
                                  }}
                                >
                                  <Edit2 size={15} strokeWidth={1.85} />
                                </IconButton>
                              </Tooltip>

                              <Tooltip title="Delete reminder">
                                <IconButton
                                  size="small"
                                  aria-label="Delete reminder"
                                  onClick={() => handleDeleteReminder(reminder._id)}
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
                      </Box>
                    )
                  })}
                </Paper>
              </motion.div>
            )
          })}
        </Stack>
      )}

      {/* Add / Edit Modal */}
      <Modal isOpen={isAddModalOpen} onClose={handleCloseModal} title={editingId ? "Edit Medicine Reminder" : "Add Medicine Reminder"}>
        <form onSubmit={handleSaveReminder}>
          <Stack spacing={2.5}>
            <Box>
              <Typography component="label" htmlFor="medName" sx={{ display: "block", fontSize: 12.5, fontWeight: 600, color: "#334155", mb: 0.75 }}>
                Medicine name
              </Typography>
              <TextField
                id="medName"
                fullWidth
                size="small"
                placeholder="e.g. Amoxicillin 500mg"
                value={formData.medicineName}
                onChange={(e) => setFormData({ ...formData, medicineName: e.target.value })}
                required
                sx={{
                  "& .MuiOutlinedInput-root": {
                    borderRadius: "10px",
                    bgcolor: "#F8FAFF",
                    fontSize: 14,
                    "& fieldset": { borderColor: "#DCE7F5" },
                    "&:hover fieldset": { borderColor: "#B6CCF8" },
                    "&.Mui-focused fieldset": { borderColor: "#2855FF", borderWidth: "1.5px" },
                    "&.Mui-focused": { bgcolor: "#FFFFFF" },
                  },
                }}
              />
            </Box>

            <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1.4fr" }, gap: 2 }}>
              <Box>
                <Typography component="label" htmlFor="medTime" sx={{ display: "block", fontSize: 12.5, fontWeight: 600, color: "#334155", mb: 0.75 }}>
                  Time
                </Typography>
                <TextField
                  id="medTime"
                  fullWidth
                  size="small"
                  type="time"
                  value={formData.time}
                  onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                  required
                  sx={{
                    "& .MuiOutlinedInput-root": {
                      borderRadius: "10px",
                      bgcolor: "#F8FAFF",
                      fontSize: 14,
                      fontVariantNumeric: "tabular-nums",
                      "& fieldset": { borderColor: "#DCE7F5" },
                      "&:hover fieldset": { borderColor: "#B6CCF8" },
                      "&.Mui-focused fieldset": { borderColor: "#2855FF", borderWidth: "1.5px" },
                      "&.Mui-focused": { bgcolor: "#FFFFFF" },
                    },
                  }}
                />
              </Box>

              <Box>
                <Typography sx={{ display: "block", fontSize: 12.5, fontWeight: 600, color: "#334155", mb: 0.75 }}>
                  Schedule period
                </Typography>
                <Box
                  sx={{
                    display: "grid",
                    gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
                    p: 0.45,
                    borderRadius: "10px",
                    bgcolor: "#EEF3FA",
                    gap: 0.4,
                    height: 40,
                  }}
                >
                  {[
                    { value: "Morning", icon: <Sunrise size={13.5} strokeWidth={1.85} /> },
                    { value: "Afternoon", icon: <Sun size={13.5} strokeWidth={1.85} /> },
                    { value: "Night", icon: <Moon size={13.5} strokeWidth={1.85} /> },
                  ].map((opt) => {
                    const active = formData.period === opt.value
                    return (
                      <MuiButton
                        key={opt.value}
                        type="button"
                        size="small"
                        onClick={() => setFormData({ ...formData, period: opt.value })}
                        startIcon={opt.icon}
                        sx={{
                          minWidth: 0,
                          px: 1,
                          borderRadius: "8px",
                          fontSize: 12,
                          fontWeight: active ? 600 : 500,
                          textTransform: "none",
                          color: active ? "#2855FF" : "#5B6B8A",
                          bgcolor: active ? "#FFFFFF" : "transparent",
                          boxShadow: active ? "0 1px 3px rgba(11,29,58,0.08)" : "none",
                          "& .MuiButton-startIcon": { mr: 0.5 },
                          "&:hover": {
                            bgcolor: active ? "#FFFFFF" : "rgba(255,255,255,0.55)",
                            color: active ? "#2855FF" : "#0b1d3a",
                          },
                        }}
                      >
                        {opt.value}
                      </MuiButton>
                    )
                  })}
                </Box>
              </Box>
            </Box>

            <Box>
              <Typography component="label" htmlFor="medInstructions" sx={{ display: "block", fontSize: 12.5, fontWeight: 600, color: "#334155", mb: 0.75 }}>
                Instructions <Box component="span" sx={{ fontWeight: 400, color: "#898D94" }}>(optional)</Box>
              </Typography>
              <TextField
                id="medInstructions"
                fullWidth
                size="small"
                placeholder="e.g. Take 1 tablet after food"
                value={formData.instructions}
                onChange={(e) => setFormData({ ...formData, instructions: e.target.value })}
                sx={{
                  "& .MuiOutlinedInput-root": {
                    borderRadius: "10px",
                    bgcolor: "#F8FAFF",
                    fontSize: 14,
                    "& fieldset": { borderColor: "#DCE7F5" },
                    "&:hover fieldset": { borderColor: "#B6CCF8" },
                    "&.Mui-focused fieldset": { borderColor: "#2855FF", borderWidth: "1.5px" },
                    "&.Mui-focused": { bgcolor: "#FFFFFF" },
                  },
                }}
              />
            </Box>

            <Stack direction="row" spacing={1.25} sx={{ justifyContent: "flex-end", pt: 2, borderTop: "1px solid #EEF3FA" }}>
              <MuiButton
                type="button"
                variant="outlined"
                onClick={handleCloseModal}
                sx={{
                  height: 38,
                  px: 2.25,
                  borderRadius: "10px",
                  borderColor: "#DCE7F5",
                  color: "#475569",
                  fontSize: 13.5,
                  fontWeight: 500,
                  textTransform: "none",
                  "&:hover": { borderColor: "#CBD5E1", bgcolor: "#F8FAFC" },
                }}
              >
                Cancel
              </MuiButton>
              <MuiButton
                type="submit"
                variant="contained"
                disableElevation
                sx={{
                  height: 38,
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
                {editingId ? "Update Reminder" : "Save Reminder"}
              </MuiButton>
            </Stack>
          </Stack>
        </form>
      </Modal>
    </Box>
  )
}
