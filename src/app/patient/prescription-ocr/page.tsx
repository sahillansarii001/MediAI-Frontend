"use client"

import { useState, useRef } from "react"
import { motion, AnimatePresence, useReducedMotion } from "framer-motion"
import { Upload, ScanLine, FileText, CheckCircle2, Clock, AlertCircle, AlertTriangle, Edit2, RotateCcw, Check } from "lucide-react"
import Box from "@mui/material/Box"
import Divider from "@mui/material/Divider"
import MuiButton from "@mui/material/Button"
import Paper from "@mui/material/Paper"
import Stack from "@mui/material/Stack"
import TextField from "@mui/material/TextField"
import Typography from "@mui/material/Typography"
import api from "@/lib/apiClient"
import { toast } from "react-hot-toast"

export default function PrescriptionOCR() {
  const prefersReducedMotion = useReducedMotion()
  const [uploadState, setUploadState] = useState("idle") // idle, scanning, complete
  const [isDragging, setIsDragging] = useState(false)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [extractedData, setExtractedData] = useState<any>(null)
  const [isEditing, setIsEditing] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleUploadClick = () => {
    fileInputRef.current?.click()
  }

  const processFile = async (file: File) => {
    if (!file.type.startsWith("image/") && file.type !== "application/pdf") {
      toast.error("Please upload an image or PDF")
      return
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error("File size must be less than 5MB")
      return
    }

    const reader = new FileReader()
    reader.onload = (ev) => setPreviewUrl((ev.target?.result as string) || null)
    reader.readAsDataURL(file)

    setUploadState("scanning")

    try {
      const formData = new FormData()
      formData.append("prescription", file)

      const res = await api.post("/ai/prescription-ocr", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      })

      if (res.data.success) {
        setExtractedData(res.data.data)
        setUploadState("complete")

        const hasUncertainMeds = res.data.data.medicines?.some((m: any) => m.uncertain)
        if (res.data.data.confidence < 85 || hasUncertainMeds) {
          setIsEditing(true)
          toast.error("Low confidence on handwriting. Please verify the highlighted fields manually.", { duration: 6000 })
        } else {
          setIsEditing(false)
          toast.success("Prescription analyzed successfully")
        }
      } else {
        throw new Error("Failed to extract data")
      }
    } catch (err: any) {
      console.error(err)
      toast.error(err.response?.data?.message || "Failed to analyze prescription")
      setUploadState("idle")
      setPreviewUrl(null)
    } finally {
      if (fileInputRef.current) {
        fileInputRef.current.value = ""
      }
    }
  }

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    await processFile(file)
  }

  const handleDrop = async (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    setIsDragging(false)
    const file = e.dataTransfer.files?.[0]
    if (!file) return
    await processFile(file)
  }

  const handleScanAnother = () => {
    setUploadState("idle")
    setPreviewUrl(null)
    setExtractedData(null)
    setIsEditing(false)
  }

  const handleMedicineChange = (index: number, field: string, value: string) => {
    const newMeds = [...extractedData.medicines]
    newMeds[index][field] = value
    setExtractedData({ ...extractedData, medicines: newMeds })
  }

  const medicines = extractedData?.medicines || []
  const confidence = extractedData?.confidence || 0

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 3, pb: 5 }}>
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        className="hidden"
        accept="image/*,application/pdf"
      />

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
              color: "#0a0a0a",
              lineHeight: 1.2,
            }}
          >
            Prescription Scanner
          </Typography>
          <Typography sx={{ fontSize: 14, color: "#6b6b6b", mt: 0.5 }}>
            Extract structured medication names, dosages, and schedules from handwritten or printed prescriptions
          </Typography>
        </Box>
        <Typography
          sx={{
            fontSize: 12.5,
            fontWeight: 500,
            color: "#898D94",
            fontVariantNumeric: "tabular-nums",
            flexShrink: 0,
          }}
        >
          JPG, PNG, PDF · Max 5 MB
        </Typography>
      </Stack>

      {/* Main 2-Column Workspace */}
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", lg: "5fr 7fr" },
          gap: 3,
          alignItems: "stretch",
        }}
      >
        {/* Left: Upload & Preview */}
        <Paper
          elevation={0}
          sx={{
            p: 3,
            borderRadius: "16px",
            border: "1px solid #E5E5E5",
            bgcolor: "#FFFFFF",
            display: "flex",
            flexDirection: "column",
            gap: 2.25,
          }}
        >
          <Stack direction="row" spacing={1.5} sx={{ alignItems: "center", justifyContent: "space-between" }}>
            <Box>
              <Typography sx={{ fontSize: 16, fontWeight: 600, color: "#0a0a0a" }}>
                Upload prescription
              </Typography>
              <Typography sx={{ fontSize: 13, color: "#6b6b6b", mt: 0.25 }}>
                Drop an image or PDF file to begin scanning
              </Typography>
            </Box>
            {uploadState === "complete" && (
              <MuiButton
                type="button"
                size="small"
                variant="outlined"
                onClick={handleScanAnother}
                startIcon={<RotateCcw size={14} strokeWidth={1.85} />}
                sx={{
                  height: 32,
                  px: 1.5,
                  borderRadius: "8px",
                  borderColor: "#E5E5E5",
                  color: "#0a0a0a",
                  fontSize: 12.5,
                  fontWeight: 500,
                  textTransform: "none",
                  "&:hover": { borderColor: "#00DCE5", color: "#00DCE5", bgcolor: "#FFFFFF" },
                }}
              >
                Scan another
              </MuiButton>
            )}
          </Stack>

          <Paper
            elevation={0}
            sx={{
              px: 1.75,
              py: 1.25,
              borderRadius: "10px",
              bgcolor: "#f5f5f5",
              border: "1px solid #D4D4D4",
              borderLeft: "3px solid #111111",
              display: "flex",
              alignItems: "flex-start",
              gap: 1.25,
            }}
          >
            <AlertCircle size={16} strokeWidth={2} color="#00DCE5" style={{ marginTop: 2, flexShrink: 0 }} />
            <Typography sx={{ fontSize: 12.5, lineHeight: 1.45, color: "#0a0a0a" }}>
              Blurry or heavily handwritten prescriptions may be difficult to read. Upload a clear image for better accuracy.
            </Typography>
          </Paper>

          {uploadState === "idle" && (
            <Box
              role="button"
              tabIndex={0}
              onClick={handleUploadClick}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault()
                  handleUploadClick()
                }
              }}
              onDragOver={(e) => {
                e.preventDefault()
                setIsDragging(true)
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
              sx={{
                flex: 1,
                minHeight: 320,
                borderRadius: "14px",
                border: "1.5px dashed",
                borderColor: isDragging ? "#00DCE5" : "#CBD5E1",
                bgcolor: isDragging ? "#f5f5f5" : "#FFFFFF",
                p: 4,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                textAlign: "center",
                cursor: "pointer",
                transition: "border-color 220ms ease, background-color 220ms ease, transform 280ms cubic-bezier(0.34, 1.56, 0.64, 1), box-shadow 240ms ease",
                "&:hover": {
                  borderColor: "#00DCE5",
                  bgcolor: "#f5f5f5",
                  transform: "translateY(-2px)",
                  boxShadow: "0 16px 34px -18px rgba(40, 85, 255, 0.32)",
                  "& .ocr-upload-badge": {
                    bgcolor: "#00DCE5",
                    color: "#FFFFFF",
                    borderColor: "#00DCE5",
                    transform: "translateY(-4px) scale(1.08)",
                    boxShadow: "0 12px 24px -8px rgba(40, 85, 255, 0.5)",
                  },
                  "& .ocr-upload-icon": {
                    transform: "translateY(-2px)",
                  },
                },
                "&:active": {
                  transform: "scale(0.985)",
                },
                "&:focus-visible": {
                  outline: "2px solid #111111",
                  outlineOffset: "2px",
                },
              }}
            >
              <Box
                className="ocr-upload-badge"
                sx={{
                  width: 54,
                  height: 54,
                  borderRadius: "14px",
                  bgcolor: isDragging ? "#00DCE5" : "#FFFFFF",
                  border: "1px solid",
                  borderColor: isDragging ? "#00DCE5" : "#E5E5E5",
                  boxShadow: "0 6px 16px -8px rgba(40, 85, 255, 0.25)",
                  color: isDragging ? "#FFFFFF" : "#00DCE5",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  mb: 2,
                  transition: "background-color 220ms ease, color 220ms ease, border-color 220ms ease, transform 300ms cubic-bezier(0.34, 1.56, 0.64, 1), box-shadow 240ms ease",
                }}
              >
                <Upload
                  className="ocr-upload-icon"
                  size={22}
                  strokeWidth={1.85}
                  style={{ transition: "transform 240ms cubic-bezier(0.34, 1.56, 0.64, 1)" }}
                />
              </Box>
              <Typography sx={{ fontSize: 15.5, fontWeight: 600, color: "#0a0a0a" }}>
                Click to upload or drag &amp; drop
              </Typography>
              <Typography sx={{ fontSize: 13, color: "#6b6b6b", mt: 0.5 }}>
                Clear lighting helps improve handwriting accuracy
              </Typography>
            </Box>
          )}

          {uploadState === "scanning" && (
            <Stack spacing={1.5} sx={{ flex: 1 }}>
              <Box
                sx={{
                  position: "relative",
                  flex: 1,
                  minHeight: 320,
                  borderRadius: "14px",
                  border: "1px solid #D4D4D4",
                  bgcolor: "#FFFFFF",
                  overflow: "hidden",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                {previewUrl ? (
                  <img
                    src={previewUrl}
                    alt="Scanning prescription"
                    className="w-full h-auto max-h-[360px] object-contain"
                  />
                ) : (
                  <ScanLine className="h-11 w-11 text-[#00B8C4]" />
                )}
                <div className="scan-beam z-10" />
              </Box>
              <Typography sx={{ fontSize: 13, fontWeight: 500, color: "#00DCE5", textAlign: "center" }}>
                Analyzing prescription and extracting medications...
              </Typography>
            </Stack>
          )}

          {uploadState === "complete" && previewUrl && (
            <Box
              sx={{
                flex: 1,
                minHeight: 320,
                borderRadius: "14px",
                border: "1px solid #E2E8F0",
                bgcolor: "#FFFFFF",
                p: 1.5,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                overflow: "hidden",
              }}
            >
              <img
                src={previewUrl}
                alt="Uploaded prescription"
                className="w-full h-auto max-h-[360px] object-contain rounded-lg"
              />
            </Box>
          )}
        </Paper>

        {/* Right: Extracted Medications */}
        <Paper
          elevation={0}
          sx={{
            borderRadius: "16px",
            border: "1px solid #E5E5E5",
            bgcolor: "#FFFFFF",
            display: "flex",
            flexDirection: "column",
            overflow: "hidden",
          }}
        >
          {/* Card Header */}
          <Box sx={{ px: 3, py: 2.25, borderBottom: "1px solid #EEF3FA" }}>
            <Stack direction="row" spacing={1.5} sx={{ alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", rowGap: 1 }}>
              <Box>
                <Typography sx={{ fontSize: 16, fontWeight: 600, color: "#0a0a0a" }}>
                  Extracted medications
                </Typography>
                {uploadState === "complete" && extractedData?.doctor ? (
                  <Typography sx={{ fontSize: 13, color: "#6b6b6b", mt: 0.25 }}>
                    Prescribed by <Box component="span" sx={{ fontWeight: 500, color: "#0a0a0a" }}>{extractedData.doctor}</Box>
                  </Typography>
                ) : (
                  <Typography sx={{ fontSize: 13, color: "#6b6b6b", mt: 0.25 }}>
                    Verified schedule and dosage breakdown
                  </Typography>
                )}
              </Box>

              <AnimatePresence>
                {uploadState === "complete" && (
                  <motion.div
                    initial={prefersReducedMotion ? false : { opacity: 0, x: 14 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
                      <Box
                        sx={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: 0.65,
                          px: 1.15,
                          py: 0.4,
                          borderRadius: "999px",
                          bgcolor: confidence >= 70 ? "#ECFDF5" : "#FEF2F2",
                          border: "1px solid",
                          borderColor: confidence >= 70 ? "#A7F3D0" : "#FECACA",
                          color: confidence >= 70 ? "#047857" : "#B91C1C",
                        }}
                      >
                        {confidence >= 70 ? <CheckCircle2 size={12.5} strokeWidth={2.1} /> : <AlertTriangle size={12.5} strokeWidth={2.1} />}
                        <Typography sx={{ fontSize: 11.5, fontWeight: 600, fontVariantNumeric: "tabular-nums", lineHeight: 1 }}>
                          {confidence}% confidence
                        </Typography>
                      </Box>

                      <Box
                        sx={{
                          px: 1.15,
                          py: 0.4,
                          borderRadius: "999px",
                          bgcolor: "#f5f5f5",
                          border: "1px solid #D4D4D4",
                          color: "#00C4CC",
                        }}
                      >
                        <Typography sx={{ fontSize: 11.5, fontWeight: 600, fontVariantNumeric: "tabular-nums", lineHeight: 1 }}>
                          {medicines.length} found
                        </Typography>
                      </Box>

                      {medicines.length > 0 && (
                        <MuiButton
                          type="button"
                          size="small"
                          variant="outlined"
                          onClick={() => setIsEditing((prev) => !prev)}
                          startIcon={isEditing ? <Check size={13.5} strokeWidth={2} /> : <Edit2 size={13.5} strokeWidth={1.85} />}
                          sx={{
                            height: 28,
                            px: 1.25,
                            borderRadius: "8px",
                            borderColor: isEditing ? "#00DCE5" : "#E5E5E5",
                            bgcolor: isEditing ? "#f5f5f5" : "#FFFFFF",
                            color: isEditing ? "#00DCE5" : "#475569",
                            fontSize: 12,
                            fontWeight: 500,
                            textTransform: "none",
                            "&:hover": { borderColor: "#00DCE5", color: "#00DCE5" },
                          }}
                        >
                          {isEditing ? "Done" : "Edit"}
                        </MuiButton>
                      )}
                    </Stack>
                  </motion.div>
                )}
              </AnimatePresence>
            </Stack>
          </Box>

          {/* Card Body */}
          <Box sx={{ flex: 1, maxHeight: 420, overflowY: "auto" }}>
            {uploadState !== "complete" ? (
              <Box
                sx={{
                  p: 5,
                  minHeight: 320,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  textAlign: "center",
                }}
              >
                <Box
                  sx={{
                    width: 48,
                    height: 48,
                    borderRadius: "12px",
                    bgcolor: "#FFFFFF",
                    border: "1px solid #EEF3FA",
                    color: "#898D94",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    mb: 2,
                  }}
                >
                  <FileText size={22} strokeWidth={1.75} />
                </Box>
                <Typography sx={{ fontSize: 15.5, fontWeight: 600, color: "#0a0a0a" }}>
                  No prescription scanned yet
                </Typography>
                <Typography sx={{ fontSize: 13.5, color: "#6b6b6b", mt: 0.5, maxWidth: 320 }}>
                  Upload a prescription on the left to view extracted medication names, dosages, and schedules
                </Typography>
              </Box>
            ) : medicines.length > 0 ? (
              <Box>
                {medicines.map((med: any, i: number) => (
                  <Box key={i}>
                    {i > 0 && <Divider sx={{ borderColor: "#EEF3FA" }} />}
                    <motion.div
                      initial={prefersReducedMotion ? false : { opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.38, delay: i * 0.06, ease: [0.22, 1, 0.36, 1] }}
                    >
                      <Box
                        sx={{
                          p: 2.5,
                          bgcolor: med.uncertain ? "#FFFBEB" : isEditing ? "#FFFFFF" : "#FFFFFF",
                          borderLeft: med.uncertain ? "3px solid #F59E0B" : "3px solid transparent",
                          transition: "background-color 160ms ease",
                          "&:hover": { bgcolor: med.uncertain ? "#FEF3C7" : "#FAFCFF" },
                        }}
                      >
                        {isEditing ? (
                          <Stack spacing={1.75}>
                            <Stack direction="row" spacing={1} sx={{ alignItems: "center", justifyContent: "space-between" }}>
                              <Typography sx={{ fontSize: 12, fontWeight: 600, color: "#6b6b6b" }}>
                                Medication {i + 1}
                              </Typography>
                              {med.uncertain && (
                                <Box
                                  sx={{
                                    display: "inline-flex",
                                    alignItems: "center",
                                    gap: 0.5,
                                    px: 1,
                                    py: 0.25,
                                    borderRadius: "999px",
                                    bgcolor: "#FEF3C7",
                                    border: "1px solid #FDE68A",
                                    color: "#B45309",
                                  }}
                                >
                                  <AlertTriangle size={11.5} />
                                  <Typography sx={{ fontSize: 11, fontWeight: 600 }}>Review needed</Typography>
                                </Box>
                              )}
                            </Stack>
                            <TextField
                              size="small"
                              label="Medicine name"
                              value={med.name || ""}
                              onChange={(e) => handleMedicineChange(i, "name", e.target.value)}
                              fullWidth
                              sx={{ "& .MuiOutlinedInput-root": { borderRadius: "9px", bgcolor: "#FFFFFF", fontSize: 13.5 } }}
                            />
                            <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "repeat(3, 1fr)" }, gap: 1.25 }}>
                              <TextField
                                size="small"
                                label="Dosage"
                                value={med.dosage || ""}
                                onChange={(e) => handleMedicineChange(i, "dosage", e.target.value)}
                                sx={{ "& .MuiOutlinedInput-root": { borderRadius: "9px", bgcolor: "#FFFFFF", fontSize: 13.5 } }}
                              />
                              <TextField
                                size="small"
                                label="Frequency"
                                value={med.frequency || ""}
                                onChange={(e) => handleMedicineChange(i, "frequency", e.target.value)}
                                sx={{ "& .MuiOutlinedInput-root": { borderRadius: "9px", bgcolor: "#FFFFFF", fontSize: 13.5 } }}
                              />
                              <TextField
                                size="small"
                                label="Duration"
                                value={med.duration || ""}
                                onChange={(e) => handleMedicineChange(i, "duration", e.target.value)}
                                sx={{ "& .MuiOutlinedInput-root": { borderRadius: "9px", bgcolor: "#FFFFFF", fontSize: 13.5 } }}
                              />
                            </Box>
                          </Stack>
                        ) : (
                          <Box>
                            <Stack direction="row" spacing={1.5} sx={{ alignItems: "center", justifyContent: "space-between", mb: 1.25 }}>
                              <Typography sx={{ fontSize: 15.5, fontWeight: 600, color: "#0a0a0a" }}>
                                {med.name || "Unknown Medicine"}
                              </Typography>
                              <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
                                {med.uncertain && (
                                  <Box
                                    sx={{
                                      display: "inline-flex",
                                      alignItems: "center",
                                      gap: 0.5,
                                      px: 1,
                                      py: 0.25,
                                      borderRadius: "999px",
                                      bgcolor: "#FEF3C7",
                                      border: "1px solid #FDE68A",
                                      color: "#B45309",
                                    }}
                                  >
                                    <AlertTriangle size={11.5} />
                                    <Typography sx={{ fontSize: 11, fontWeight: 600 }}>Review needed</Typography>
                                  </Box>
                                )}
                                {med.duration && (
                                  <Box
                                    sx={{
                                      px: 1.1,
                                      py: 0.3,
                                      borderRadius: "6px",
                                      bgcolor: "#F1F5F9",
                                      color: "#475569",
                                    }}
                                  >
                                    <Typography sx={{ fontSize: 12, fontWeight: 500, fontVariantNumeric: "tabular-nums" }}>
                                      {med.duration}
                                    </Typography>
                                  </Box>
                                )}
                              </Stack>
                            </Stack>

                            <Box sx={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 2 }}>
                              <Stack direction="row" spacing={1} sx={{ alignItems: "flex-start" }}>
                                <AlertCircle size={15} strokeWidth={1.75} color="#00DCE5" style={{ marginTop: 2, flexShrink: 0 }} />
                                <Box>
                                  <Typography sx={{ fontSize: 11.5, color: "#898D94" }}>Dosage</Typography>
                                  <Typography sx={{ fontSize: 13.5, fontWeight: 500, color: "#1E293B" }}>
                                    {med.dosage || "N/A"}
                                  </Typography>
                                </Box>
                              </Stack>

                              <Stack direction="row" spacing={1} sx={{ alignItems: "flex-start" }}>
                                <Clock size={15} strokeWidth={1.75} color="#00DCE5" style={{ marginTop: 2, flexShrink: 0 }} />
                                <Box>
                                  <Typography sx={{ fontSize: 11.5, color: "#898D94" }}>Frequency</Typography>
                                  <Typography sx={{ fontSize: 13.5, fontWeight: 500, color: "#1E293B" }}>
                                    {med.frequency || "N/A"}
                                  </Typography>
                                </Box>
                              </Stack>
                            </Box>
                          </Box>
                        )}
                      </Box>
                    </motion.div>
                  </Box>
                ))}
              </Box>
            ) : (
              <Box
                sx={{
                  p: 5,
                  minHeight: 320,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  textAlign: "center",
                }}
              >
                <Box
                  sx={{
                    width: 48,
                    height: 48,
                    borderRadius: "12px",
                    bgcolor: "#FFFBEB",
                    border: "1px solid #FDE68A",
                    color: "#B45309",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    mb: 2,
                  }}
                >
                  <AlertTriangle size={22} strokeWidth={1.75} />
                </Box>
                <Typography sx={{ fontSize: 15.5, fontWeight: 600, color: "#0a0a0a" }}>
                  Low confidence extraction
                </Typography>
                <Typography sx={{ fontSize: 13.5, color: "#6b6b6b", mt: 0.5, maxWidth: 340 }}>
                  No valid medications could be parsed. Try uploading a clearer, upright photo of the prescription
                </Typography>
              </Box>
            )}
          </Box>

          {/* Footer CTA */}
          {uploadState === "complete" && medicines.length > 0 && (
            <Box sx={{ p: 2, borderTop: "1px solid #EEF3FA", bgcolor: "#FFFFFF" }}>
              <MuiButton
                type="button"
                fullWidth
                variant="contained"
                disableElevation
                onClick={() => toast.success("Saved to Reminders!")}
                startIcon={<CheckCircle2 size={16} strokeWidth={1.9} />}
                sx={{
                  height: 42,
                  borderRadius: "10px",
                  bgcolor: "#00DCE5",
                  color: "#FFFFFF",
                  fontSize: 13.5,
                  fontWeight: 500,
                  textTransform: "none",
                  "&:hover": { bgcolor: "#00C4CC" },
                }}
              >
                Save Verified Prescription
              </MuiButton>
            </Box>
          )}
        </Paper>
      </Box>
    </Box>
  )
}
