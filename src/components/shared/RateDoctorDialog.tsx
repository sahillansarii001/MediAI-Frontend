"use client"

import { useState } from "react"
import Box from "@mui/material/Box"
import MuiButton from "@mui/material/Button"
import Chip from "@mui/material/Chip"
import Dialog from "@mui/material/Dialog"
import DialogActions from "@mui/material/DialogActions"
import DialogContent from "@mui/material/DialogContent"
import DialogTitle from "@mui/material/DialogTitle"
import Divider from "@mui/material/Divider"
import IconButton from "@mui/material/IconButton"
import Rating from "@mui/material/Rating"
import Stack from "@mui/material/Stack"
import TextField from "@mui/material/TextField"
import Typography from "@mui/material/Typography"
import { MessageSquare, Phone, Star, Video, X } from "lucide-react"
import api from "@/lib/apiClient"
import { toast } from "react-hot-toast"
import { formatDoctorName } from "@/lib/utils"

const RATING_LABELS: Record<number, string> = {
  1: "Poor",
  2: "Fair",
  3: "Good",
  4: "Very Good",
  5: "Excellent",
}

interface RateDoctorDialogProps {
  open: boolean
  onClose: () => void
  chatId: string | null
  doctorName?: string
  specialization?: string
  mode?: "chat" | "voice" | "video"
  onRated?: (result: { rating: number; review: string; doctorAverageRating?: number }) => void
}

export function RateDoctorDialog({
  open,
  onClose,
  chatId,
  doctorName = "Doctor",
  specialization,
  mode = "chat",
  onRated,
}: RateDoctorDialogProps) {
  const [rating, setRating] = useState<number | null>(5)
  const [hover, setHover] = useState<number>(-1)
  const [review, setReview] = useState("")
  const [submitting, setSubmitting] = useState(false)

  const modeConfig =
    mode === "video"
      ? { label: "Video Consultation", icon: Video }
      : mode === "voice"
      ? { label: "Voice Consultation", icon: Phone }
      : { label: "Chat Consultation", icon: MessageSquare }

  const ModeIcon = modeConfig.icon
  const activeValue = hover !== -1 ? hover : rating || 0

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!chatId || !rating || rating < 1) {
      toast.error("Please select a star rating.")
      return
    }

    setSubmitting(true)
    try {
      const res = await api.post(`/chats/${chatId}/rate`, {
        rating,
        review: review.trim(),
      })
      if (res.data?.success) {
        toast.success("Thank you for rating your doctor!")
        onRated?.({
          rating,
          review: review.trim(),
          doctorAverageRating: res.data.data?.doctorAverageRating,
        })
        setReview("")
        onClose()
      }
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Failed to submit rating")
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="xs"
      fullWidth
      slotProps={{
        paper: {
          elevation: 0,
          sx: {
            borderRadius: "18px",
            border: "1px solid #E2E8F0",
            boxShadow: "0 24px 48px -16px rgba(11, 29, 58, 0.18)",
            overflow: "hidden",
          },
        },
      }}
    >
      <form onSubmit={handleSubmit}>
        <DialogTitle
          sx={{
            px: 3,
            py: 2.25,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 1.5,
          }}
        >
          <Box sx={{ minWidth: 0 }}>
            <Chip
              icon={<ModeIcon size={12} strokeWidth={1.75} />}
              label={modeConfig.label}
              size="small"
              sx={{
                height: 22,
                fontSize: 11,
                fontWeight: 600,
                bgcolor: "#EFF4FF",
                color: "#1E44D9",
                borderRadius: "999px",
                mb: 0.75,
                "& .MuiChip-icon": { color: "#2855FF", ml: 0.75 },
              }}
            />
            <Typography sx={{ fontSize: 17, fontWeight: 600, color: "#0B1D3A", letterSpacing: "-0.015em" }}>
              Rate your consultation
            </Typography>
          </Box>
          <IconButton
            size="small"
            aria-label="Close"
            onClick={onClose}
            sx={{ color: "#64748B", borderRadius: "8px", "&:hover": { bgcolor: "#F1F5F9", color: "#0B1D3A" } }}
          >
            <X size={18} strokeWidth={1.6} />
          </IconButton>
        </DialogTitle>

        <Divider sx={{ borderColor: "#EEF2F6" }} />

        <DialogContent sx={{ p: 3, display: "flex", flexDirection: "column", gap: 2.5 }}>
          <Box
            sx={{
              p: 1.75,
              borderRadius: "12px",
              bgcolor: "#F8FAFC",
              border: "1px solid #EEF2F6",
              textAlign: "center",
            }}
          >
            <Typography sx={{ fontSize: 14.5, fontWeight: 600, color: "#0B1D3A" }}>
              {formatDoctorName(doctorName)}
            </Typography>
            {specialization && (
              <Typography sx={{ fontSize: 12, color: "#64748B", mt: 0.25 }}>
                {specialization}
              </Typography>
            )}
          </Box>

          <Stack spacing={1} sx={{ alignItems: "center" }}>
            <Rating
              name="doctor-consultation-rating"
              value={rating}
              onChange={(_, newValue) => setRating(newValue)}
              onChangeActive={(_, newHover) => setHover(newHover)}
              size="large"
              icon={<Star size={30} fill="#F59E0B" color="#F59E0B" style={{ margin: "0 3px" }} />}
              emptyIcon={<Star size={30} color="#CBD5E1" style={{ margin: "0 3px" }} />}
            />
            <Typography sx={{ fontSize: 13, fontWeight: 600, color: "#2855FF", minHeight: 20 }}>
              {RATING_LABELS[activeValue] || "Select a rating"}
            </Typography>
          </Stack>

          <TextField
            multiline
            rows={3}
            fullWidth
            placeholder="Share your experience with the doctor (optional)..."
            value={review}
            onChange={(e) => setReview(e.target.value)}
            slotProps={{
              htmlInput: { maxLength: 500 },
            }}
            sx={{
              "& .MuiOutlinedInput-root": {
                borderRadius: "12px",
                bgcolor: "#FFFFFF",
                fontSize: 13.5,
                "& fieldset": { borderColor: "#E2E8F0" },
                "&:hover fieldset": { borderColor: "#CBD5E1" },
                "&.Mui-focused fieldset": { borderColor: "#2855FF", borderWidth: "1.5px" },
              },
            }}
          />
        </DialogContent>

        <Divider sx={{ borderColor: "#EEF2F6" }} />

        <DialogActions sx={{ px: 3, py: 2, gap: 1 }}>
          <MuiButton
            type="button"
            variant="outlined"
            onClick={onClose}
            sx={{
              height: 36,
              px: 2,
              borderRadius: "8px",
              textTransform: "none",
              fontSize: 13.5,
              fontWeight: 500,
              color: "#475569",
              borderColor: "#E2E8F0",
              "&:hover": { borderColor: "#CBD5E1", bgcolor: "#F8FAFC" },
            }}
          >
            Skip
          </MuiButton>
          <MuiButton
            type="submit"
            variant="contained"
            disableElevation
            disabled={submitting || !rating}
            sx={{
              height: 36,
              px: 2.5,
              borderRadius: "8px",
              textTransform: "none",
              fontSize: 13.5,
              fontWeight: 500,
              bgcolor: "#2855FF",
              "&:hover": { bgcolor: "#1E44D9" },
            }}
          >
            {submitting ? "Submitting..." : "Submit rating"}
          </MuiButton>
        </DialogActions>
      </form>
    </Dialog>
  )
}

