"use client"

import { useState, useEffect } from "react"
import { motion, AnimatePresence, useReducedMotion } from "framer-motion"
import { Plus, MessageCircle, Clock, CheckCircle2, AlertCircle, Trash2, Send, X } from "lucide-react"
import Box from "@mui/material/Box"
import IconButton from "@mui/material/IconButton"
import MenuItem from "@mui/material/MenuItem"
import MuiButton from "@mui/material/Button"
import Paper from "@mui/material/Paper"
import Select from "@mui/material/Select"
import Stack from "@mui/material/Stack"
import TextField from "@mui/material/TextField"
import Tooltip from "@mui/material/Tooltip"
import Typography from "@mui/material/Typography"
import api from "@/lib/apiClient"
import { toast } from "react-hot-toast"
import { useFlyingLaunch, FlyingPlaneOverlay } from "@/components/ui/FlyingLaunchPlane"

const inputSx = {
  "& .MuiOutlinedInput-root": {
    borderRadius: "10px",
    bgcolor: "#F8FAFF",
    fontSize: 14,
    color: "#0b1d3a",
    "& fieldset": { borderColor: "#DCE7F5" },
    "&:hover fieldset": { borderColor: "#B6CCF8" },
    "&.Mui-focused fieldset": { borderColor: "#2855FF", borderWidth: "1.5px" },
    "&.Mui-focused": { bgcolor: "#FFFFFF" },
  },
} as const

export default function PatientSupportTickets() {
  const prefersReducedMotion = useReducedMotion()
  const { iconRef: submitIconRef, flights: submitFlights, triggerLaunch: triggerSubmitLaunch } = useFlyingLaunch()
  const [tickets, setTickets] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [showForm, setShowForm] = useState(false)

  const [formData, setFormData] = useState({
    title: "",
    category: "Technical",
    priority: "low",
    message: "",
  })

  useEffect(() => {
    fetchTickets()
    const interval = setInterval(fetchTickets, 10000)
    return () => clearInterval(interval)
  }, [])

  const fetchTickets = async () => {
    try {
      const res = await api.get("/support-tickets/my")
      if (res.data.success) {
        setTickets(
          res.data.data.sort(
            (a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
          )
        )
      }
    } catch (err) {
      console.error("Failed to fetch tickets:", err)
    } finally {
      setIsLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    triggerSubmitLaunch()
    setIsSubmitting(true)
    try {
      const res = await api.post("/support-tickets", formData)
      if (res.data.success) {
        toast.success("Ticket submitted successfully")
        setFormData({ title: "", category: "Technical", priority: "low", message: "" })
        setShowForm(false)
        fetchTickets()
      }
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Failed to submit ticket")
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this ticket?")) return
    const previous = tickets
    setTickets((prev) => prev.filter((t) => t._id !== id))
    try {
      const res = await api.delete(`/support-tickets/${id}`)
      if (res.data.success) {
        toast.success("Ticket deleted")
      }
    } catch (err: any) {
      setTickets(previous)
      toast.error(err.response?.data?.message || "Failed to delete ticket")
    }
  }

  const getStatusMeta = (status: string) => {
    switch (status) {
      case "resolved":
        return { label: "Resolved", icon: <CheckCircle2 size={13.5} strokeWidth={2} />, text: "#047857", bg: "#ECFDF5", border: "#A7F3D0" }
      case "in-progress":
        return { label: "In progress", icon: <Clock size={13.5} strokeWidth={2} />, text: "#B45309", bg: "#FFFBEB", border: "#FDE68A" }
      case "pending":
        return { label: "Open", icon: <MessageCircle size={13.5} strokeWidth={2} />, text: "#1E44D9", bg: "#EEF4FF", border: "#D4E2FF" }
      default:
        return { label: status, icon: <AlertCircle size={13.5} strokeWidth={2} />, text: "#475569", bg: "#F8FAFC", border: "#E2E8F0" }
    }
  }

  const getPriorityMeta = (priority: string) => {
    switch (priority) {
      case "high":
        return { label: "High priority", dot: "#EF4444", text: "#B91C1C", bg: "#FEF2F2", border: "#FECACA" }
      case "medium":
        return { label: "Medium priority", dot: "#F59E0B", text: "#B45309", bg: "#FFFBEB", border: "#FDE68A" }
      default:
        return { label: "Low priority", dot: "#2855FF", text: "#1E44D9", bg: "#EEF4FF", border: "#D4E2FF" }
    }
  }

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
            Support Tickets
          </Typography>
          <Typography sx={{ fontSize: 14, color: "#5B6B8A", mt: 0.5 }}>
            Need help? Submit a ticket and our support team will assist you
          </Typography>
        </Box>

        <Stack direction="row" spacing={1.5} sx={{ alignItems: "center" }}>
          {tickets.length > 0 && (
            <Typography sx={{ fontSize: 13, fontWeight: 500, color: "#5B6B8A", fontVariantNumeric: "tabular-nums" }}>
              {tickets.length} {tickets.length === 1 ? "ticket" : "tickets"}
            </Typography>
          )}
          <MuiButton
            type="button"
            variant={showForm ? "outlined" : "contained"}
            disableElevation
            onClick={() => setShowForm((prev) => !prev)}
            startIcon={showForm ? <X size={15} strokeWidth={2} /> : <Plus size={16} strokeWidth={2} />}
            sx={
              showForm
                ? {
                    height: 40,
                    px: 2,
                    borderRadius: "10px",
                    borderColor: "#DCE7F5",
                    bgcolor: "#FFFFFF",
                    color: "#475569",
                    fontSize: 13.5,
                    fontWeight: 500,
                    textTransform: "none",
                    "&:hover": { borderColor: "#CBD5E1", bgcolor: "#F8FAFC" },
                  }
                : {
                    height: 40,
                    px: 2.25,
                    borderRadius: "10px",
                    bgcolor: "#2855FF",
                    color: "#FFFFFF",
                    fontSize: 13.5,
                    fontWeight: 500,
                    textTransform: "none",
                    "&:hover": { bgcolor: "#1E44D9" },
                  }
            }
          >
            {showForm ? "Cancel" : "New Ticket"}
          </MuiButton>
        </Stack>
      </Stack>

      {/* New Ticket Form */}
      <AnimatePresence>
        {showForm && (
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0, y: -8 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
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
              <Box sx={{ px: 3, py: 2.25, bgcolor: "#F8FAFF", borderBottom: "1px solid #EEF3FA" }}>
                <Typography sx={{ fontSize: 16, fontWeight: 600, color: "#0b1d3a" }}>
                  Submit new ticket
                </Typography>
                <Typography sx={{ fontSize: 13, color: "#5B6B8A", mt: 0.25 }}>
                  Provide details about the issue you&apos;re facing
                </Typography>
              </Box>

              <Box component="form" onSubmit={handleSubmit} sx={{ p: 3 }}>
                <Stack spacing={2.5}>
                  <Box
                    sx={{
                      display: "grid",
                      gridTemplateColumns: { xs: "1fr", sm: "1.4fr 1fr" },
                      gap: 2,
                    }}
                  >
                    <Box>
                      <Typography
                        component="label"
                        htmlFor="ticketTitle"
                        sx={{ display: "block", fontSize: 12.5, fontWeight: 600, color: "#334155", mb: 0.75 }}
                      >
                        Issue title
                      </Typography>
                      <TextField
                        id="ticketTitle"
                        fullWidth
                        size="small"
                        placeholder="Brief summary of the problem"
                        value={formData.title}
                        onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                        required
                        sx={inputSx}
                      />
                    </Box>

                    <Box>
                      <Typography sx={{ display: "block", fontSize: 12.5, fontWeight: 600, color: "#334155", mb: 0.75 }}>
                        Category
                      </Typography>
                      <Select
                        fullWidth
                        size="small"
                        value={formData.category}
                        onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                        sx={{
                          borderRadius: "10px",
                          bgcolor: "#F8FAFF",
                          fontSize: 14,
                          "& .MuiOutlinedInput-notchedOutline": { borderColor: "#DCE7F5" },
                          "&:hover .MuiOutlinedInput-notchedOutline": { borderColor: "#B6CCF8" },
                          "&.Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: "#2855FF", borderWidth: "1.5px" },
                        }}
                      >
                        <MenuItem value="Technical" sx={{ fontSize: 14 }}>Technical Issue</MenuItem>
                        <MenuItem value="Billing" sx={{ fontSize: 14 }}>Billing &amp; Payments</MenuItem>
                        <MenuItem value="Appointment" sx={{ fontSize: 14 }}>Appointment Related</MenuItem>
                        <MenuItem value="Other" sx={{ fontSize: 14 }}>Other</MenuItem>
                      </Select>
                    </Box>
                  </Box>

                  {/* Segmented Priority Selector */}
                  <Box>
                    <Typography sx={{ display: "block", fontSize: 12.5, fontWeight: 600, color: "#334155", mb: 0.75 }}>
                      Priority level
                    </Typography>
                    <Box
                      sx={{
                        display: "inline-grid",
                        gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
                        p: 0.5,
                        borderRadius: "11px",
                        bgcolor: "#EEF3FA",
                        gap: 0.5,
                        width: { xs: "100%", sm: 340 },
                      }}
                    >
                      {[
                        { value: "low", label: "Low", dot: "#2855FF" },
                        { value: "medium", label: "Medium", dot: "#F59E0B" },
                        { value: "high", label: "High", dot: "#EF4444" },
                      ].map((opt) => {
                        const active = formData.priority === opt.value
                        return (
                          <MuiButton
                            key={opt.value}
                            type="button"
                            size="small"
                            onClick={() => setFormData({ ...formData, priority: opt.value })}
                            sx={{
                              height: 34,
                              borderRadius: "8px",
                              fontSize: 13,
                              fontWeight: active ? 600 : 500,
                              textTransform: "none",
                              color: active ? "#0b1d3a" : "#5B6B8A",
                              bgcolor: active ? "#FFFFFF" : "transparent",
                              boxShadow: active ? "0 1px 3px rgba(11,29,58,0.08)" : "none",
                              gap: 0.75,
                              "&:hover": {
                                bgcolor: active ? "#FFFFFF" : "rgba(255,255,255,0.55)",
                                color: "#0b1d3a",
                              },
                            }}
                          >
                            <Box sx={{ width: 7, height: 7, borderRadius: "9999px", bgcolor: opt.dot }} />
                            {opt.label}
                          </MuiButton>
                        )
                      })}
                    </Box>
                  </Box>

                  <Box>
                    <Typography
                      component="label"
                      htmlFor="ticketMessage"
                      sx={{ display: "block", fontSize: 12.5, fontWeight: 600, color: "#334155", mb: 0.75 }}
                    >
                      Detailed message
                    </Typography>
                    <TextField
                      id="ticketMessage"
                      fullWidth
                      multiline
                      minRows={4}
                      size="small"
                      placeholder="Describe your issue in detail..."
                      value={formData.message}
                      onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                      required
                      sx={inputSx}
                    />
                  </Box>

                  <Stack direction="row" spacing={1.25} sx={{ justifyContent: "flex-end", pt: 1.5, borderTop: "1px solid #EEF3FA" }}>
                    <MuiButton
                      type="button"
                      variant="outlined"
                      onClick={() => setShowForm(false)}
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
                      disabled={isSubmitting}
                      startIcon={
                        <span ref={submitIconRef} className="inline-flex items-center">
                          <Send size={14.5} strokeWidth={2} />
                        </span>
                      }
                      sx={{
                        height: 38,
                        px: 2.5,
                        borderRadius: "10px",
                        bgcolor: "#2855FF",
                        color: "#FFFFFF",
                        fontSize: 13.5,
                        fontWeight: 500,
                        textTransform: "none",
                        transition: "background-color 180ms ease, box-shadow 220ms ease, transform 300ms cubic-bezier(0.34, 1.56, 0.64, 1)",
                        "@keyframes sendWindup": {
                          "0%": { transform: "translate(0, 0) rotate(0deg) scale(1)" },
                          "30%": { transform: "translate(-3px, 2.5px) rotate(-14deg) scale(0.9)" },
                          "70%": { transform: "translate(3px, -2.5px) rotate(10deg) scale(1.1)" },
                          "100%": { transform: "translate(1.5px, -1.5px) rotate(4deg) scale(1.04)" },
                        },
                        "& .MuiButton-startIcon": {
                          transition: "transform 260ms cubic-bezier(0.34, 1.56, 0.64, 1)",
                        },
                        "&:hover": {
                          bgcolor: "#1E44D9",
                          transform: "translateY(-1.5px)",
                          boxShadow: "0 10px 22px -10px rgba(40, 85, 255, 0.55)",
                          "& .MuiButton-startIcon": {
                            animation: "sendWindup 460ms cubic-bezier(0.34, 1.56, 0.64, 1) forwards",
                          },
                        },
                        "&:active": {
                          transform: "scale(0.97) translateY(0.5px)",
                          transitionDuration: "90ms",
                        },
                      }}
                    >
                      {isSubmitting ? "Submitting..." : "Submit Ticket"}
                    </MuiButton>
                  </Stack>
                </Stack>
              </Box>
            </Paper>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Tickets List */}
      {isLoading ? (
        <Box sx={{ py: 8, textAlign: "center" }}>
          <div className="h-9 w-9 mx-auto animate-spin rounded-full border-3 border-[#2855FF] border-t-transparent mb-3" />
          <Typography sx={{ fontSize: 14, color: "#5B6B8A" }}>Loading tickets...</Typography>
        </Box>
      ) : tickets.length === 0 ? (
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
            <MessageCircle size={22} strokeWidth={1.75} color="#898D94" />
          </Box>
          <Typography sx={{ fontSize: 17, fontWeight: 600, color: "#0b1d3a" }}>
            No support tickets yet
          </Typography>
          <Typography sx={{ fontSize: 13.5, color: "#5B6B8A", mt: 0.5, mb: showForm ? 0 : 2.5 }}>
            Submit a ticket anytime if you need help with appointments, payments, or your account
          </Typography>
          {!showForm && (
            <MuiButton
              type="button"
              variant="contained"
              disableElevation
              onClick={() => setShowForm(true)}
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
              Submit a ticket
            </MuiButton>
          )}
        </Paper>
      ) : (
        <Stack spacing={2}>
          {tickets.map((ticket, idx) => {
            const statusMeta = getStatusMeta(ticket.status)
            const priorityMeta = getPriorityMeta(ticket.priority)
            return (
              <motion.div
                key={ticket._id}
                initial={prefersReducedMotion ? false : { opacity: 0, x: 22 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.36, delay: Math.min(idx * 0.05, 0.25), ease: [0.22, 1, 0.36, 1] }}
              >
                <Paper
                  elevation={0}
                  sx={{
                    borderRadius: "16px",
                    border: "1px solid #DCE7F5",
                    bgcolor: "#FFFFFF",
                    overflow: "hidden",
                    transition: "border-color 180ms ease, box-shadow 200ms ease",
                    "&:hover": {
                      borderColor: "#B6CCF8",
                      boxShadow: "0 10px 24px -16px rgba(11, 29, 58, 0.14)",
                    },
                  }}
                >
                  <Box
                    sx={{
                      px: { xs: 2.25, sm: 3 },
                      py: 2,
                      bgcolor: "#F8FAFF",
                      borderBottom: "1px solid #EEF3FA",
                    }}
                  >
                    <Stack
                      direction={{ xs: "column", sm: "row" }}
                      spacing={1.5}
                      sx={{ alignItems: { sm: "center" }, justifyContent: "space-between" }}
                    >
                      <Box>
                        <Stack direction="row" spacing={1.25} sx={{ alignItems: "center", flexWrap: "wrap", rowGap: 0.5 }}>
                          <Typography sx={{ fontSize: 16, fontWeight: 600, color: "#0b1d3a" }}>
                            {ticket.title}
                          </Typography>
                          <Box
                            sx={{
                              display: "inline-flex",
                              alignItems: "center",
                              gap: 0.65,
                              px: 1.1,
                              py: 0.3,
                              borderRadius: "999px",
                              bgcolor: priorityMeta.bg,
                              border: `1px solid ${priorityMeta.border}`,
                            }}
                          >
                            <Box sx={{ width: 6, height: 6, borderRadius: "9999px", bgcolor: priorityMeta.dot }} />
                            <Typography sx={{ fontSize: 11, fontWeight: 600, color: priorityMeta.text, lineHeight: 1 }}>
                              {priorityMeta.label}
                            </Typography>
                          </Box>
                        </Stack>
                        <Typography sx={{ fontSize: 12.5, color: "#64748B", mt: 0.4, fontVariantNumeric: "tabular-nums" }}>
                          #{ticket._id.slice(-6).toUpperCase()} · {ticket.category} · Submitted{" "}
                          {new Date(ticket.createdAt).toLocaleDateString()}
                        </Typography>
                      </Box>

                      <Stack direction="row" spacing={1} sx={{ alignItems: "center", flexShrink: 0 }}>
                        <Box
                          sx={{
                            display: "inline-flex",
                            alignItems: "center",
                            gap: 0.65,
                            px: 1.25,
                            py: 0.4,
                            borderRadius: "999px",
                            bgcolor: statusMeta.bg,
                            border: `1px solid ${statusMeta.border}`,
                            color: statusMeta.text,
                          }}
                        >
                          {statusMeta.icon}
                          <Typography sx={{ fontSize: 11.5, fontWeight: 600, lineHeight: 1 }}>
                            {statusMeta.label}
                          </Typography>
                        </Box>

                        {ticket.status === "pending" && (
                          <Tooltip title="Delete ticket">
                            <IconButton
                              size="small"
                              aria-label="Delete ticket"
                              onClick={() => handleDelete(ticket._id)}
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
                        )}
                      </Stack>
                    </Stack>
                  </Box>

                  <Box sx={{ p: { xs: 2.25, sm: 3 } }}>
                    <Typography sx={{ fontSize: 13.5, color: "#334155", lineHeight: 1.6, whiteSpace: "pre-wrap" }}>
                      {ticket.message}
                    </Typography>

                    {ticket.adminReply && (
                      <Paper
                        elevation={0}
                        sx={{
                          mt: 2,
                          p: 2,
                          borderRadius: "10px",
                          bgcolor: "#F4F8FF",
                          border: "1px solid #D4E2FF",
                          borderLeft: "3px solid #2855FF",
                        }}
                      >
                        <Typography sx={{ fontSize: 12, fontWeight: 600, color: "#1E44D9", mb: 0.5 }}>
                          Admin response
                        </Typography>
                        <Typography sx={{ fontSize: 13.5, color: "#0b1d3a", lineHeight: 1.55 }}>
                          {ticket.adminReply}
                        </Typography>
                      </Paper>
                    )}
                  </Box>
                </Paper>
              </motion.div>
            )
          })}
        </Stack>
      )}
      <FlyingPlaneOverlay flights={submitFlights} />
    </Box>
  )
}
