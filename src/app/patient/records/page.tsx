"use client"

import { useState, useEffect, useRef } from "react"
import { motion, useReducedMotion } from "framer-motion"
import { Heart, Activity, Droplet, AlertTriangle, FileText, Download, User, Calendar, Trash2, Upload } from "lucide-react"
import Box from "@mui/material/Box"
import Divider from "@mui/material/Divider"
import IconButton from "@mui/material/IconButton"
import MuiButton from "@mui/material/Button"
import Paper from "@mui/material/Paper"
import Stack from "@mui/material/Stack"
import Tooltip from "@mui/material/Tooltip"
import Typography from "@mui/material/Typography"
import api from "@/lib/apiClient"
import { toast } from "react-hot-toast"
import { jsPDF } from "jspdf"

export default function HealthRecords() {
  const prefersReducedMotion = useReducedMotion()
  const [user, setUser] = useState<any>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isUploading, setIsUploading] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const fetchProfile = async () => {
    try {
      const res = await api.get("/auth/me")
      if (res.data.success) {
        setUser(res.data.data)
        sessionStorage.setItem("user", JSON.stringify(res.data.data))
      }
    } catch (err) {
      console.error(err)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchProfile()
  }, [])

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    try {
      setIsUploading(true)
      const formData = new FormData()
      formData.append("file", file)

      const uploadRes = await api.post("/uploads", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      })

      if (uploadRes.data.success) {
        const fileUrl = uploadRes.data.data.url
        const newDoc = { title: file.name, url: fileUrl }
        const currentDocs = user.documents || []
        const updatedDocs = [...currentDocs, newDoc]

        const updateRes = await api.patch("/auth/profile", { documents: updatedDocs })
        if (updateRes.data.success) {
          toast.success("Document uploaded successfully")
          fetchProfile()
        }
      }
    } catch (err) {
      console.error(err)
      toast.error("Failed to upload document")
    } finally {
      setIsUploading(false)
      if (fileInputRef.current) fileInputRef.current.value = ""
    }
  }

  const handleDeleteDocument = async (docId: string) => {
    if (!window.confirm("Delete this document?")) return
    try {
      const currentDocs = user.documents || []
      const updatedDocs = currentDocs.filter((d: any) => d._id !== docId)

      const updateRes = await api.patch("/auth/profile", { documents: updatedDocs })
      if (updateRes.data.success) {
        toast.success("Document deleted")
        fetchProfile()
      }
    } catch (err) {
      toast.error("Failed to delete document")
    }
  }

  const handleExportAll = () => {
    if (!user) return
    try {
      const doc = new jsPDF()
      doc.setFont("helvetica", "bold")
      doc.setFontSize(20)
      doc.setTextColor(40, 85, 255)
      doc.text("MediAI - Personal Health Records", 14, 22)

      doc.setFont("helvetica", "normal")
      doc.setFontSize(11)
      doc.setTextColor(71, 85, 105)
      doc.text(`Patient: ${user.fullName || "N/A"}`, 14, 34)
      doc.text(`Age / Sex: ${user.age || "N/A"} yrs / ${user.sex || "N/A"}`, 14, 41)
      doc.text(`Height / Weight: ${user.height || "N/A"} / ${user.weight || "N/A"}`, 14, 48)
      doc.text(`Blood Group: ${user.bloodGroup || "N/A"}`, 14, 55)

      let y = 68
      const addListSection = (heading: string, items: string[], emptyText: string) => {
        doc.setFont("helvetica", "bold")
        doc.setFontSize(13)
        doc.setTextColor(11, 29, 58)
        doc.text(heading, 14, y)
        y += 7
        doc.setFont("helvetica", "normal")
        doc.setFontSize(10.5)
        doc.setTextColor(71, 85, 105)
        if (items && items.length > 0) {
          items.forEach((item) => {
            doc.text(`• ${item}`, 16, y)
            y += 6
          })
        } else {
          doc.text(emptyText, 16, y)
          y += 6
        }
        y += 6
      }

      addListSection("Allergies", user.allergies || [], "No allergies reported.")
      addListSection("Previous Conditions", user.previousDiseaseHistory || [], "No medical history on record.")
      addListSection("Family Health History", user.familyDiseaseHistory || [], "No family medical history reported.")

      doc.save("MediAI_Health_Records.pdf")
      toast.success("Health records exported")
    } catch (err) {
      console.error(err)
      toast.error("Failed to export health records")
    }
  }

  if (isLoading) {
    return (
      <Box sx={{ display: "flex", flexDirection: "column", height: "60vh", alignItems: "center", justifyContent: "center", gap: 2 }}>
        <div className="h-10 w-10 animate-spin rounded-full border-3 border-[#111111] border-t-transparent" />
        <Typography sx={{ fontSize: 14, fontWeight: 500, color: "#6b6b6b" }}>
          Loading your health profile...
        </Typography>
      </Box>
    )
  }

  if (!user) {
    return (
      <Paper elevation={0} sx={{ textAlign: "center", py: 10, px: 3, borderRadius: "16px", border: "1px solid #E5E5E5", bgcolor: "#FFFFFF" }}>
        <Typography sx={{ fontSize: 18, fontWeight: 600, color: "#0a0a0a" }}>User Profile Not Found</Typography>
        <Typography sx={{ fontSize: 14, color: "#6b6b6b", mt: 0.75 }}>Please login to view your health records.</Typography>
      </Paper>
    )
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
              color: "#0a0a0a",
              lineHeight: 1.2,
            }}
          >
            Health Records
          </Typography>
          <Typography sx={{ fontSize: 14, color: "#6b6b6b", mt: 0.5 }}>
            Your complete medical history, physical profile, and uploaded documents
          </Typography>
        </Box>

        <MuiButton
          type="button"
          variant="outlined"
          onClick={handleExportAll}
          startIcon={<Download size={15} strokeWidth={1.85} />}
          sx={{
            height: 40,
            px: 2,
            borderRadius: "10px",
            borderColor: "#E5E5E5",
            bgcolor: "#FFFFFF",
            color: "#0a0a0a",
            fontSize: 13.5,
            fontWeight: 500,
            textTransform: "none",
            alignSelf: { xs: "flex-start", sm: "auto" },
            "&:hover": { borderColor: "#111111", color: "#111111", bgcolor: "#FFFFFF" },
          }}
        >
          Export PDF
        </MuiButton>
      </Stack>

      {/* Main 2-Column Workspace */}
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", lg: "4fr 8fr" },
          gap: 3,
          alignItems: "start",
        }}
      >
        {/* Left Column: Physical Details & Allergies */}
        <Stack spacing={3}>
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
              <Box
                sx={{
                  px: 2.75,
                  py: 2,
                  bgcolor: "#FFFFFF",
                  borderBottom: "1px solid #EEF3FA",
                  display: "flex",
                  alignItems: "center",
                  gap: 1.25,
                }}
              >
                <User size={17} strokeWidth={1.85} color="#111111" />
                <Typography sx={{ fontSize: 15.5, fontWeight: 600, color: "#0a0a0a" }}>
                  Physical details
                </Typography>
              </Box>

              <Stack spacing={1.25} sx={{ p: 2.5 }}>
                {[
                  {
                    label: "Age / Sex",
                    icon: <Activity size={16} strokeWidth={1.75} color="#111111" />,
                    value: (
                      <>
                        {user.age || "N/A"} yrs ·{" "}
                        <Box component="span" sx={{ textTransform: "capitalize" }}>
                          {user.sex || "N/A"}
                        </Box>
                      </>
                    ),
                  },
                  {
                    label: "Height / Weight",
                    icon: <Heart size={16} strokeWidth={1.75} color="#111111" />,
                    value: `${user.height || "N/A"} / ${user.weight || "N/A"}`,
                  },
                  {
                    label: "Blood group",
                    icon: <Droplet size={16} strokeWidth={1.75} color="#111111" />,
                    value: user.bloodGroup || "N/A",
                    accent: true,
                  },
                ].map((row) => (
                  <Box
                    key={row.label}
                    sx={{
                      px: 1.75,
                      py: 1.5,
                      borderRadius: "12px",
                      bgcolor: "#FFFFFF",
                      border: "1px solid #EEF3FA",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: 1.5,
                    }}
                  >
                    <Stack direction="row" spacing={1.25} sx={{ alignItems: "center" }}>
                      <Box
                        sx={{
                          width: 32,
                          height: 32,
                          borderRadius: "9px",
                          bgcolor: "#FFFFFF",
                          border: "1px solid #E5E5E5",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          flexShrink: 0,
                        }}
                      >
                        {row.icon}
                      </Box>
                      <Typography sx={{ fontSize: 13.5, fontWeight: 500, color: "#475569" }}>
                        {row.label}
                      </Typography>
                    </Stack>

                    <Typography
                      sx={{
                        fontSize: row.accent ? 15 : 14,
                        fontWeight: 600,
                        color: row.accent ? "#111111" : "#0a0a0a",
                        fontVariantNumeric: "tabular-nums",
                      }}
                    >
                      {row.value}
                    </Typography>
                  </Box>
                ))}
              </Stack>
            </Paper>
          </motion.div>

          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.38, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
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
                  px: 2.75,
                  py: 2,
                  bgcolor: "#FFFFFF",
                  borderBottom: "1px solid #EEF3FA",
                  display: "flex",
                  alignItems: "center",
                  gap: 1.25,
                }}
              >
                <AlertTriangle size={17} strokeWidth={1.85} color="#B45309" />
                <Typography sx={{ fontSize: 15.5, fontWeight: 600, color: "#0a0a0a" }}>
                  Allergies
                </Typography>
              </Box>

              <Box sx={{ p: 2.5 }}>
                {user.allergies && user.allergies.length > 0 ? (
                  <Stack direction="row" spacing={1} sx={{ flexWrap: "wrap", rowGap: 1 }}>
                    {user.allergies.map((allergy: string, i: number) => (
                      <Box
                        key={i}
                        sx={{
                          px: 1.5,
                          py: 0.6,
                          borderRadius: "999px",
                          bgcolor: "#FFFBEB",
                          border: "1px solid #FDE68A",
                          color: "#B45309",
                          fontSize: 12.5,
                          fontWeight: 600,
                        }}
                      >
                        {allergy}
                      </Box>
                    ))}
                  </Stack>
                ) : (
                  <Typography sx={{ fontSize: 13.5, color: "#64748B" }}>
                    No allergies reported
                  </Typography>
                )}
              </Box>
            </Paper>
          </motion.div>
        </Stack>

        {/* Right Column: Medical History & Documents */}
        <Stack spacing={3}>
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.4, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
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
                  gap: 1.25,
                }}
              >
                <Calendar size={17} strokeWidth={1.85} color="#111111" />
                <Typography sx={{ fontSize: 15.5, fontWeight: 600, color: "#0a0a0a" }}>
                  Medical history
                </Typography>
              </Box>

              <Stack spacing={3} sx={{ p: 3 }}>
                <Box>
                  <Typography sx={{ fontSize: 13, fontWeight: 600, color: "#334155", mb: 1.25 }}>
                    Previous conditions
                  </Typography>
                  {user.previousDiseaseHistory && user.previousDiseaseHistory.length > 0 ? (
                    <Stack spacing={1.25}>
                      {user.previousDiseaseHistory.map((disease: string, i: number) => (
                        <Box
                          key={i}
                          sx={{
                            px: 2,
                            py: 1.5,
                            borderRadius: "11px",
                            bgcolor: "#FFFFFF",
                            border: "1px solid #EEF3FA",
                            display: "flex",
                            alignItems: "center",
                            gap: 1.5,
                          }}
                        >
                          <Box sx={{ width: 6, height: 6, borderRadius: "9999px", bgcolor: "#111111", flexShrink: 0 }} />
                          <Typography sx={{ fontSize: 14, fontWeight: 500, color: "#0a0a0a" }}>
                            {disease}
                          </Typography>
                        </Box>
                      ))}
                    </Stack>
                  ) : (
                    <Box
                      sx={{
                        py: 3,
                        px: 2,
                        textAlign: "center",
                        borderRadius: "12px",
                        border: "1px dashed #E5E5E5",
                        bgcolor: "#FAFCFF",
                      }}
                    >
                      <Typography sx={{ fontSize: 13.5, color: "#64748B" }}>
                        No medical history on record
                      </Typography>
                    </Box>
                  )}
                </Box>

                <Divider sx={{ borderColor: "#EEF3FA" }} />

                <Box>
                  <Typography sx={{ fontSize: 13, fontWeight: 600, color: "#334155", mb: 1.25 }}>
                    Family health history
                  </Typography>
                  {user.familyDiseaseHistory && user.familyDiseaseHistory.length > 0 ? (
                    <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "repeat(2, 1fr)" }, gap: 1.25 }}>
                      {user.familyDiseaseHistory.map((history: string, i: number) => (
                        <Box
                          key={i}
                          sx={{
                            px: 2,
                            py: 1.5,
                            borderRadius: "11px",
                            bgcolor: "#FFFFFF",
                            border: "1px solid #EEF3FA",
                            display: "flex",
                            alignItems: "center",
                            gap: 1.25,
                          }}
                        >
                          <Box sx={{ width: 6, height: 6, borderRadius: "9999px", bgcolor: "#111111", flexShrink: 0 }} />
                          <Typography sx={{ fontSize: 13.5, fontWeight: 500, color: "#0a0a0a" }}>
                            {history}
                          </Typography>
                        </Box>
                      ))}
                    </Box>
                  ) : (
                    <Box
                      sx={{
                        py: 3,
                        px: 2,
                        textAlign: "center",
                        borderRadius: "12px",
                        border: "1px dashed #E5E5E5",
                        bgcolor: "#FAFCFF",
                      }}
                    >
                      <Typography sx={{ fontSize: 13.5, color: "#64748B" }}>
                        No family medical history reported
                      </Typography>
                    </Box>
                  )}
                </Box>
              </Stack>
            </Paper>
          </motion.div>

          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.4, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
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
                  py: 1.75,
                  bgcolor: "#FFFFFF",
                  borderBottom: "1px solid #EEF3FA",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 1.5,
                }}
              >
                <Stack direction="row" spacing={1.25} sx={{ alignItems: "center" }}>
                  <FileText size={17} strokeWidth={1.85} color="#111111" />
                  <Typography sx={{ fontSize: 15.5, fontWeight: 600, color: "#0a0a0a" }}>
                    Medical documents
                  </Typography>
                </Stack>

                <input
                  type="file"
                  className="hidden"
                  ref={fileInputRef}
                  onChange={handleFileUpload}
                  accept="image/*,.pdf,.doc,.docx"
                />
                <MuiButton
                  type="button"
                  size="small"
                  variant="outlined"
                  disabled={isUploading}
                  onClick={() => fileInputRef.current?.click()}
                  startIcon={<Upload size={14} strokeWidth={1.85} />}
                  sx={{
                    height: 34,
                    px: 1.75,
                    borderRadius: "9px",
                    borderColor: "#E5E5E5",
                    bgcolor: "#FFFFFF",
                    color: "#111111",
                    fontSize: 12.5,
                    fontWeight: 500,
                    textTransform: "none",
                    "&:hover": { borderColor: "#111111", bgcolor: "#f5f5f5" },
                  }}
                >
                  {isUploading ? "Uploading..." : "Upload new"}
                </MuiButton>
              </Box>

              <Box sx={{ p: 3 }}>
                {user.documents && user.documents.length > 0 ? (
                  <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "repeat(2, 1fr)" }, gap: 1.5 }}>
                    {user.documents.map((doc: any, i: number) => (
                      <Box
                        key={doc._id || i}
                        sx={{
                          p: 1.75,
                          borderRadius: "12px",
                          bgcolor: "#FFFFFF",
                          border: "1px solid #E5E5E5",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          gap: 1.25,
                          transition: "border-color 160ms ease",
                          "&:hover": { borderColor: "#B6CCF8" },
                        }}
                      >
                        <Stack direction="row" spacing={1.5} sx={{ alignItems: "center", minWidth: 0 }}>
                          <Box
                            sx={{
                              width: 36,
                              height: 36,
                              borderRadius: "9px",
                              bgcolor: "#FFFFFF",
                              border: "1px solid #E5E5E5",
                              color: "#111111",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              flexShrink: 0,
                            }}
                          >
                            <FileText size={17} strokeWidth={1.75} />
                          </Box>
                          <Box sx={{ minWidth: 0 }}>
                            <a
                              href={doc.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="block text-[13.5px] font-medium text-[#0a0a0a] hover:text-[#111111] truncate"
                            >
                              {doc.title}
                            </a>
                            <Typography sx={{ fontSize: 11.5, color: "#898D94", fontVariantNumeric: "tabular-nums" }}>
                              {doc.uploadedAt ? new Date(doc.uploadedAt).toLocaleDateString() : "Uploaded"}
                            </Typography>
                          </Box>
                        </Stack>

                        <Tooltip title="Delete document">
                          <IconButton
                            size="small"
                            aria-label="Delete document"
                            onClick={() => handleDeleteDocument(doc._id)}
                            sx={{
                              width: 30,
                              height: 30,
                              borderRadius: "8px",
                              color: "#898D94",
                              flexShrink: 0,
                              "&:hover": { bgcolor: "#FEF2F2", color: "#B91C1C" },
                            }}
                          >
                            <Trash2 size={14.5} strokeWidth={1.85} />
                          </IconButton>
                        </Tooltip>
                      </Box>
                    ))}
                  </Box>
                ) : (
                  <Box
                    sx={{
                      py: 5,
                      px: 3,
                      textAlign: "center",
                      borderRadius: "14px",
                      border: "1px dashed #E5E5E5",
                      bgcolor: "#FAFCFF",
                    }}
                  >
                    <Box
                      sx={{
                        display: "inline-flex",
                        width: 44,
                        height: 44,
                        alignItems: "center",
                        justifyContent: "center",
                        borderRadius: "11px",
                        bgcolor: "#FFFFFF",
                        border: "1px solid #EEF3FA",
                        mb: 1.5,
                      }}
                    >
                      <FileText size={20} strokeWidth={1.75} color="#898D94" />
                    </Box>
                    <Typography sx={{ fontSize: 14.5, fontWeight: 600, color: "#0a0a0a" }}>
                      No documents uploaded
                    </Typography>
                    <Typography sx={{ fontSize: 12.5, color: "#64748B", mt: 0.5, maxWidth: 260, mx: "auto" }}>
                      Keep your prescriptions and test results organized in one place
                    </Typography>
                  </Box>
                )}
              </Box>
            </Paper>
          </motion.div>
        </Stack>
      </Box>
    </Box>
  )
}
