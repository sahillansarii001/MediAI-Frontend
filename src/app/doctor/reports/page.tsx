"use client"

import { useState, useEffect } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Modal } from "@/components/ui/modal"
import { FileText, Eye, Download, Search, CheckCircle2, Trash2 } from "lucide-react"
import api from "@/lib/apiClient"
import { getSocket } from "@/lib/socketClient"
import { toast } from "react-hot-toast"
import { jsPDF } from "jspdf"
import { formatDoctorName } from "@/lib/utils"
import { SendButton } from "@/components/motion/send-button"

export default function DoctorReports() {
  const [reports, setReports] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")

  // Report Edit Modal State
  const [isReportModalOpen, setIsReportModalOpen] = useState(false)
  const [selectedReport, setSelectedReport] = useState(null)
  const [editForm, setEditForm] = useState({
    title: "",
    content: "",
    assessment: "",
    plan: "",
    summary: "",
    prescription: ""
  })

  const fetchReports = async () => {
    try {
      const res = await api.get('/reports/doctor')
      if (res.data.success) {
        setReports(res.data.data.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()))
      }
    } catch (err) {
      console.error("Failed to fetch doctor reports:", err)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchReports()
    const socket = getSocket()
    const handleRealtimeReport = () => {
      fetchReports()
    }
    if (socket) {
      socket.on("consultationEnded", handleRealtimeReport)
      socket.on("reportUpdated", handleRealtimeReport)
    }
    return () => {
      if (socket) {
        socket.off("consultationEnded", handleRealtimeReport)
        socket.off("reportUpdated", handleRealtimeReport)
      }
    }
  }, [])

  const handleViewReport = (report) => {
    setSelectedReport(report)
    setEditForm({
      title: report.title || "Consultation Report",
      content: report.content || "",
      assessment: report.assessment || "",
      plan: report.plan || "",
      summary: report.summary || "",
      prescription: report.prescription || ""
    })
    setIsReportModalOpen(true)
  }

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
      doc.text(`Patient: ${report.patient?.fullName || 'N/A'}`, 14, 54);
      doc.text(`Consulting Physician: ${report.doctor?.fullName ? formatDoctorName(report.doctor.fullName) : 'N/A'}`, 14, 60);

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

      doc.save(`MediAI_Report_${report.patient?.fullName || report._id}.pdf`);
    } catch (error) {
      console.error("Error generating PDF:", error);
      toast.error("Failed to generate PDF");
    }
  }

  const buildUpdatePayload = () => {
    const summaryText = editForm.assessment
      ? `${editForm.assessment}\n\n${editForm.content || editForm.summary}`
      : editForm.summary || editForm.content || "Clinical Consultation Notes"
    return {
      ...editForm,
      summary: summaryText,
    }
  }

  const handleSaveEdits = async () => {
    try {
      await api.put(`/reports/${selectedReport._id}`, buildUpdatePayload())
      toast.success("Draft saved successfully")
      fetchReports()
      setIsReportModalOpen(false)
    } catch (err) {
      toast.error("Failed to save report")
    }
  }

  const handleApproveReport = async () => {
    try {
      // First save any pending edits
      await api.put(`/reports/${selectedReport._id}`, buildUpdatePayload())
      // Then approve and send to patient
      await api.put(`/reports/${selectedReport._id}/status`, { status: 'Sent to Patient' })
      toast.success("Report approved and sent to patient!")
      fetchReports()
      setTimeout(() => setIsReportModalOpen(false), 900)
      return true
    } catch (err) {
      toast.error("Failed to approve report")
      return false
    }
  }

  const handleDeleteReport = async (reportId) => {
    if (!window.confirm("Are you sure you want to delete this report? This cannot be undone.")) return;
    try {
      await api.delete(`/reports/${reportId}`);
      toast.success("Report deleted successfully");
      fetchReports();
    } catch (err) {
      toast.error("Failed to delete report");
    }
  }


  const filteredReports = reports.filter(r =>
    r.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    r.patient?.fullName?.toLowerCase().includes(searchQuery.toLowerCase())
  )

  if (isLoading) {
    return (
      <div className="flex flex-col h-[60vh] items-center justify-center space-y-4">
        <div className="h-12 w-12 animate-spin rounded-full border-4 border-[#2855FF] border-t-transparent"></div>
        <p className="text-slate-500 font-medium">Loading reports archive...</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Reports Archive</h1>
          <p className="text-slate-500">Access and manage all patient clinical notes and lab reports.</p>
        </div>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search patient or report..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="h-10 w-full sm:w-64 rounded-md border border-slate-200 bg-white pl-9 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent"
          />
        </div>
      </div>

      <div className="grid gap-4">
        {filteredReports.length > 0 ? (
          filteredReports.map((report) => (
            <Card key={report._id} className="overflow-hidden hover:shadow-md transition-shadow">
              <CardContent className="p-0 flex flex-col sm:flex-row">
                <div className="p-6 flex-1 flex items-start gap-4">
                  <div className="h-12 w-12 rounded-lg bg-[#f5f5f5] flex items-center justify-center shrink-0 border border-blue-100">
                    <FileText className="h-6 w-6 text-[#0B1D3A]" />
                  </div>
                  <div>
                    <div className="flex items-center gap-3 mb-1">
                      <h3 className="text-lg font-semibold text-slate-900">{report.title || 'Medical Report'}</h3>
                      <Badge variant={
                        report.status === 'Approved' || report.status === 'Sent to Patient' ? 'success' :
                          report.status === 'Draft by AI' ? 'warning' : 'secondary'
                      }>
                        {report.status}
                      </Badge>
                    </div>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-slate-500 mt-2">
                      <span className="font-medium text-slate-700">Patient: {report.patient?.fullName || 'Unknown'}</span>
                      <span>•</span>
                      <span>{new Date(report.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                </div>

                <div className="p-6 sm:w-48 flex flex-row sm:flex-col items-center justify-center gap-2 bg-slate-50 border-t sm:border-t-0 sm:border-l border-slate-100">
                  <Button variant="outline" size="sm" className="w-full gap-2 border-slate-200" onClick={() => handleViewReport(report)}>
                    <Eye className="h-4 w-4" /> View / Edit
                  </Button>
                  <Button variant="outline" size="sm" className="w-full gap-2 border-slate-200" disabled={report.status === 'Draft by AI'} onClick={() => handleDownloadPDF(report)}>
                    <Download className="h-4 w-4" /> PDF
                  </Button>
                  <Button variant="outline" size="sm" className="w-full gap-2 border-slate-200 hover:bg-red-50 hover:text-red-600 hover:border-red-200" onClick={() => handleDeleteReport(report._id)}>
                    <Trash2 className="h-4 w-4" /> Delete
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))
        ) : (
          <div className="text-center py-16 bg-white border border-slate-200 rounded-xl border-dashed">
            <div className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-slate-50 mb-4">
              <FileText className="h-8 w-8 text-slate-400" />
            </div>
            <h3 className="text-xl font-medium text-slate-900 mb-2">No reports found</h3>
            <p className="text-slate-500">
              {searchQuery ? "No reports match your search criteria." : "You haven't generated or verified any reports yet."}
            </p>
          </div>
        )}
      </div>

      <Modal isOpen={isReportModalOpen} onClose={() => setIsReportModalOpen(false)} title={selectedReport?.status === 'Draft by AI' ? "Review AI Draft Report" : "Clinical Medical Report"} className="max-w-2xl">
        {selectedReport && (
          <div className="space-y-4">
            <div className="bg-slate-50 p-4 rounded-lg border border-slate-200 flex items-center justify-between gap-4">
              <div>
                <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider mb-0.5">Patient</p>
                <p className="text-base font-bold text-slate-900">{selectedReport.patient?.fullName || "Patient"}</p>
                <p className="text-xs text-slate-500 mt-0.5">{new Date(selectedReport.createdAt).toLocaleString()}</p>
              </div>
              <Badge variant={
                selectedReport.status === 'Approved' || selectedReport.status === 'Sent to Patient' ? 'success' :
                  selectedReport.status === 'Draft by AI' ? 'warning' : 'secondary'
              }>
                {selectedReport.status}
              </Badge>
            </div>

            {(() => {
              const isLocked = selectedReport.status === 'Approved' || selectedReport.status === 'Sent to Patient';
              return (
                <>
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-600 uppercase tracking-wider">Report Title</label>
                    <input
                      className="w-full p-2.5 rounded-lg border border-slate-200 text-sm focus:ring-2 focus:ring-blue-500 text-slate-900 disabled:bg-slate-50"
                      value={editForm.title}
                      onChange={(e) => setEditForm({ ...editForm, title: e.target.value })}
                      disabled={isLocked}
                    />
                  </div>

                  {(editForm.content || !isLocked) && (
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-600 uppercase tracking-wider">Observations &amp; Findings</label>
                      <textarea
                        className="w-full min-h-[96px] p-3 rounded-lg border border-slate-200 text-sm focus:ring-2 focus:ring-blue-500 text-slate-900 disabled:bg-slate-50"
                        value={editForm.content}
                        onChange={(e) => setEditForm({ ...editForm, content: e.target.value })}
                        disabled={isLocked}
                      />
                    </div>
                  )}

                  <div className="grid sm:grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-600 uppercase tracking-wider">Clinical Assessment</label>
                      <textarea
                        className="w-full min-h-[84px] p-3 rounded-lg border border-slate-200 text-sm focus:ring-2 focus:ring-blue-500 text-slate-900 disabled:bg-slate-50"
                        value={editForm.assessment}
                        onChange={(e) => setEditForm({ ...editForm, assessment: e.target.value })}
                        disabled={isLocked}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-600 uppercase tracking-wider">Plan &amp; Treatment</label>
                      <textarea
                        className="w-full min-h-[84px] p-3 rounded-lg border border-slate-200 text-sm focus:ring-2 focus:ring-blue-500 text-slate-900 disabled:bg-slate-50"
                        value={editForm.plan}
                        onChange={(e) => setEditForm({ ...editForm, plan: e.target.value })}
                        disabled={isLocked}
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-600 uppercase tracking-wider">Negative Findings</label>
                    <div className="p-3 rounded-lg border border-slate-200 bg-slate-50/70 space-y-2">
                      {(selectedReport.negativeFindings || [
                        "No chest pain reported",
                        "No breathing difficulty reported",
                        "No severe emergency symptoms observed",
                      ]).map((item, idx) => (
                        <div key={idx} className="flex items-center gap-2 text-sm text-slate-700">
                          <CheckCircle2 className="h-4 w-4 text-[#0B1D3A] shrink-0" />
                          <span>{item}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {!editForm.content && !editForm.assessment && !editForm.plan && (
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-600 uppercase tracking-wider">Clinical Summary &amp; Diagnosis</label>
                      <textarea
                        className="w-full min-h-[90px] p-3 rounded-lg border border-slate-200 text-sm focus:ring-2 focus:ring-blue-500 text-slate-900 disabled:bg-slate-50"
                        value={editForm.summary}
                        onChange={(e) => setEditForm({ ...editForm, summary: e.target.value })}
                        disabled={isLocked}
                      />
                    </div>
                  )}

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-[#0B1D3A] uppercase tracking-wider">Prescribed Medicine &amp; Instructions (Doctor Only)</label>
                    <textarea
                      className="w-full min-h-[90px] p-3 rounded-lg border border-[rgba(11, 29, 58,0.12)] bg-[#f5f5f5]/30 text-sm focus:ring-2 focus:ring-blue-500 text-slate-900 disabled:bg-slate-50"
                      placeholder="Enter prescribed medicines, dosages, and instructions if needed (AI does not auto-recommend medicines)..."
                      value={editForm.prescription}
                      onChange={(e) => setEditForm({ ...editForm, prescription: e.target.value })}
                      disabled={isLocked}
                    />
                  </div>
                </>
              );
            })()}

            {(selectedReport.status !== 'Approved' && selectedReport.status !== 'Sent to Patient') ? (
              <div className="pt-4 flex justify-end gap-3 border-t border-slate-100">
                <Button variant="outline" onClick={() => handleSaveEdits()}>Save Draft</Button>
                <SendButton
                  onSend={handleApproveReport}
                  labels={{ send: "Approve & Send to Patient", sending: "Sending", sent: "Sent" }}
                  className="h-10 px-5 rounded-lg text-sm font-medium"
                />
              </div>
            ) : (
              <div className="pt-4 flex justify-end border-t border-slate-100">
                <Button onClick={() => setIsReportModalOpen(false)}>Close</Button>
              </div>
            )}
          </div>
        )}
      </Modal>

    </div>
  )
}

