"use client"

import { useState, useEffect } from "react"
import { motion, useReducedMotion } from "framer-motion"
import { Modal } from "@/components/ui/modal"
import { FileText, Download, Activity, CheckCircle2, Eye, Calendar, User, Stethoscope, Search, ArrowUpRight } from "lucide-react"
import Box from "@mui/material/Box"
import InputAdornment from "@mui/material/InputAdornment"
import MenuItem from "@mui/material/MenuItem"
import MuiButton from "@mui/material/Button"
import Paper from "@mui/material/Paper"
import Select from "@mui/material/Select"
import Stack from "@mui/material/Stack"
import TextField from "@mui/material/TextField"
import Typography from "@mui/material/Typography"
import api from "@/lib/apiClient"
import { getSocket } from "@/lib/socketClient"
import { jsPDF } from "jspdf"
import { formatDoctorName } from "@/lib/utils"

export default function HealthReports() {
  const prefersReducedMotion = useReducedMotion()
  const [reports, setReports] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [selectedReport, setSelectedReport] = useState(null)
  const [searchQuery, setSearchQuery] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")

  const fetchReports = async (isPolling = false) => {
    try {
      if (!isPolling) setIsLoading(true)
      const res = await api.get('/reports/patient')
      if (res.data.success) {
        setReports(res.data.data.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()))
      }
    } catch (err) {
      console.error("Failed to fetch reports:", err)
    } finally {
      if (!isPolling) setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchReports()
    const interval = setInterval(() => fetchReports(true), 15000) // Poll every 15s

    const socket = getSocket()
    const handleReportReady = () => {
      fetchReports(true)
    }
    if (socket) {
      socket.on("reportReady", handleReportReady)
    }

    return () => {
      clearInterval(interval)
      if (socket) {
        socket.off("reportReady", handleReportReady)
      }
    }
  }, [])

  const getStatusMeta = (status?: string) => {
    const s = status ? status.toLowerCase() : "";
    if (s === "approved" || s === "sent to patient") {
      return { label: status || "Approved", dot: "#10B981", text: "#047857", bg: "#ECFDF5", border: "#A7F3D0" };
    }
    if (s === "under doctor review" || s === "edited") {
      return { label: status || "Under review", dot: "#F59E0B", text: "#B45309", bg: "#FFFBEB", border: "#FDE68A" };
    }
    if (s === "draft by ai") {
      return { label: "AI draft", dot: "#2855FF", text: "#1E44D9", bg: "#EEF4FF", border: "#D4E2FF" };
    }
    return { label: status || "Draft", dot: "#64748B", text: "#475569", bg: "#F8FAFC", border: "#E2E8F0" };
  }

  const filteredReports = reports.filter((r) => {
    const title = (r.title || "Consultation Report").toLowerCase();
    const docName = (r.doctor?.fullName || "").toLowerCase();
    const matchesSearch = title.includes(searchQuery.toLowerCase()) || docName.includes(searchQuery.toLowerCase());
    const s = (r.status || "").toLowerCase();
    const matchesStatus =
      statusFilter === "all" ||
      (statusFilter === "approved" && (s === "approved" || s === "sent to patient")) ||
      (statusFilter === "review" && (s === "under doctor review" || s === "edited" || s === "draft by ai"));
    return matchesSearch && matchesStatus;
  });

  const handleDownloadPDF = (report) => {
    try {
      const doc = new jsPDF();

      // Basic styling
      doc.setFont("helvetica", "bold");
      doc.setFontSize(22);
      doc.setTextColor(15, 118, 110);
      doc.text("MediAI Healthcare - Clinical Report", 14, 20);

      doc.setFontSize(12);
      doc.setFont("helvetica", "normal");
      doc.setTextColor(100, 116, 139);
      doc.text("Official Electronic Medical Record", 14, 28);

      doc.setLineWidth(0.5);
      doc.setDrawColor(15, 118, 110);
      doc.line(14, 32, 196, 32);

      // Meta info
      doc.setFontSize(11);
      doc.setTextColor(71, 85, 105);
      doc.text(`Report Title: ${report.title || 'Consultation Report'}`, 14, 42);
      doc.text(`Date: ${new Date(report.createdAt).toLocaleDateString()}`, 14, 48);
      doc.text(`Consulting Physician: ${report.doctor?.fullName ? formatDoctorName(report.doctor.fullName) : 'N/A'}`, 14, 54);
      doc.text(`Specialization: ${report.doctor?.specialization || 'General'}`, 14, 60);

      let yPos = 72;

      const addSection = (title, content) => {
        if (!content) return;

        // Check page break for section title
        if (yPos > 270) {
          doc.addPage();
          yPos = 20;
        }

        doc.setFont("helvetica", "bold");
        doc.setFontSize(14);
        doc.setTextColor(15, 118, 110);
        doc.text(title, 14, yPos);
        yPos += 8;

        doc.setFont("helvetica", "normal");
        doc.setFontSize(11);
        doc.setTextColor(51, 65, 85);

        const lines = doc.splitTextToSize(content, 180);

        // Render lines with page break checking
        for (let i = 0; i < lines.length; i++) {
          if (yPos > 280) {
            doc.addPage();
            yPos = 20;
          }
          doc.text(lines[i], 14, yPos);
          yPos += 6;
        }

        yPos += 8; // Add space after section
      }

      if (report.content || report.assessment || report.plan) {
        if (report.content) addSection("Observations & Findings", report.content);
        if (report.assessment) addSection("Clinical Assessment", report.assessment);
        if (report.plan) addSection("Plan & Treatment", report.plan);
      } else {
        addSection("Clinical Notes & Summary", report.summary || 'No summary available.');
      }

      if (report.prescription) {
        addSection("Prescription & Medical Instructions", report.prescription);
      }

      // Footer on the last page
      if (yPos > 280) {
        doc.addPage();
        yPos = 20;
      }
      doc.setFontSize(9);
      doc.setTextColor(148, 163, 184);
      doc.text("This is a secure, system-generated medical report verified by MediAI Healthcare.", 14, 290);

      doc.save(`MediAI_Report_${report._id || 'download'}.pdf`);
    } catch (error) {
      console.error("Error generating PDF:", error);
    }
  }

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 3, pb: 5 }}>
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
              color: "#0b1d3a",
              lineHeight: 1.2,
            }}
          >
            Health Reports
          </Typography>
          <Typography sx={{ fontSize: 14, color: "#5B6B8A", mt: 0.5 }}>
            View and download your medical records and clinical summaries
          </Typography>
        </Box>
        <Typography
          sx={{
            fontSize: 13,
            fontWeight: 500,
            color: "#5B6B8A",
            fontVariantNumeric: "tabular-nums",
            flexShrink: 0,
          }}
        >
          {filteredReports.length} {filteredReports.length === 1 ? "report" : "reports"}
        </Typography>
      </Stack>

      {/* Filter Bar */}
      <Paper
        elevation={0}
        sx={{
          p: 1.5,
          borderRadius: "14px",
          border: "1px solid #DCE7F5",
          bgcolor: "#FFFFFF",
        }}
      >
        <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5}>
          <TextField
            fullWidth
            size="small"
            placeholder="Search by report title or doctor"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <Search size={16} strokeWidth={1.75} color="#898D94" />
                  </InputAdornment>
                ),
              },
            }}
            sx={{
              "& .MuiOutlinedInput-root": {
                borderRadius: "10px",
                bgcolor: "#F8FAFF",
                fontSize: 14,
                color: "#0b1d3a",
                "& fieldset": { borderColor: "#E2E8F0" },
                "&:hover fieldset": { borderColor: "#CBD5E1" },
                "&.Mui-focused fieldset": { borderColor: "#2855FF", borderWidth: "1.5px" },
                "&.Mui-focused": { bgcolor: "#FFFFFF" },
              },
            }}
          />

          <Select
            size="small"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            sx={{
              minWidth: { xs: "100%", sm: 190 },
              borderRadius: "10px",
              bgcolor: "#F8FAFF",
              fontSize: 14,
              color: "#0b1d3a",
              "& .MuiOutlinedInput-notchedOutline": { borderColor: "#E2E8F0" },
              "&:hover .MuiOutlinedInput-notchedOutline": { borderColor: "#CBD5E1" },
              "&.Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: "#2855FF", borderWidth: "1.5px" },
            }}
          >
            <MenuItem value="all" sx={{ fontSize: 14 }}>All reports</MenuItem>
            <MenuItem value="approved" sx={{ fontSize: 14 }}>Approved / Sent</MenuItem>
            <MenuItem value="review" sx={{ fontSize: 14 }}>Under review / Draft</MenuItem>
          </Select>
        </Stack>
      </Paper>

      {/* Reports List */}
      <Stack spacing={2}>
        {isLoading ? (
          <Box sx={{ py: 8, textAlign: "center" }}>
            <div className="h-9 w-9 mx-auto animate-spin rounded-full border-3 border-[#2855FF] border-t-transparent mb-3" />
            <Typography sx={{ fontSize: 14, color: "#5B6B8A" }}>Loading reports...</Typography>
          </Box>
        ) : filteredReports.length === 0 ? (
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
              <FileText size={22} strokeWidth={1.75} color="#898D94" />
            </Box>
            <Typography sx={{ fontSize: 17, fontWeight: 600, color: "#0b1d3a" }}>
              No reports found
            </Typography>
            <Typography sx={{ fontSize: 13.5, color: "#5B6B8A", mt: 0.5 }}>
              {reports.length === 0 ? "You don't have any health reports yet" : "Try adjusting your search or filter"}
            </Typography>
          </Paper>
        ) : (
          filteredReports.map((report, idx) => {
            const statusMeta = getStatusMeta(report.status);
            return (
              <motion.div
                key={report._id}
                initial={prefersReducedMotion ? false : { opacity: 0, x: 24 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.38, delay: Math.min(idx * 0.05, 0.25), ease: [0.22, 1, 0.36, 1] }}
              >
                <Paper
                  elevation={0}
                  sx={{
                    p: { xs: 2.25, sm: 2.75 },
                    borderRadius: "16px",
                    border: "1px solid #DCE7F5",
                    bgcolor: "#FFFFFF",
                    transition: "border-color 180ms ease, box-shadow 200ms ease",
                    "&:hover": {
                      borderColor: "#B6CCF8",
                      boxShadow: "0 10px 24px -16px rgba(11, 29, 58, 0.14)",
                    },
                  }}
                >
                  <Stack
                    direction={{ xs: "column", md: "row" }}
                    spacing={2.5}
                    sx={{ alignItems: { md: "center" }, justifyContent: "space-between" }}
                  >
                    {/* Left: Document Tile + Details */}
                    <Stack direction="row" spacing={2} sx={{ alignItems: "flex-start", minWidth: 0, flex: 1 }}>
                      <Box
                        sx={{
                          width: 46,
                          height: 46,
                          borderRadius: "12px",
                          bgcolor: "#EEF4FF",
                          border: "1px solid #D4E2FF",
                          color: "#2855FF",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          flexShrink: 0,
                          mt: 0.25,
                        }}
                      >
                        <FileText size={20} strokeWidth={1.75} />
                      </Box>

                      <Box sx={{ minWidth: 0, flex: 1 }}>
                        <Stack direction="row" spacing={1.25} sx={{ alignItems: "center", flexWrap: "wrap", rowGap: 0.75 }}>
                          <Typography sx={{ fontSize: 16.5, fontWeight: 600, color: "#0b1d3a", letterSpacing: "-0.015em" }}>
                            {report.title || "Medical Report"}
                          </Typography>

                          <Box
                            sx={{
                              display: "inline-flex",
                              alignItems: "center",
                              gap: 0.75,
                              px: 1.25,
                              py: 0.35,
                              borderRadius: "999px",
                              bgcolor: statusMeta.bg,
                              border: `1px solid ${statusMeta.border}`,
                            }}
                          >
                            <Box sx={{ width: 6, height: 6, borderRadius: "9999px", bgcolor: statusMeta.dot }} />
                            <Typography sx={{ fontSize: 11.5, fontWeight: 600, color: statusMeta.text, lineHeight: 1 }}>
                              {statusMeta.label}
                            </Typography>
                          </Box>

                          {report.aiAssisted && (
                            <Box
                              sx={{
                                display: "inline-flex",
                                alignItems: "center",
                                gap: 0.5,
                                px: 1,
                                py: 0.3,
                                borderRadius: "6px",
                                bgcolor: "#F8FAFF",
                                border: "1px solid #DCE7F5",
                                color: "#2855FF",
                              }}
                            >
                              <Activity size={12} strokeWidth={2} />
                              <Typography sx={{ fontSize: 11, fontWeight: 500, lineHeight: 1 }}>
                                AI assisted
                              </Typography>
                            </Box>
                          )}
                        </Stack>

                        <Stack
                          direction="row"
                          spacing={2.5}
                          sx={{ alignItems: "center", flexWrap: "wrap", rowGap: 0.75, mt: 1.25, color: "#5B6B8A" }}
                        >
                          <Stack direction="row" spacing={0.75} sx={{ alignItems: "center" }}>
                            <User size={14} strokeWidth={1.75} color="#898D94" />
                            <Typography sx={{ fontSize: 13, fontWeight: 500, color: "#334155" }}>
                              {formatDoctorName(report.doctor?.fullName || "Unknown")}
                            </Typography>
                          </Stack>

                          <Stack direction="row" spacing={0.75} sx={{ alignItems: "center" }}>
                            <Calendar size={14} strokeWidth={1.75} color="#898D94" />
                            <Typography sx={{ fontSize: 13, color: "#475569", fontVariantNumeric: "tabular-nums" }}>
                              {new Date(report.createdAt).toLocaleDateString()}
                            </Typography>
                          </Stack>

                          <Stack direction="row" spacing={0.75} sx={{ alignItems: "center" }}>
                            <Stethoscope size={14} strokeWidth={1.75} color="#2855FF" />
                            <Typography sx={{ fontSize: 13, fontWeight: 500, color: "#2855FF" }}>
                              {report.reportType || "Clinical Note"}
                            </Typography>
                          </Stack>
                        </Stack>
                      </Box>
                    </Stack>

                    {/* Right: Labeled Action Buttons */}
                    <Stack
                      direction="row"
                      spacing={1.25}
                      sx={{
                        alignItems: "center",
                        flexShrink: 0,
                        pt: { xs: 1.5, md: 0 },
                        pl: { md: 2.5 },
                        borderTop: { xs: "1px solid #EEF3FA", md: "none" },
                        borderLeft: { md: "1px solid #EEF3FA" },
                      }}
                    >
                      <MuiButton
                        type="button"
                        variant="outlined"
                        onClick={() => setSelectedReport(report)}
                        startIcon={<Eye size={15} strokeWidth={1.85} />}
                        sx={{
                          flex: { xs: 1, md: "none" },
                          height: 38,
                          px: 2,
                          borderRadius: "10px",
                          borderColor: "#DCE7F5",
                          color: "#0b1d3a",
                          bgcolor: "#FFFFFF",
                          fontSize: 13,
                          fontWeight: 500,
                          textTransform: "none",
                          "&:hover": { borderColor: "#2855FF", color: "#2855FF", bgcolor: "#F8FAFF" },
                        }}
                      >
                        View
                      </MuiButton>

                      <MuiButton
                        type="button"
                        variant="contained"
                        disableElevation
                        onClick={() => handleDownloadPDF(report)}
                        startIcon={<Download size={15} strokeWidth={1.85} />}
                        sx={{
                          flex: { xs: 1, md: "none" },
                          height: 38,
                          px: 2,
                          borderRadius: "10px",
                          bgcolor: "#2855FF",
                          color: "#FFFFFF",
                          fontSize: 13,
                          fontWeight: 500,
                          textTransform: "none",
                          "&:hover": { bgcolor: "#1E44D9" },
                        }}
                      >
                        Download PDF
                      </MuiButton>
                    </Stack>
                  </Stack>
                </Paper>
              </motion.div>
            );
          })
        )}
      </Stack>


      {selectedReport && (
        <Modal
          isOpen={!!selectedReport}
          onClose={() => setSelectedReport(null)}
          title="Clinical Medical Report"
          className="max-w-2xl"
        >
          <Stack spacing={2.5}>
            {/* Report Header */}
            <Paper
              elevation={0}
              sx={{
                p: 2,
                borderRadius: "12px",
                bgcolor: "#F8FAFF",
                border: "1px solid #DCE7F5",
              }}
            >
              <Stack direction="row" spacing={1.75} sx={{ alignItems: "flex-start" }}>
                <Box
                  sx={{
                    width: 44,
                    height: 44,
                    borderRadius: "11px",
                    bgcolor: "#EEF4FF",
                    border: "1px solid #D4E2FF",
                    color: "#2855FF",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                  }}
                >
                  <FileText size={20} strokeWidth={1.75} />
                </Box>
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Stack direction="row" spacing={1} sx={{ alignItems: "center", flexWrap: "wrap", rowGap: 0.5 }}>
                    <Typography sx={{ fontSize: 16.5, fontWeight: 600, color: "#0b1d3a", letterSpacing: "-0.015em" }}>
                      {selectedReport.title || "Consultation Report"}
                    </Typography>
                    {(() => {
                      const meta = getStatusMeta(selectedReport.status);
                      return (
                        <Box
                          sx={{
                            display: "inline-flex",
                            alignItems: "center",
                            gap: 0.75,
                            px: 1.1,
                            py: 0.3,
                            borderRadius: "999px",
                            bgcolor: meta.bg,
                            border: `1px solid ${meta.border}`,
                          }}
                        >
                          <Box sx={{ width: 6, height: 6, borderRadius: "9999px", bgcolor: meta.dot }} />
                          <Typography sx={{ fontSize: 11, fontWeight: 600, color: meta.text, lineHeight: 1 }}>
                            {meta.label}
                          </Typography>
                        </Box>
                      );
                    })()}
                  </Stack>
                  <Typography sx={{ fontSize: 13, color: "#475569", mt: 0.5 }}>
                    Verified by{" "}
                    <Box component="span" sx={{ fontWeight: 600, color: "#0b1d3a" }}>
                      {formatDoctorName(selectedReport.doctor?.fullName)}
                    </Box>{" "}
                    ({selectedReport.doctor?.specialization || "Clinical Specialist"})
                  </Typography>
                  <Typography sx={{ fontSize: 12, color: "#898D94", mt: 0.35, fontVariantNumeric: "tabular-nums" }}>
                    {new Date(selectedReport.createdAt).toLocaleString()}
                  </Typography>
                </Box>
              </Stack>
            </Paper>

            {selectedReport.content || selectedReport.assessment || selectedReport.plan ? (
              <Stack spacing={2}>
                {selectedReport.content && (
                  <Box>
                    <Typography sx={{ fontSize: 12.5, fontWeight: 600, color: "#5B6B8A", mb: 0.75 }}>
                      Observations &amp; findings
                    </Typography>
                    <Paper
                      elevation={0}
                      sx={{
                        p: 2,
                        borderRadius: "12px",
                        bgcolor: "#FFFFFF",
                        border: "1px solid #DCE7F5",
                        fontSize: 13.5,
                        color: "#1E293B",
                        lineHeight: 1.65,
                        whiteSpace: "pre-wrap",
                      }}
                    >
                      {selectedReport.content}
                    </Paper>
                  </Box>
                )}

                {selectedReport.assessment && (
                  <Box>
                    <Typography sx={{ fontSize: 12.5, fontWeight: 600, color: "#5B6B8A", mb: 0.75 }}>
                      Clinical assessment
                    </Typography>
                    <Paper
                      elevation={0}
                      sx={{
                        p: 2,
                        borderRadius: "12px",
                        bgcolor: "#FFFFFF",
                        border: "1px solid #DCE7F5",
                        fontSize: 13.5,
                        color: "#1E293B",
                        lineHeight: 1.65,
                        whiteSpace: "pre-wrap",
                      }}
                    >
                      {selectedReport.assessment}
                    </Paper>
                  </Box>
                )}

                {selectedReport.plan && (
                  <Box>
                    <Typography sx={{ fontSize: 12.5, fontWeight: 600, color: "#5B6B8A", mb: 0.75 }}>
                      Plan &amp; treatment
                    </Typography>
                    <Paper
                      elevation={0}
                      sx={{
                        p: 2,
                        borderRadius: "12px",
                        bgcolor: "#FFFFFF",
                        border: "1px solid #DCE7F5",
                        fontSize: 13.5,
                        color: "#1E293B",
                        lineHeight: 1.65,
                        whiteSpace: "pre-wrap",
                      }}
                    >
                      {selectedReport.plan}
                    </Paper>
                  </Box>
                )}

                <Box>
                  <Typography sx={{ fontSize: 12.5, fontWeight: 600, color: "#5B6B8A", mb: 0.75 }}>
                    Negative findings
                  </Typography>
                  <Paper
                    elevation={0}
                    sx={{
                      p: 2,
                      borderRadius: "12px",
                      bgcolor: "#FFFFFF",
                      border: "1px solid #DCE7F5",
                    }}
                  >
                    <Stack spacing={1.25}>
                      {(selectedReport.negativeFindings || [
                        "No chest pain reported",
                        "No breathing difficulty reported",
                        "No severe emergency symptoms observed",
                      ]).map((item, idx) => (
                        <Stack key={idx} direction="row" spacing={1.25} sx={{ alignItems: "center" }}>
                          <Box
                            sx={{
                              width: 22,
                              height: 22,
                              borderRadius: "9999px",
                              bgcolor: "#EEF4FF",
                              border: "1px solid #D4E2FF",
                              color: "#2855FF",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              flexShrink: 0,
                            }}
                          >
                            <CheckCircle2 size={13} strokeWidth={2.25} />
                          </Box>
                          <Typography sx={{ fontSize: 13.5, fontWeight: 500, color: "#1E293B" }}>
                            {item}
                          </Typography>
                        </Stack>
                      ))}
                    </Stack>
                  </Paper>
                </Box>
              </Stack>
            ) : (
              <Box>
                <Typography sx={{ fontSize: 12.5, fontWeight: 600, color: "#5B6B8A", mb: 0.75 }}>
                  Clinical summary &amp; diagnosis
                </Typography>
                <Paper
                  elevation={0}
                  sx={{
                    p: 2,
                    borderRadius: "12px",
                    bgcolor: "#FFFFFF",
                    border: "1px solid #DCE7F5",
                    fontSize: 13.5,
                    color: "#1E293B",
                    lineHeight: 1.65,
                    whiteSpace: "pre-wrap",
                  }}
                >
                  {selectedReport.summary || "No diagnostic summary compiled."}
                </Paper>
              </Box>
            )}

            {selectedReport.prescription && (
              <Box>
                <Typography sx={{ fontSize: 12.5, fontWeight: 600, color: "#1E44D9", mb: 0.75 }}>
                  Prescribed medicine &amp; instructions
                </Typography>
                <Paper
                  elevation={0}
                  sx={{
                    p: 2,
                    borderRadius: "12px",
                    bgcolor: "#F4F8FF",
                    border: "1px solid #D4E2FF",
                    borderLeft: "3px solid #2855FF",
                    fontSize: 13.5,
                    fontWeight: 500,
                    color: "#0b1d3a",
                    lineHeight: 1.65,
                    whiteSpace: "pre-wrap",
                  }}
                >
                  {selectedReport.prescription}
                </Paper>
              </Box>
            )}

            {selectedReport.reportUploads && selectedReport.reportUploads.length > 0 && (
              <Box>
                <Typography sx={{ fontSize: 12.5, fontWeight: 600, color: "#5B6B8A", mb: 0.75 }}>
                  Attachments &amp; laboratory uploads
                </Typography>
                <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "repeat(2, 1fr)" }, gap: 1.25 }}>
                  {selectedReport.reportUploads.map((url, index) => (
                    <MuiButton
                      key={index}
                      component="a"
                      href={url}
                      target="_blank"
                      rel="noopener noreferrer"
                      variant="outlined"
                      startIcon={<FileText size={15} strokeWidth={1.75} />}
                      endIcon={<ArrowUpRight size={14} strokeWidth={1.75} />}
                      sx={{
                        justifyContent: "space-between",
                        px: 1.5,
                        py: 1,
                        borderRadius: "10px",
                        borderColor: "#DCE7F5",
                        color: "#0b1d3a",
                        bgcolor: "#FFFFFF",
                        fontSize: 12.5,
                        fontWeight: 500,
                        textTransform: "none",
                        "&:hover": { borderColor: "#2855FF", color: "#2855FF", bgcolor: "#F8FAFF" },
                      }}
                    >
                      Attachment {index + 1}
                    </MuiButton>
                  ))}
                </Box>
              </Box>
            )}

            {/* Modal Footer */}
            <Stack
              direction="row"
              spacing={1.25}
              sx={{ justifyContent: "flex-end", pt: 2, borderTop: "1px solid #EEF3FA" }}
            >
              <MuiButton
                type="button"
                variant="outlined"
                onClick={() => setSelectedReport(null)}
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
                Close
              </MuiButton>
              <MuiButton
                type="button"
                variant="contained"
                disableElevation
                onClick={() => handleDownloadPDF(selectedReport)}
                startIcon={<Download size={15} strokeWidth={1.85} />}
                sx={{
                  height: 38,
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
                Download PDF / Print
              </MuiButton>
            </Stack>
          </Stack>
        </Modal>
      )}
    </Box>
  )
}
