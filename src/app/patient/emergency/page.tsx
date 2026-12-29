"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { motion, useReducedMotion } from "framer-motion"
import { Phone, MapPin, AlertCircle, HeartPulse, ShieldAlert, Navigation, Loader2, Plus } from "lucide-react"
import Box from "@mui/material/Box"
import MuiButton from "@mui/material/Button"
import Paper from "@mui/material/Paper"
import Stack from "@mui/material/Stack"
import Switch from "@mui/material/Switch"
import Typography from "@mui/material/Typography"
import api from "@/lib/apiClient"
import { toast } from "react-hot-toast"
import { useFlyingLaunch, FlyingPlaneOverlay } from "@/components/ui/FlyingLaunchPlane"

const formatClinicalList = (value: unknown, fallback = "None reported") => {
  if (Array.isArray(value)) {
    const cleaned = value.map((v) => String(v || "").trim()).filter(Boolean)
    return cleaned.length > 0 ? cleaned.join(", ") : fallback
  }
  if (typeof value === "string" && value.trim()) {
    return value.trim()
  }
  return fallback
}

export default function EmergencySOS() {
  const prefersReducedMotion = useReducedMotion()
  const { iconRef: sosIconRef, flights: sosFlights, triggerLaunch: triggerSosLaunch } = useFlyingLaunch()
  const [user, setUser] = useState<any>(null)
  const [isAlerting, setIsAlerting] = useState(false)
  const [hospitals, setHospitals] = useState<any[]>([])
  const [locationEnabled, setLocationEnabled] = useState(false)
  const [isToggling, setIsToggling] = useState(false)
  const [locationNotice, setLocationNotice] = useState<string | null>(null)

  useEffect(() => {
    if (typeof window !== "undefined") {
      const storedUser = sessionStorage.getItem("user")
      if (storedUser) {
        try {
          const parsed = JSON.parse(storedUser)
          const u = parsed.user || parsed
          setUser(u)
          if (u?.emergencyLocationEnabled) {
            setLocationEnabled(true)
          }
        } catch (e) {
          console.error("Failed to parse session user")
        }
      }
    }

    if (typeof window === "undefined" || !("permissions" in navigator)) return
    let mounted = true
    let permStatus: PermissionStatus | null = null

    navigator.permissions
      .query({ name: "geolocation" as PermissionName })
      .then((status) => {
        if (!mounted) return
        permStatus = status
        if (status.state === "granted") {
          setLocationNotice(null)
        }
        status.onchange = () => {
          if (!mounted) return
          if (status.state === "granted") {
            setLocationNotice(null)
          }
        }
      })
      .catch(() => {})

    return () => {
      mounted = false
      if (permStatus) permStatus.onchange = null
    }
  }, [])

  const saveLocationPreference = async (enabled: boolean) => {
    try {
      const res = await api.patch("/auth/profile", { emergencyLocationEnabled: enabled })
      if (res.data.success) {
        setLocationEnabled(enabled)
        const storedUser = JSON.parse(sessionStorage.getItem("user") || "{}")
        const baseUser = storedUser.user || storedUser
        const updatedUser = { ...baseUser, emergencyLocationEnabled: enabled }
        sessionStorage.setItem("user", JSON.stringify(updatedUser))
        setUser(updatedUser)
        window.dispatchEvent(new CustomEvent("profileUpdated"))
        return true
      }
    } catch (err) {
      console.error("Failed to update location preference", err)
      toast.error("Failed to save location preference.")
    }
    return false
  }

  const handleToggleLocation = async (enabled: boolean, skipGpsCheck = false) => {
    if (isToggling) return
    setIsToggling(true)

    if (enabled && !skipGpsCheck) {
      if (typeof window !== "undefined" && !window.isSecureContext) {
        setLocationNotice(
          "Browser GPS requires HTTPS or localhost. Allow HTTPS or enable SOS without live GPS."
        )
        toast.error("Location prompt requires HTTPS or localhost.")
        setIsToggling(false)
        return
      }

      if (navigator.geolocation) {
        try {
          await new Promise((resolve, reject) => {
            navigator.geolocation.getCurrentPosition(resolve, reject, {
              enableHighAccuracy: false,
              timeout: 10000,
              maximumAge: 60000,
            })
          })
          setLocationNotice(null)
        } catch (err: any) {
          const code = err?.code
          if (code === 1) {
            setLocationNotice(
              "Browser blocked the location popup. Click the icon left of the URL bar → Location → Allow (or check OS Location Services), then click Retry."
            )
            toast.error("Location permission is blocked in browser settings.")
          } else {
            setLocationNotice(
              "Could not get a GPS fix right now. You can retry or enable SOS without live GPS."
            )
            toast.error("Unable to fetch GPS location right now.")
          }
          setIsToggling(false)
          return
        }
      } else {
        setLocationNotice("Geolocation is not supported by this browser.")
        toast.error("Geolocation is not supported by your browser.")
        setIsToggling(false)
        return
      }
    } else if (!enabled) {
      setLocationNotice(null)
    }

    const saved = await saveLocationPreference(enabled)
    if (saved && enabled && skipGpsCheck) {
      setLocationNotice(null)
      toast.success("Emergency SOS enabled (without live GPS).")
    }
    setIsToggling(false)
  }

  const handleEmergencyAlert = async () => {
    triggerSosLaunch()
    if (!locationEnabled) {
      toast.error("Please enable Emergency Location Sharing first to send your live location.")
      return
    }

    setIsAlerting(true)
    try {
      let latitude: number | null = null
      let longitude: number | null = null
      let accuracy = 0

      if (navigator.geolocation) {
        try {
          const pos = await new Promise<GeolocationPosition>((resolve, reject) => {
            navigator.geolocation.getCurrentPosition(resolve, reject, {
              enableHighAccuracy: true,
              timeout: 8000,
              maximumAge: 60000,
            })
          })
          latitude = pos.coords.latitude
          longitude = pos.coords.longitude
          accuracy = pos.coords.accuracy
        } catch (geoErr) {
          console.warn("Could not fetch real GPS coordinates, sending SOS without GPS.", geoErr)
          toast("GPS unavailable — sending SOS alert without exact coordinates.", { icon: "⚠️" })
        }
      }

      const payload = {
        symptoms: "Patient initiated Emergency SOS",
        riskLevel: "High",
        latitude,
        longitude,
        accuracy,
      }

      const res = await api.post("/emergency", payload)
      if (res.data.success) {
        toast.success("Emergency alert sent. Nearby doctors have been notified.")
        if (res.data.mockHospitals) {
          setHospitals(res.data.mockHospitals)
        }
      }
    } catch (err) {
      console.error("Failed to send emergency alert:", err)
      toast.error("Failed to send emergency alert. Please call 112 directly.")
    } finally {
      setIsAlerting(false)
    }
  }

  const getEmergencyContactName = () => {
    if (!user?.emergencyContact) return "No contact provided"
    if (typeof user.emergencyContact === "string") return user.emergencyContact
    if (typeof user.emergencyContact === "object") {
      const { name, relation } = user.emergencyContact
      const relStr = relation ? ` (${relation})` : ""
      return `${name || ""}${relStr}`.trim() || "No contact provided"
    }
    return "No contact provided"
  }

  const getEmergencyContactInitial = () => {
    if (!user?.emergencyContact) return "EC"
    if (typeof user.emergencyContact === "string") {
      return user.emergencyContact.charAt(0).toUpperCase()
    }
    if (typeof user.emergencyContact === "object" && user.emergencyContact.name) {
      return user.emergencyContact.name.charAt(0).toUpperCase()
    }
    return "EC"
  }

  const getEmergencyPhone = () => {
    if (!user?.emergencyContact) return ""
    if (typeof user.emergencyContact === "string") {
      const match = user.emergencyContact.match(/\+?[0-9\s-]{7,}/)
      return match ? match[0].trim() : ""
    }
    if (typeof user.emergencyContact === "object") {
      return user.emergencyContact.phone || ""
    }
    return ""
  }

  const emergencyPhone = getEmergencyPhone()

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 3, pb: 5, width: "100%", maxWidth: 920, mx: "auto" }}>
      {/* Header */}
      <Stack direction="row" spacing={2} sx={{ alignItems: "center" }}>
        <Box
          sx={{
            width: 44,
            height: 44,
            borderRadius: "12px",
            bgcolor: "#FEF2F2",
            border: "1px solid #FECACA",
            color: "#DC2626",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
          }}
        >
          <ShieldAlert size={22} strokeWidth={1.85} />
        </Box>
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
            Emergency SOS
          </Typography>
          <Typography sx={{ fontSize: 14, color: "#6b6b6b", mt: 0.35 }}>
            Immediate assistance, live GPS alerting, and responder Medical ID
          </Typography>
        </Box>
      </Stack>

      {/* Primary Emergency Actions */}
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", md: "repeat(2, minmax(0, 1fr))" },
          gap: 3,
          alignItems: "stretch",
        }}
      >
        {/* Ambulance Card */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
        >
          <Paper
            elevation={0}
            sx={{
              height: "100%",
              p: 3,
              borderRadius: "16px",
              border: "1px solid #FECACA",
              borderTop: "3px solid #DC2626",
              bgcolor: "#FFFFFF",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              gap: 2.5,
            }}
          >
            <Stack direction="row" spacing={2} sx={{ alignItems: "flex-start" }}>
              <Box
                sx={{
                  width: 46,
                  height: 46,
                  borderRadius: "12px",
                  bgcolor: "#FEF2F2",
                  border: "1px solid #FECACA",
                  color: "#DC2626",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                }}
              >
                <Phone size={20} strokeWidth={1.85} />
              </Box>
              <Box>
                <Typography sx={{ fontSize: 18, fontWeight: 600, color: "#0a0a0a" }}>
                  Ambulance dispatch
                </Typography>
                <Typography sx={{ fontSize: 13.5, color: "#6b6b6b", mt: 0.35, lineHeight: 1.5 }}>
                  Call national emergency medical services immediately for urgent ambulance support
                </Typography>
              </Box>
            </Stack>

            <Box>
              <MuiButton
                component="a"
                href="tel:112"
                fullWidth
                variant="contained"
                disableElevation
                startIcon={<Phone size={17} strokeWidth={2} />}
                sx={{
                  height: 46,
                  borderRadius: "11px",
                  bgcolor: "#DC2626",
                  color: "#FFFFFF",
                  fontSize: 14.5,
                  fontWeight: 600,
                  textTransform: "none",
                  transition: "background-color 180ms ease, box-shadow 220ms ease, transform 300ms cubic-bezier(0.34, 1.56, 0.64, 1)",
                  "@keyframes phoneWindup": {
                    "0%": { transform: "rotate(0deg) scale(1)" },
                    "25%": { transform: "rotate(-16deg) scale(0.92)" },
                    "65%": { transform: "rotate(12deg) scale(1.1)" },
                    "100%": { transform: "rotate(0deg) scale(1.04)" },
                  },
                  "& .MuiButton-startIcon": {
                    transition: "transform 260ms cubic-bezier(0.34, 1.56, 0.64, 1)",
                  },
                  "&:hover": {
                    bgcolor: "#B91C1C",
                    transform: "translateY(-1.5px)",
                    boxShadow: "0 12px 24px -10px rgba(220, 38, 38, 0.55)",
                    "& .MuiButton-startIcon": {
                      animation: "phoneWindup 460ms cubic-bezier(0.34, 1.56, 0.64, 1) forwards",
                    },
                  },
                  "&:active": {
                    transform: "scale(0.97) translateY(0.5px)",
                    transitionDuration: "90ms",
                  },
                }}
              >
                Call 112 Now
              </MuiButton>
              <Typography sx={{ display: { xs: "none", sm: "block" }, fontSize: 12, color: "#898D94", textAlign: "center", mt: 1.25 }}>
                Direct calling works best on mobile devices
              </Typography>
            </Box>
          </Paper>
        </motion.div>

        {/* Medical Alert Card */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, x: 24 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.38, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
        >
          <Paper
            elevation={0}
            sx={{
              height: "100%",
              p: 3,
              borderRadius: "16px",
              border: "1px solid #E5E5E5",
              borderTop: "3px solid #14B8A6",
              bgcolor: "#FFFFFF",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              gap: 2.5,
            }}
          >
            <Stack direction="row" spacing={2} sx={{ alignItems: "flex-start" }}>
              <Box
                sx={{
                  width: 46,
                  height: 46,
                  borderRadius: "12px",
                  bgcolor: "#f5f5f5",
                  border: "1px solid #D4D4D4",
                  color: "#00DCE5",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                }}
              >
                <MapPin size={20} strokeWidth={1.85} />
              </Box>
              <Box>
                <Typography sx={{ fontSize: 18, fontWeight: 600, color: "#0a0a0a" }}>
                  Medical alert &amp; GPS
                </Typography>
                <Typography sx={{ fontSize: 13.5, color: "#6b6b6b", mt: 0.35, lineHeight: 1.5 }}>
                  Notify nearby on-call doctors and share your live GPS coordinates
                </Typography>
              </Box>
            </Stack>

            <Stack spacing={1.5}>
              <Box
                sx={{
                  px: 2,
                  py: 1,
                  borderRadius: "11px",
                  bgcolor: "#FFFFFF",
                  border: "1px solid #E5E5E5",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                }}
              >
                <Typography sx={{ fontSize: 13.5, fontWeight: 500, color: "#0a0a0a" }}>
                  Emergency location sharing
                </Typography>
                <Switch
                  checked={locationEnabled}
                  disabled={isToggling}
                  onChange={(e) => handleToggleLocation(e.target.checked)}
                  slotProps={{ input: { "aria-label": "Emergency location sharing" } }}
                  sx={{
                    "& .MuiSwitch-switchBase.Mui-checked": { color: "#00DCE5" },
                    "& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track": { bgcolor: "#00DCE5" },
                  }}
                />
              </Box>

              {locationNotice && !locationEnabled && (
                <Box
                  sx={{
                    px: 1.75,
                    py: 1.25,
                    borderRadius: "10px",
                    bgcolor: "#FFFBEB",
                    border: "1px solid #FDE68A",
                  }}
                >
                  <Typography sx={{ fontSize: 12.25, color: "#92400E", lineHeight: 1.45 }}>
                    {locationNotice}
                  </Typography>
                  <Stack direction="row" spacing={1} sx={{ mt: 1 }}>
                    <MuiButton
                      size="small"
                      variant="outlined"
                      disabled={isToggling}
                      onClick={() => handleToggleLocation(true)}
                      sx={{
                        textTransform: "none",
                        fontSize: 12,
                        fontWeight: 600,
                        borderRadius: "7px",
                        borderColor: "#D97706",
                        color: "#92400E",
                        py: 0.25,
                        px: 1.25,
                      }}
                    >
                      Retry
                    </MuiButton>
                    <MuiButton
                      size="small"
                      variant="text"
                      disabled={isToggling}
                      onClick={() => handleToggleLocation(true, true)}
                      sx={{
                        textTransform: "none",
                        fontSize: 12,
                        fontWeight: 600,
                        borderRadius: "7px",
                        color: "#00DCE5",
                        py: 0.25,
                        px: 1,
                      }}
                    >
                      Enable without GPS
                    </MuiButton>
                  </Stack>
                </Box>
              )}

              <MuiButton
                type="button"
                fullWidth
                variant="contained"
                disableElevation
                onClick={handleEmergencyAlert}
                disabled={isAlerting || isToggling}
                startIcon={
                  <span ref={sosIconRef} className="inline-flex items-center">
                    {isAlerting ? <Loader2 size={17} className="animate-spin" /> : <Navigation size={17} strokeWidth={2} />}
                  </span>
                }
                sx={{
                  height: 46,
                  borderRadius: "11px",
                  bgcolor: "#00DCE5",
                  color: "#FFFFFF",
                  fontSize: 14.5,
                  fontWeight: 600,
                  textTransform: "none",
                  transition: "background-color 180ms ease, box-shadow 220ms ease, transform 300ms cubic-bezier(0.34, 1.56, 0.64, 1)",
                  "@keyframes sosWindup": {
                    "0%": { transform: "translate(0, 0) rotate(0deg) scale(1)" },
                    "30%": { transform: "translate(-3px, 2.5px) rotate(-14deg) scale(0.9)" },
                    "70%": { transform: "translate(3px, -2.5px) rotate(10deg) scale(1.1)" },
                    "100%": { transform: "translate(1.5px, -1.5px) rotate(4deg) scale(1.04)" },
                  },
                  "& .MuiButton-startIcon": {
                    transition: "transform 260ms cubic-bezier(0.34, 1.56, 0.64, 1)",
                  },
                  "&:hover": {
                    bgcolor: "#00C4CC",
                    transform: "translateY(-1.5px)",
                    boxShadow: "0 12px 24px -10px rgba(40, 85, 255, 0.55)",
                    "& .MuiButton-startIcon": {
                      animation: "sosWindup 460ms cubic-bezier(0.34, 1.56, 0.64, 1) forwards",
                    },
                  },
                  "&:active": {
                    transform: "scale(0.97) translateY(0.5px)",
                    transitionDuration: "90ms",
                  },
                }}
              >
                {isAlerting ? "Alerting..." : "Send SOS & Locate"}
              </MuiButton>
            </Stack>
          </Paper>
        </motion.div>
      </Box>

      {/* Nearby Hospitals */}
      {hospitals.length > 0 && (
        <Paper
          elevation={0}
          sx={{
            p: 3,
            borderRadius: "16px",
            border: "1px solid #D4D4D4",
            bgcolor: "#FFFFFF",
          }}
        >
          <Typography sx={{ fontSize: 16, fontWeight: 600, color: "#0a0a0a", mb: 2 }}>
            Nearby hospitals
          </Typography>
          <Stack spacing={1.25}>
            {hospitals.map((h, i) => (
              <Box
                key={i}
                sx={{
                  p: 2,
                  borderRadius: "12px",
                  border: "1px solid #E5E5E5",
                  bgcolor: "#FFFFFF",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 2,
                }}
              >
                <Box>
                  <Typography sx={{ fontSize: 14.5, fontWeight: 600, color: "#0a0a0a" }}>{h.name}</Typography>
                  <Typography sx={{ fontSize: 12.5, color: "#6b6b6b", fontVariantNumeric: "tabular-nums" }}>
                    {h.distance} km away
                  </Typography>
                </Box>
                <MuiButton
                  component="a"
                  href={`tel:${h.phone}`}
                  variant="outlined"
                  size="small"
                  startIcon={<Phone size={14} />}
                  sx={{
                    height: 34,
                    borderRadius: "9px",
                    borderColor: "#E5E5E5",
                    bgcolor: "#FFFFFF",
                    color: "#0a0a0a",
                    textTransform: "none",
                    fontSize: 13,
                    fontWeight: 500,
                  }}
                >
                  Call
                </MuiButton>
              </Box>
            ))}
          </Stack>
        </Paper>
      )}

      {/* Emergency Contacts */}
      <motion.div
        initial={prefersReducedMotion ? false : { opacity: 0, x: 22 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.4, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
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
          <Box
            sx={{
              px: 3,
              py: 2,
              bgcolor: "#FFFFFF",
              borderBottom: "1px solid #EEF3FA",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 2,
              flexWrap: "wrap",
            }}
          >
            <Stack direction="row" spacing={1.25} sx={{ alignItems: "center" }}>
              <HeartPulse size={18} strokeWidth={1.85} color="#DC2626" />
              <Box>
                <Typography sx={{ fontSize: 15.5, fontWeight: 600, color: "#0a0a0a" }}>
                  Emergency contacts
                </Typography>
                <Typography sx={{ fontSize: 12.5, color: "#6b6b6b" }}>
                  People to notify in case of an emergency
                </Typography>
              </Box>
            </Stack>

            <MuiButton
              component={Link}
              href="/patient/profile"
              size="small"
              variant="outlined"
              startIcon={<Plus size={14} strokeWidth={2} />}
              sx={{
                height: 34,
                px: 1.75,
                borderRadius: "9px",
                borderColor: "#E5E5E5",
                bgcolor: "#FFFFFF",
                color: "#00DCE5",
                fontSize: 12.5,
                fontWeight: 500,
                textTransform: "none",
                "&:hover": { borderColor: "#00DCE5", bgcolor: "#f5f5f5" },
              }}
            >
              Manage Contact
            </MuiButton>
          </Box>

          <Box sx={{ p: 3 }}>
            <Box
              sx={{
                p: 2,
                borderRadius: "12px",
                border: "1px solid #E5E5E5",
                bgcolor: "#FFFFFF",
                display: "flex",
                flexDirection: { xs: "column", sm: "row" },
                alignItems: { sm: "center" },
                justifyContent: "space-between",
                gap: 2,
              }}
            >
              <Stack direction="row" spacing={1.75} sx={{ alignItems: "center" }}>
                <Box
                  sx={{
                    width: 42,
                    height: 42,
                    borderRadius: "11px",
                    bgcolor: "#f5f5f5",
                    border: "1px solid #D4D4D4",
                    color: "#00DCE5",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: 15,
                    fontWeight: 600,
                    flexShrink: 0,
                  }}
                >
                  {getEmergencyContactInitial()}
                </Box>
                <Box>
                  <Typography sx={{ fontSize: 15, fontWeight: 600, color: "#0a0a0a" }}>
                    {getEmergencyContactName()}
                  </Typography>
                  <Typography sx={{ fontSize: 12.5, color: "#6b6b6b", fontVariantNumeric: "tabular-nums" }}>
                    Primary contact{emergencyPhone ? ` · ${emergencyPhone}` : ""}
                  </Typography>
                </Box>
              </Stack>

              <Stack direction="row" spacing={1.25} sx={{ alignItems: "center" }}>
                <MuiButton
                  component={emergencyPhone ? "a" : "button"}
                  href={emergencyPhone ? `tel:${emergencyPhone}` : undefined}
                  disabled={!emergencyPhone}
                  variant="outlined"
                  size="small"
                  startIcon={<Phone size={14} strokeWidth={1.85} />}
                  sx={{
                    height: 36,
                    px: 1.75,
                    borderRadius: "9px",
                    borderColor: "#E5E5E5",
                    bgcolor: "#FFFFFF",
                    color: "#0a0a0a",
                    fontSize: 13,
                    fontWeight: 500,
                    textTransform: "none",
                    "&:hover": { borderColor: "#00DCE5", color: "#00DCE5" },
                  }}
                >
                  Call
                </MuiButton>

                <MuiButton
                  type="button"
                  variant="contained"
                  disableElevation
                  size="small"
                  disabled={isAlerting}
                  onClick={handleEmergencyAlert}
                  startIcon={<AlertCircle size={14} strokeWidth={2} />}
                  sx={{
                    height: 36,
                    px: 1.75,
                    borderRadius: "9px",
                    bgcolor: "#DC2626",
                    color: "#FFFFFF",
                    fontSize: 13,
                    fontWeight: 500,
                    textTransform: "none",
                    "&:hover": { bgcolor: "#B91C1C" },
                  }}
                >
                  Alert
                </MuiButton>
              </Stack>
            </Box>
          </Box>
        </Paper>
      </motion.div>

      {/* Medical ID */}
      <motion.div
        initial={prefersReducedMotion ? false : { opacity: 0, x: 24 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.4, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
      >
        <Paper
          elevation={0}
          sx={{
            p: 3,
            borderRadius: "16px",
            bgcolor: "#0a0a0a",
            color: "#FFFFFF",
            border: "1px solid rgba(255,255,255,0.1)",
          }}
        >
          <Stack
            direction="row"
            spacing={2}
            sx={{ alignItems: "flex-start", justifyContent: "space-between", mb: 3 }}
          >
            <Box>
              <Typography sx={{ fontSize: 17, fontWeight: 600, color: "#FFFFFF" }}>
                Medical ID
              </Typography>
              <Typography sx={{ fontSize: 13, color: "rgba(255,255,255,0.72)", mt: 0.25 }}>
                Vital information for first responders
              </Typography>
            </Box>
            <Box
              sx={{
                px: 1.5,
                py: 0.6,
                borderRadius: "8px",
                bgcolor: "rgba(220, 38, 38, 0.18)",
                border: "1px solid rgba(248, 113, 113, 0.45)",
                color: "#FCA5A5",
                fontSize: 13.5,
                fontWeight: 700,
                fontVariantNumeric: "tabular-nums",
              }}
            >
              {user?.bloodGroup || "Unknown"}
            </Box>
          </Stack>

          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "1fr", sm: "repeat(2, minmax(0, 1fr))" },
              gap: 2,
            }}
          >
            {[
              {
                label: "Severe allergies",
                value: formatClinicalList(user?.allergies, "None reported"),
                highlight: Array.isArray(user?.allergies) ? user.allergies.length > 0 : Boolean(user?.allergies),
              },
              {
                label: "Current medications",
                value: formatClinicalList(user?.currentMedications, "None"),
              },
              {
                label: "Medical conditions",
                value: formatClinicalList(user?.previousDiseaseHistory, "None"),
              },
              {
                label: "Family history",
                value: formatClinicalList(user?.familyDiseaseHistory, "None"),
              },
            ].map((item) => (
              <Box
                key={item.label}
                sx={{
                  p: 2,
                  borderRadius: "12px",
                  bgcolor: "rgba(255,255,255,0.06)",
                  border: "1px solid rgba(255,255,255,0.09)",
                }}
              >
                <Typography sx={{ fontSize: 12, fontWeight: 500, color: "rgba(255,255,255,0.68)", mb: 0.5 }}>
                  {item.label}
                </Typography>
                <Typography
                  sx={{
                    fontSize: 14,
                    fontWeight: 500,
                    color: item.highlight ? "#FCA5A5" : "#FFFFFF",
                  }}
                >
                  {item.value}
                </Typography>
              </Box>
            ))}
          </Box>
        </Paper>
      </motion.div>
      <FlyingPlaneOverlay flights={sosFlights} />
    </Box>
  )
}
