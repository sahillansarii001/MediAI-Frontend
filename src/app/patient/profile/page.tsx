"use client"

import { useState, useEffect, useRef } from "react"
import Link from "next/link"
import { motion, useReducedMotion } from "framer-motion"
import { User, Mail, Phone, Calendar, Droplet, MapPin, Edit3, Upload, Check, Shield, Camera, ShieldAlert, Clock } from "lucide-react"
import Box from "@mui/material/Box"
import Divider from "@mui/material/Divider"
import MenuItem from "@mui/material/MenuItem"
import MuiButton from "@mui/material/Button"
import Paper from "@mui/material/Paper"
import Select from "@mui/material/Select"
import Stack from "@mui/material/Stack"
import TextField from "@mui/material/TextField"
import Typography from "@mui/material/Typography"
import api from "@/lib/apiClient"
import { toast } from "react-hot-toast"

const BACKEND_URL = process.env.NEXT_PUBLIC_API_URL?.replace("/api", "") || "http://localhost:5000"

const fieldSx = (isEditing: boolean) => ({
  "& .MuiOutlinedInput-root": {
    borderRadius: "10px",
    bgcolor: isEditing ? "#FFFFFF" : "#FFFFFF",
    fontSize: 14,
    color: "#0a0a0a",
    "& fieldset": { borderColor: isEditing ? "#CBD5E1" : "#E2E8F0" },
    "&:hover fieldset": { borderColor: isEditing ? "#00DCE5" : "#E2E8F0" },
    "&.Mui-focused fieldset": { borderColor: "#00DCE5", borderWidth: "1.5px" },
    "&.Mui-disabled": {
      bgcolor: "#FFFFFF",
      WebkitTextFillColor: "#334155",
    },
    "& .MuiInputBase-input.Mui-disabled": {
      WebkitTextFillColor: "#334155",
      cursor: "default",
    },
  },
})

export default function ProfileSettings() {
  const prefersReducedMotion = useReducedMotion()
  const [isLoading, setIsLoading] = useState(false)
  const [isUploading, setIsUploading] = useState(false)
  const [isEditing, setIsEditing] = useState(false)
  const [savedForm, setSavedForm] = useState<any>(null)
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const [userEmergencies, setUserEmergencies] = useState<any[]>([])
  const [isEmergenciesLoading, setIsEmergenciesLoading] = useState(false)

  const [form, setForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    dob: "",
    bloodGroup: "",
    address: "",
    sex: "",
    emergencyName: "",
    emergencyPhone: "",
    emergencyRelation: "",
  })

  useEffect(() => {
    const loadProfile = () => {
      if (typeof window !== "undefined") {
        const stored = sessionStorage.getItem("user")
        if (stored) {
          try {
            const parsed = JSON.parse(stored)
            const u = parsed.user || parsed
            const ec = u.emergencyContact || {}
            const initial = {
              fullName: u.fullName || u.name || "",
              email: u.email || "",
              phone: u.phone || "",
              dob: u.dob || "",
              bloodGroup: u.bloodGroup || "",
              address: u.address || "",
              sex: u.sex || "",
              emergencyName: ec.name || "",
              emergencyPhone: ec.phone || "",
              emergencyRelation: ec.relation || "",
            }
            setForm(initial)
            setSavedForm(initial)
            if (u.avatar) {
              setAvatarPreview(
                u.avatar.startsWith("http") ? u.avatar : `${BACKEND_URL}/uploads/${u.avatar}`
              )
            }
          } catch (e) {
            console.error("Failed to parse session user")
          }
        }
      }
    }

    loadProfile()
    window.addEventListener("profileUpdated", loadProfile)

    const fetchEmergencies = async () => {
      setIsEmergenciesLoading(true)
      try {
        const res = await api.get("/emergency/patient")
        if (res.data.success) {
          setUserEmergencies(res.data.data)
        }
      } catch (err) {
        console.error("Failed to fetch emergency history", err)
      } finally {
        setIsEmergenciesLoading(false)
      }
    }
    fetchEmergencies()

    return () => window.removeEventListener("profileUpdated", loadProfile)
  }, [])

  const updateField = (key: keyof typeof form, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }))
  }

  const handleDiscard = () => {
    if (savedForm) setForm(savedForm)
    setIsEditing(false)
  }

  const handlePhotoClick = () => {
    fileInputRef.current?.click()
  }

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (!file.type.startsWith("image/")) {
      toast.error("Please select an image file (JPG, PNG, etc.)")
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image must be smaller than 5 MB")
      return
    }

    const reader = new FileReader()
    reader.onloadend = () => setAvatarPreview((reader.result as string) || null)
    reader.readAsDataURL(file)

    try {
      setIsUploading(true)
      const formData = new FormData()
      formData.append("avatar", file)
      const res = await api.patch("/auth/avatar", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      })
      if (res.data.success) {
        toast.success("Profile photo updated")
        const stored = JSON.parse(sessionStorage.getItem("user") || "{}")
        const base = stored.user || stored
        base.avatar = res.data.data.avatar
        sessionStorage.setItem("user", JSON.stringify({ ...stored, ...base }))
        window.dispatchEvent(new CustomEvent("profileUpdated"))
        setAvatarPreview(`${BACKEND_URL}/uploads/${res.data.data.avatar}`)
      }
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Failed to upload photo")
    } finally {
      setIsUploading(false)
      if (fileInputRef.current) fileInputRef.current.value = ""
    }
  }

  const handleSave = async () => {
    try {
      setIsLoading(true)
      const res = await api.patch("/auth/profile", {
        fullName: form.fullName,
        email: form.email,
        phone: form.phone,
        sex: form.sex,
        address: form.address,
        dob: form.dob,
        bloodGroup: form.bloodGroup,
        emergencyContact: {
          name: form.emergencyName,
          phone: form.emergencyPhone,
          relation: form.emergencyRelation,
        },
      })
      if (res.data.success) {
        toast.success("Profile updated successfully")
        setSavedForm({ ...form })
        const stored = JSON.parse(sessionStorage.getItem("user") || "{}")
        const base = stored.user || stored
        const updated = { ...base, ...res.data.data }
        sessionStorage.setItem("user", JSON.stringify(updated))
        window.dispatchEvent(new CustomEvent("profileUpdated"))
        setIsEditing(false)
      }
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Failed to update profile")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 3, pb: 5 }}>
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleFileChange}
      />

      {/* Header */}
      <Box>
        <Typography
          component="h1"
          sx={{
            fontFamily: "var(--font-display), sans-serif",
            fontSize: { xs: 22, sm: 26 },
            fontWeight: 600,
            letterSpacing: "-0.02em",
            color: "#0a0a0a",
            lineHeight: 1.2,
          }}
        >
          Profile &amp; Settings
        </Typography>
        <Typography sx={{ fontSize: 14, color: "#6b6b6b", mt: 0.5 }}>
          Manage your personal details, emergency contact, and security preferences
        </Typography>
      </Box>

      {/* Main 2-Column Workspace */}
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", lg: "4fr 8fr" },
          gap: 3,
          alignItems: "start",
        }}
      >
        {/* Left: Profile Summary Card */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
        >
          <Paper
            elevation={0}
            sx={{
              borderRadius: "16px",
              border: "1px solid #E5E5E5",
              bgcolor: "#FFFFFF",
              overflow: "hidden",
            }}
          >
            <Box sx={{ height: 96, bgcolor: "#f5f5f5", borderBottom: "1px solid #D4D4D4" }} />

            <Box sx={{ position: "relative", mt: "-48px", display: "flex", justifyContent: "center" }}>
              <Box className="relative group">
                <Box
                  sx={{
                    width: 96,
                    height: 96,
                    borderRadius: "9999px",
                    border: "4px solid #FFFFFF",
                    bgcolor: "#f5f5f5",
                    boxShadow: "0 6px 18px -6px rgba(11, 29, 58, 0.2)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    overflow: "hidden",
                  }}
                >
                  {avatarPreview ? (
                    <img src={avatarPreview} alt="Profile" className="h-full w-full object-cover" />
                  ) : (
                    <User size={38} strokeWidth={1.75} color="#00DCE5" />
                  )}
                </Box>
                <button
                  type="button"
                  aria-label="Change profile photo"
                  onClick={handlePhotoClick}
                  disabled={isUploading}
                  className="absolute inset-0 rounded-full bg-[#0a0a0a]/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                >
                  {isUploading ? (
                    <span className="h-5 w-5 rounded-full border-2 border-white border-t-transparent animate-spin" />
                  ) : (
                    <Camera className="h-5 w-5 text-white" />
                  )}
                </button>
              </Box>
            </Box>

            <Box sx={{ px: 3, pt: 2, pb: 3, textAlign: "center" }}>
              <Stack direction="row" spacing={1} sx={{ alignItems: "center", justifyContent: "center" }}>
                <Typography sx={{ fontSize: 19, fontWeight: 600, color: "#0a0a0a", letterSpacing: "-0.015em" }}>
                  {form.fullName || "Patient"}
                </Typography>
                <Box
                  sx={{
                    px: 1.1,
                    py: 0.3,
                    borderRadius: "999px",
                    bgcolor: "#f5f5f5",
                    border: "1px solid #D4D4D4",
                    color: "#00C4CC",
                    fontSize: 11,
                    fontWeight: 600,
                  }}
                >
                  Patient
                </Box>
              </Stack>

              <Stack direction="row" spacing={0.75} sx={{ alignItems: "center", justifyContent: "center", mt: 0.75 }}>
                <Box sx={{ width: 7, height: 7, borderRadius: "9999px", bgcolor: "#10B981" }} />
                <Typography sx={{ fontSize: 12.5, fontWeight: 500, color: "#047857" }}>
                  Active session
                </Typography>
              </Stack>

              <Divider sx={{ borderColor: "#EEF3FA", my: 2.5 }} />

              <Stack spacing={1.5} sx={{ textAlign: "left" }}>
                {[
                  { icon: Mail, label: "Email", value: form.email },
                  { icon: Phone, label: "Phone", value: form.phone },
                  { icon: Calendar, label: "Date of birth", value: form.dob },
                  { icon: Droplet, label: "Blood group", value: form.bloodGroup },
                  { icon: MapPin, label: "Address", value: form.address },
                ].map(({ icon: Icon, label, value }) => (
                  <Stack key={label} direction="row" spacing={1.5} sx={{ alignItems: "center", justifyContent: "space-between" }}>
                    <Stack direction="row" spacing={1} sx={{ alignItems: "center", color: "#64748B", flexShrink: 0 }}>
                      <Icon size={14.5} strokeWidth={1.75} />
                      <Typography sx={{ fontSize: 12.5, color: "#64748B" }}>{label}</Typography>
                    </Stack>
                    <Typography
                      sx={{
                        fontSize: 12.5,
                        fontWeight: 500,
                        color: "#0a0a0a",
                        textAlign: "right",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                        fontVariantNumeric: "tabular-nums",
                      }}
                    >
                      {value || "—"}
                    </Typography>
                  </Stack>
                ))}
              </Stack>

              <MuiButton
                component={Link}
                href="/patient/profile/security"
                fullWidth
                variant="outlined"
                startIcon={<Shield size={15} strokeWidth={1.85} />}
                sx={{
                  mt: 3,
                  height: 38,
                  borderRadius: "10px",
                  borderColor: "#E5E5E5",
                  color: "#0a0a0a",
                  bgcolor: "#FFFFFF",
                  fontSize: 13,
                  fontWeight: 500,
                  textTransform: "none",
                  "&:hover": { borderColor: "#00DCE5", color: "#00DCE5", bgcolor: "#FFFFFF" },
                }}
              >
                Security Settings
              </MuiButton>
            </Box>
          </Paper>
        </motion.div>

        {/* Right: Personal Information & Emergency History */}
        <Stack spacing={3}>
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.4, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
          >
            <Paper
              elevation={0}
              sx={{
                borderRadius: "16px",
                border: "1px solid #E5E5E5",
                bgcolor: "#FFFFFF",
                overflow: "hidden",
              }}
            >
              <Box sx={{ px: 3, py: 2.25, borderBottom: "1px solid #EEF3FA" }}>
                <Stack
                  direction={{ xs: "column", sm: "row" }}
                  spacing={2}
                  sx={{ alignItems: { sm: "center" }, justifyContent: "space-between" }}
                >
                  <Box>
                    <Typography sx={{ fontSize: 17, fontWeight: 600, color: "#0a0a0a" }}>
                      Personal information
                    </Typography>
                    <Typography sx={{ fontSize: 13, color: "#6b6b6b", mt: 0.25 }}>
                      {isEditing ? "Make changes below and click Save Changes" : "Your verified contact and clinical profile details"}
                    </Typography>
                  </Box>

                  <Stack direction="row" spacing={1.25} sx={{ alignItems: "center", flexShrink: 0 }}>
                    {!isEditing ? (
                      <>
                        <MuiButton
                          type="button"
                          variant="outlined"
                          disabled={isUploading}
                          onClick={handlePhotoClick}
                          startIcon={<Upload size={14.5} strokeWidth={1.85} />}
                          sx={{
                            height: 36,
                            px: 1.75,
                            borderRadius: "9px",
                            borderColor: "#E5E5E5",
                            color: "#0a0a0a",
                            bgcolor: "#FFFFFF",
                            fontSize: 13,
                            fontWeight: 500,
                            textTransform: "none",
                            "&:hover": { borderColor: "#00DCE5", color: "#00DCE5", bgcolor: "#FFFFFF" },
                          }}
                        >
                          {isUploading ? "Uploading..." : "Change photo"}
                        </MuiButton>
                        <MuiButton
                          type="button"
                          variant="contained"
                          disableElevation
                          onClick={() => setIsEditing(true)}
                          startIcon={<Edit3 size={14.5} strokeWidth={1.85} />}
                          sx={{
                            height: 36,
                            px: 2,
                            borderRadius: "9px",
                            bgcolor: "#00DCE5",
                            color: "#FFFFFF",
                            fontSize: 13,
                            fontWeight: 500,
                            textTransform: "none",
                            "&:hover": { bgcolor: "#00C4CC" },
                          }}
                        >
                          Edit profile
                        </MuiButton>
                      </>
                    ) : (
                      <>
                        <MuiButton
                          type="button"
                          variant="outlined"
                          onClick={handleDiscard}
                          sx={{
                            height: 36,
                            px: 1.75,
                            borderRadius: "9px",
                            borderColor: "#E5E5E5",
                            color: "#475569",
                            fontSize: 13,
                            fontWeight: 500,
                            textTransform: "none",
                            "&:hover": { borderColor: "#CBD5E1", bgcolor: "#F8FAFC" },
                          }}
                        >
                          Discard
                        </MuiButton>
                        <MuiButton
                          type="button"
                          variant="contained"
                          disableElevation
                          disabled={isLoading}
                          onClick={handleSave}
                          startIcon={<Check size={14.5} strokeWidth={2} />}
                          sx={{
                            height: 36,
                            px: 2,
                            borderRadius: "9px",
                            bgcolor: "#00DCE5",
                            color: "#FFFFFF",
                            fontSize: 13,
                            fontWeight: 500,
                            textTransform: "none",
                            "&:hover": { bgcolor: "#00C4CC" },
                          }}
                        >
                          {isLoading ? "Saving..." : "Save changes"}
                        </MuiButton>
                      </>
                    )}
                  </Stack>
                </Stack>
              </Box>

              <Box sx={{ p: 3 }}>
                {!isEditing ? (
                  <>
                    <Box
                      sx={{
                        display: "grid",
                        gridTemplateColumns: { xs: "1fr", sm: "repeat(2, minmax(0, 1fr))" },
                        gap: 2,
                      }}
                    >
                      {[
                        { label: "Full name", value: form.fullName },
                        { label: "Email address", value: form.email },
                        { label: "Phone number", value: form.phone, tabular: true },
                        { label: "Date of birth", value: form.dob, tabular: true },
                        { label: "Gender", value: form.sex ? form.sex.charAt(0).toUpperCase() + form.sex.slice(1) : "" },
                        { label: "Blood group", value: form.bloodGroup },
                        { label: "Address", value: form.address, full: true },
                      ].map((item) => (
                        <Box
                          key={item.label}
                          sx={{
                            gridColumn: item.full ? { sm: "span 2" } : undefined,
                            px: 2,
                            py: 1.5,
                            borderRadius: "12px",
                            bgcolor: "#FFFFFF",
                            border: "1px solid #EEF3FA",
                          }}
                        >
                          <Typography sx={{ fontSize: 12, fontWeight: 500, color: "#64748B", mb: 0.35 }}>
                            {item.label}
                          </Typography>
                          <Typography
                            sx={{
                              fontSize: 14.5,
                              fontWeight: item.value ? 500 : 400,
                              color: item.value ? "#0a0a0a" : "#94A3B8",
                              fontVariantNumeric: item.tabular ? "tabular-nums" : undefined,
                            }}
                          >
                            {item.value || "Not provided"}
                          </Typography>
                        </Box>
                      ))}
                    </Box>

                    <Paper
                      elevation={0}
                      sx={{
                        mt: 3,
                        p: 2.5,
                        borderRadius: "12px",
                        bgcolor: "#f5f5f5",
                        border: "1px solid #D4D4D4",
                        borderLeft: "3px solid #111111",
                      }}
                    >
                      <Typography sx={{ fontSize: 13.5, fontWeight: 600, color: "#00C4CC", mb: 1.75 }}>
                        Emergency contact
                      </Typography>
                      <Box
                        sx={{
                          display: "grid",
                          gridTemplateColumns: { xs: "1fr", sm: "repeat(3, minmax(0, 1fr))" },
                          gap: 2,
                        }}
                      >
                        {[
                          { label: "Contact name", value: form.emergencyName },
                          { label: "Phone number", value: form.emergencyPhone, tabular: true },
                          { label: "Relationship", value: form.emergencyRelation },
                        ].map((ec) => (
                          <Box
                            key={ec.label}
                            sx={{
                              px: 1.75,
                              py: 1.25,
                              borderRadius: "10px",
                              bgcolor: "#FFFFFF",
                              border: "1px solid #E5E5E5",
                            }}
                          >
                            <Typography sx={{ fontSize: 11.5, fontWeight: 500, color: "#64748B", mb: 0.25 }}>
                              {ec.label}
                            </Typography>
                            <Typography
                              sx={{
                                fontSize: 14,
                                fontWeight: ec.value ? 500 : 400,
                                color: ec.value ? "#0a0a0a" : "#94A3B8",
                                fontVariantNumeric: ec.tabular ? "tabular-nums" : undefined,
                              }}
                            >
                              {ec.value || "Not provided"}
                            </Typography>
                          </Box>
                        ))}
                      </Box>
                    </Paper>
                  </>
                ) : (
                  <>
                    <Box
                      sx={{
                        display: "grid",
                        gridTemplateColumns: { xs: "1fr", sm: "repeat(2, minmax(0, 1fr))" },
                        gap: 2.5,
                      }}
                    >
                      <Box>
                        <Typography component="label" htmlFor="fullName" sx={{ display: "block", fontSize: 12.5, fontWeight: 600, color: "#334155", mb: 0.75 }}>
                          Full name
                        </Typography>
                        <TextField
                          id="fullName"
                          fullWidth
                          size="small"
                          value={form.fullName}
                          onChange={(e) => updateField("fullName", e.target.value)}
                          sx={fieldSx(true)}
                        />
                      </Box>

                      <Box>
                        <Typography component="label" htmlFor="email" sx={{ display: "block", fontSize: 12.5, fontWeight: 600, color: "#334155", mb: 0.75 }}>
                          Email address
                        </Typography>
                        <TextField
                          id="email"
                          type="email"
                          fullWidth
                          size="small"
                          value={form.email}
                          onChange={(e) => updateField("email", e.target.value)}
                          sx={fieldSx(true)}
                        />
                      </Box>

                      <Box>
                        <Typography component="label" htmlFor="phone" sx={{ display: "block", fontSize: 12.5, fontWeight: 600, color: "#334155", mb: 0.75 }}>
                          Phone number
                        </Typography>
                        <TextField
                          id="phone"
                          type="tel"
                          fullWidth
                          size="small"
                          placeholder="+92 312 3456789"
                          value={form.phone}
                          onChange={(e) => updateField("phone", e.target.value)}
                          sx={fieldSx(true)}
                        />
                      </Box>

                      <Box>
                        <Typography component="label" htmlFor="dob" sx={{ display: "block", fontSize: 12.5, fontWeight: 600, color: "#334155", mb: 0.75 }}>
                          Date of birth
                        </Typography>
                        <TextField
                          id="dob"
                          fullWidth
                          size="small"
                          placeholder="DD/MM/YYYY"
                          value={form.dob}
                          onChange={(e) => updateField("dob", e.target.value)}
                          sx={fieldSx(true)}
                        />
                      </Box>

                      <Box>
                        <Typography sx={{ display: "block", fontSize: 12.5, fontWeight: 600, color: "#334155", mb: 0.75 }}>
                          Gender
                        </Typography>
                        <Select
                          fullWidth
                          size="small"
                          displayEmpty
                          value={form.sex}
                          onChange={(e) => updateField("sex", e.target.value)}
                          sx={{
                            borderRadius: "10px",
                            bgcolor: "#FFFFFF",
                            fontSize: 14,
                            "& .MuiOutlinedInput-notchedOutline": { borderColor: "#CBD5E1" },
                            "&:hover .MuiOutlinedInput-notchedOutline": { borderColor: "#00DCE5" },
                            "&.Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: "#00DCE5", borderWidth: "1.5px" },
                          }}
                        >
                          <MenuItem value="" sx={{ fontSize: 14 }}>Select gender</MenuItem>
                          <MenuItem value="male" sx={{ fontSize: 14 }}>Male</MenuItem>
                          <MenuItem value="female" sx={{ fontSize: 14 }}>Female</MenuItem>
                          <MenuItem value="other" sx={{ fontSize: 14 }}>Other</MenuItem>
                        </Select>
                      </Box>

                      <Box>
                        <Typography sx={{ display: "block", fontSize: 12.5, fontWeight: 600, color: "#334155", mb: 0.75 }}>
                          Blood group
                        </Typography>
                        <Select
                          fullWidth
                          size="small"
                          displayEmpty
                          value={form.bloodGroup}
                          onChange={(e) => updateField("bloodGroup", e.target.value)}
                          sx={{
                            borderRadius: "10px",
                            bgcolor: "#FFFFFF",
                            fontSize: 14,
                            "& .MuiOutlinedInput-notchedOutline": { borderColor: "#CBD5E1" },
                            "&:hover .MuiOutlinedInput-notchedOutline": { borderColor: "#00DCE5" },
                            "&.Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: "#00DCE5", borderWidth: "1.5px" },
                          }}
                        >
                          <MenuItem value="" sx={{ fontSize: 14 }}>Select blood group</MenuItem>
                          {["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"].map((g) => (
                            <MenuItem key={g} value={g} sx={{ fontSize: 14 }}>{g}</MenuItem>
                          ))}
                        </Select>
                      </Box>

                      <Box sx={{ gridColumn: { sm: "span 2" } }}>
                        <Typography component="label" htmlFor="address" sx={{ display: "block", fontSize: 12.5, fontWeight: 600, color: "#334155", mb: 0.75 }}>
                          Address
                        </Typography>
                        <TextField
                          id="address"
                          fullWidth
                          size="small"
                          placeholder="Enter your residential address"
                          value={form.address}
                          onChange={(e) => updateField("address", e.target.value)}
                          sx={fieldSx(true)}
                        />
                      </Box>
                    </Box>

                    <Paper
                      elevation={0}
                      sx={{
                        mt: 3,
                        p: 2.5,
                        borderRadius: "12px",
                        bgcolor: "#FFFFFF",
                        border: "1px solid #E5E5E5",
                      }}
                    >
                      <Typography sx={{ fontSize: 13.5, fontWeight: 600, color: "#00C4CC", mb: 2 }}>
                        Emergency contact
                      </Typography>
                      <Box
                        sx={{
                          display: "grid",
                          gridTemplateColumns: { xs: "1fr", sm: "repeat(3, minmax(0, 1fr))" },
                          gap: 2,
                        }}
                      >
                        <Box>
                          <Typography component="label" htmlFor="emergencyName" sx={{ display: "block", fontSize: 12, fontWeight: 500, color: "#475569", mb: 0.65 }}>
                            Contact name
                          </Typography>
                          <TextField
                            id="emergencyName"
                            fullWidth
                            size="small"
                            value={form.emergencyName}
                            onChange={(e) => updateField("emergencyName", e.target.value)}
                            sx={fieldSx(true)}
                          />
                        </Box>

                        <Box>
                          <Typography component="label" htmlFor="emergencyPhone" sx={{ display: "block", fontSize: 12, fontWeight: 500, color: "#475569", mb: 0.65 }}>
                            Phone number
                          </Typography>
                          <TextField
                            id="emergencyPhone"
                            fullWidth
                            size="small"
                            value={form.emergencyPhone}
                            onChange={(e) => updateField("emergencyPhone", e.target.value)}
                            sx={fieldSx(true)}
                          />
                        </Box>

                        <Box>
                          <Typography component="label" htmlFor="emergencyRelation" sx={{ display: "block", fontSize: 12, fontWeight: 500, color: "#475569", mb: 0.65 }}>
                            Relationship
                          </Typography>
                          <TextField
                            id="emergencyRelation"
                            fullWidth
                            size="small"
                            placeholder="e.g. Father, Spouse"
                            value={form.emergencyRelation}
                            onChange={(e) => updateField("emergencyRelation", e.target.value)}
                            sx={fieldSx(true)}
                          />
                        </Box>
                      </Box>
                    </Paper>
                  </>
                )}
              </Box>
            </Paper>
          </motion.div>

          {/* Emergency History Card */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.4, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
          >
            <Paper
              elevation={0}
              sx={{
                borderRadius: "16px",
                border: "1px solid #E5E5E5",
                bgcolor: "#FFFFFF",
                overflow: "hidden",
              }}
            >
              <Box sx={{ px: 3, py: 2, bgcolor: "#FFFFFF", borderBottom: "1px solid #EEF3FA" }}>
                <Stack direction="row" spacing={1.25} sx={{ alignItems: "center" }}>
                  <ShieldAlert size={18} strokeWidth={1.85} color="#B91C1C" />
                  <Box>
                    <Typography sx={{ fontSize: 16, fontWeight: 600, color: "#0a0a0a" }}>
                      Emergency history
                    </Typography>
                    <Typography sx={{ fontSize: 12.5, color: "#6b6b6b" }}>
                      Your past SOS alerts and resolution statuses
                    </Typography>
                  </Box>
                </Stack>
              </Box>

              <Box sx={{ p: 3 }}>
                {isEmergenciesLoading ? (
                  <Typography sx={{ fontSize: 13.5, color: "#64748B" }}>Loading emergency history...</Typography>
                ) : userEmergencies.length === 0 ? (
                  <Typography sx={{ fontSize: 13.5, color: "#64748B" }}>No emergency history found.</Typography>
                ) : (
                  <Stack spacing={2.5}>
                    <Box
                      sx={{
                        display: "grid",
                        gridTemplateColumns: { xs: "repeat(2, 1fr)", md: "repeat(4, 1fr)" },
                        gap: 1.5,
                      }}
                    >
                      {[
                        { label: "Total SOS", value: userEmergencies.length, color: "#0a0a0a" },
                        { label: "Resolved", value: userEmergencies.filter((e) => e.status === "resolved").length, color: "#047857" },
                        { label: "Pending", value: userEmergencies.filter((e) => e.status !== "resolved").length, color: "#B45309" },
                        { label: "Last alert", value: new Date(userEmergencies[0].createdAt).toLocaleDateString(), color: "#00DCE5", small: true },
                      ].map((stat) => (
                        <Box
                          key={stat.label}
                          sx={{
                            p: 1.75,
                            borderRadius: "12px",
                            bgcolor: "#FFFFFF",
                            border: "1px solid #EEF3FA",
                          }}
                        >
                          <Typography sx={{ fontSize: 12, fontWeight: 500, color: "#64748B" }}>
                            {stat.label}
                          </Typography>
                          <Typography
                            sx={{
                              fontSize: stat.small ? 15 : 22,
                              fontWeight: 600,
                              color: stat.color,
                              mt: stat.small ? 1 : 0.25,
                              fontVariantNumeric: "tabular-nums",
                            }}
                          >
                            {stat.value}
                          </Typography>
                        </Box>
                      ))}
                    </Box>

                    <Stack spacing={1.25} sx={{ maxHeight: 300, overflowY: "auto" }}>
                      {userEmergencies.map((e) => (
                        <Box
                          key={e._id}
                          sx={{
                            p: 2,
                            borderRadius: "12px",
                            border: "1px solid #E5E5E5",
                            bgcolor: "#FFFFFF",
                            display: "flex",
                            flexDirection: { xs: "column", sm: "row" },
                            alignItems: { sm: "center" },
                            justifyContent: "space-between",
                            gap: 1.5,
                          }}
                        >
                          <Box>
                            <Stack direction="row" spacing={1} sx={{ alignItems: "center", mb: 0.75 }}>
                              <Box
                                sx={{
                                  px: 1.1,
                                  py: 0.3,
                                  borderRadius: "999px",
                                  bgcolor: e.status === "resolved" ? "#ECFDF5" : "#FFFBEB",
                                  border: "1px solid",
                                  borderColor: e.status === "resolved" ? "#A7F3D0" : "#FDE68A",
                                  color: e.status === "resolved" ? "#047857" : "#B45309",
                                  fontSize: 11.5,
                                  fontWeight: 600,
                                  textTransform: "capitalize",
                                }}
                              >
                                {e.status}
                              </Box>
                              <Box
                                sx={{
                                  px: 1.1,
                                  py: 0.3,
                                  borderRadius: "999px",
                                  bgcolor: e.riskLevel === "Critical" ? "#FEF2F2" : "#f5f5f5",
                                  border: "1px solid",
                                  borderColor: e.riskLevel === "Critical" ? "#FECACA" : "#D4D4D4",
                                  color: e.riskLevel === "Critical" ? "#B91C1C" : "#00C4CC",
                                  fontSize: 11.5,
                                  fontWeight: 600,
                                }}
                              >
                                {e.riskLevel} Risk
                              </Box>
                            </Stack>
                            <Typography sx={{ fontSize: 13.5, fontWeight: 500, color: "#0a0a0a" }}>
                              {e.symptoms}
                            </Typography>
                          </Box>

                          <Stack
                            direction={{ xs: "row", sm: "column" }}
                            spacing={{ xs: 1.5, sm: 0.25 }}
                            sx={{ alignItems: { sm: "flex-end" }, flexShrink: 0 }}
                          >
                            <Stack direction="row" spacing={0.5} sx={{ alignItems: "center", color: "#64748B" }}>
                              <Clock size={13} strokeWidth={1.75} />
                              <Typography sx={{ fontSize: 12, fontVariantNumeric: "tabular-nums" }}>
                                {new Date(e.createdAt).toLocaleDateString()}
                              </Typography>
                            </Stack>
                            <Typography sx={{ fontSize: 11.5, color: "#898D94", fontVariantNumeric: "tabular-nums" }}>
                              {new Date(e.createdAt).toLocaleTimeString()}
                            </Typography>
                          </Stack>
                        </Box>
                      ))}
                    </Stack>
                  </Stack>
                )}
              </Box>
            </Paper>
          </motion.div>
        </Stack>
      </Box>
    </Box>
  )
}
