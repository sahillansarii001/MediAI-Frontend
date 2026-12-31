"use client"

import React, { useState, useEffect, useMemo } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input, Label } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Modal } from "@/components/ui/modal"
import Box from "@mui/material/Box"
import MuiButton from "@mui/material/Button"
import Chip from "@mui/material/Chip"
import Dialog from "@mui/material/Dialog"
import DialogActions from "@mui/material/DialogActions"
import DialogContent from "@mui/material/DialogContent"
import DialogTitle from "@mui/material/DialogTitle"
import Divider from "@mui/material/Divider"
import IconButton from "@mui/material/IconButton"
import InputAdornment from "@mui/material/InputAdornment"
import Stack from "@mui/material/Stack"
import TextField from "@mui/material/TextField"
import Tooltip from "@mui/material/Tooltip"
import Typography from "@mui/material/Typography"
import { Search, Plus, Edit2, Trash2, Eye, Filter, ChevronLeft, ChevronRight, IndianRupee, Lock, MessageSquare, Phone, Video, X } from "lucide-react"
import api from "@/lib/apiClient"
import { toast } from "react-hot-toast"

export default function AdminDoctors() {
  const [doctors, setDoctors] = useState([])
  const [searchQuery, setSearchQuery] = useState("")
  const [specFilter, setSpecFilter] = useState("All")
  const [verifFilter, setVerifFilter] = useState("All")

  const [isFormModalOpen, setIsFormModalOpen] = useState(false)
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false)
  const [isViewModalOpen, setIsViewModalOpen] = useState(false)
  const [isPricingModalOpen, setIsPricingModalOpen] = useState(false)
  const [pricingForm, setPricingForm] = useState({ chat: "100", voice: "200", video: "300" })
  const [isSavingPricing, setIsSavingPricing] = useState(false)

  const [selectedDoctor, setSelectedDoctor] = useState(null)
  const [isLoading, setIsLoading] = useState(true)

  // Form State
  const [formData, setFormData] = useState({
    fullName: "", email: "", phone: "", password: "", specialization: "", licenseNumber: "", yearsOfExperience: "", hospitalName: "", clinicAddress: "", accountStatus: "active"
  })

  const fetchDoctors = async (isPolling = false) => {
    try {
      if (!isPolling) setIsLoading(true)
      const res = await api.get('/admin/doctors')
      if (res.data.success) {
        setDoctors(res.data.data.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()))
      }
    } catch (err) {
      console.error("Failed to fetch doctors:", err)
      toast.error(typeof err === 'string' ? err : "Failed to load doctor data")
    } finally {
      if (!isPolling) setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchDoctors()
    const interval = setInterval(() => fetchDoctors(true), 10000) // Poll every 10s
    return () => clearInterval(interval)
  }, [])

  const filteredDoctors = useMemo(() => {
    return doctors.filter(doc => {
      const nameMatch = doc.fullName ? doc.fullName.toLowerCase().includes(searchQuery.toLowerCase()) : false;
      const specMatch = doc.specialization ? doc.specialization.toLowerCase().includes(searchQuery.toLowerCase()) : false;
      const matchesSearch = nameMatch || specMatch;

      const matchesSpec = specFilter === "All" || doc.specialization === specFilter;

      let vStatus = "Pending"
      if (doc.verificationStatus === "approved") vStatus = "Verified"
      else if (doc.verificationStatus === "rejected") vStatus = "Rejected"

      const matchesVerif = verifFilter === "All" || vStatus === verifFilter;
      return matchesSearch && matchesSpec && matchesVerif;
    });
  }, [doctors, searchQuery, specFilter, verifFilter]);

  const specializations = ["All", ...new Set(doctors.map(d => d.specialization).filter(Boolean))];

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = 10

  const totalPages = Math.ceil(filteredDoctors.length / itemsPerPage)
  const startIndex = (currentPage - 1) * itemsPerPage
  const paginatedDoctors = filteredDoctors.slice(startIndex, startIndex + itemsPerPage)

  const handleNextPage = () => { if (currentPage < totalPages) setCurrentPage(p => p + 1) }
  const handlePrevPage = () => { if (currentPage > 1) setCurrentPage(p => p - 1) }

  useEffect(() => {
    setCurrentPage(1)
  }, [searchQuery, specFilter, verifFilter])

  const handleOpenAdd = () => {
    setSelectedDoctor(null)
    setFormData({
      fullName: "",
      email: "",
      phone: "",
      password: "",
      specialization: "",
      licenseNumber: "",
      yearsOfExperience: "",
      hospitalName: "",
      clinicAddress: "",
      accountStatus: "active"
    })
    setIsFormModalOpen(true)
  }

  const handleOpenEdit = (doctor) => {
    setFormData({
      fullName: doctor.fullName || "",
      email: doctor.email || "",
      phone: doctor.phone || "",
      password: "",
      specialization: doctor.specialization || "",
      licenseNumber: doctor.licenseNumber || "",
      yearsOfExperience: doctor.yearsOfExperience || "",
      hospitalName: doctor.hospitalName || "",
      clinicAddress: doctor.clinicAddress || "",
      accountStatus: doctor.accountStatus || "active"
    })
    setSelectedDoctor(doctor)
    setIsFormModalOpen(true)
  }

  const handleOpenPricing = (doctor) => {
    setSelectedDoctor(doctor)
    setPricingForm({
      chat: String(doctor.consultationPricing?.chat ?? 100),
      voice: String(doctor.consultationPricing?.voice ?? 200),
      video: String(doctor.consultationPricing?.video ?? 300),
    })
    setIsPricingModalOpen(true)
  }

  const handleSaveDoctorPricing = async (e) => {
    e.preventDefault()
    if (!selectedDoctor) return
    const chat = Number(pricingForm.chat)
    const voice = Number(pricingForm.voice)
    const video = Number(pricingForm.video)
    if (
      !Number.isFinite(chat) || chat < 0 ||
      !Number.isFinite(voice) || voice < 0 ||
      !Number.isFinite(video) || video < 0
    ) {
      toast.error("Please enter valid non-negative consultation prices.")
      return
    }
    setIsSavingPricing(true)
    try {
      const res = await api.put(`/admin/doctors/${selectedDoctor._id}/pricing`, { chat, voice, video })
      if (res.data?.success) {
        setDoctors((prev) =>
          prev.map((d) => (d._id === selectedDoctor._id ? res.data.data : d))
        )
        toast.success(`Pricing updated for ${selectedDoctor.fullName}`)
        setIsPricingModalOpen(false)
      }
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to update doctor pricing")
    } finally {
      setIsSavingPricing(false)
    }
  }

  const handleOpenView = (doctor) => {
    setSelectedDoctor(doctor)
    setIsViewModalOpen(true)
  }

  const handleOpenDelete = (doctor) => {
    setSelectedDoctor(doctor)
    setIsDeleteModalOpen(true)
  }

  const handleSaveDoctor = async (e) => {
    e.preventDefault()
    try {
      if (selectedDoctor) {
        const updatePayload = { ...formData }
        if (!updatePayload.password) delete updatePayload.password
        await api.put(`/admin/doctors/${selectedDoctor._id}`, updatePayload)
        toast.success("Doctor details updated")
      } else {
        await api.post('/admin/doctors', formData)
        toast.success("Doctor registered! Awaiting Platform Admin verification.")
      }
      fetchDoctors()
      setIsFormModalOpen(false)
    } catch (err) {
      console.error("Failed to save doctor:", err)
      const msg = err.response?.data?.message || "Failed to save doctor"
      toast.error(msg)
    }
  }

  const handleDeleteDoctor = async () => {
    if (selectedDoctor) {
      try {
        await api.delete(`/admin/doctors/${selectedDoctor._id}`)
        toast.success("Doctor deleted")
        fetchDoctors()
        setIsDeleteModalOpen(false)
      } catch (err) {
        console.error("Failed to delete doctor:", err)
        toast.error("Failed to delete doctor")
      }
    }
  }

  const getStatusBadgeVariant = (status) => {
    const s = status ? status.toLowerCase() : "";
    if (s === "active" || s === "approved" || s === "verified") return "success";
    if (s === "pending") return "warning";
    if (s === "suspended" || s === "rejected") return "destructive";
    return "default";
  }

  const getDisplayStatus = (status) => {
    const s = status ? status.toLowerCase() : "";
    if (s === "approved") return "Verified";
    return status ? status.charAt(0).toUpperCase() + status.slice(1) : "";
  }
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Hospital Doctors</h1>
          <p className="text-slate-500">Register and manage doctors affiliated with your hospital.</p>
        </div>
        <Button onClick={handleOpenAdd} className="bg-[#2855FF] hover:bg-[#1E44D9] text-white shadow-xs">
          <Plus className="w-4 h-4 mr-2" /> Add Doctor
        </Button>
      </div>

      <Card>
        <CardContent className="p-0">
          <div className="p-4 border-b border-slate-200 flex flex-col sm:flex-row gap-4 items-center justify-between bg-slate-50/50">
            <div className="relative w-full sm:w-96">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-slate-400" />
              <Input
                placeholder="Search by name or specialization..."
                className="pl-9 text-slate-900"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <div className="flex flex-col sm:flex-row items-center gap-2 w-full sm:w-auto">
              <div className="flex items-center gap-2 w-full sm:w-auto">
                <Filter className="w-4 h-4 text-slate-500" />
                <select
                  className="flex h-10 w-full sm:w-40 rounded-md border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 ring-offset-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                  value={specFilter}
                  onChange={(e) => setSpecFilter(e.target.value)}
                >
                  {specializations.map(spec => (
                    <option key={spec} value={spec}>{spec === "All" ? "All Specialties" : spec}</option>
                  ))}
                </select>
              </div>
              <div className="flex items-center gap-2 w-full sm:w-auto">
                <select
                  className="flex h-10 w-full sm:w-40 rounded-md border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 ring-offset-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                  value={verifFilter}
                  onChange={(e) => setVerifFilter(e.target.value)}
                >
                  <option value="All">All Verifications</option>
                  <option value="Verified">Verified</option>
                  <option value="Pending">Pending</option>
                  <option value="Rejected">Rejected</option>
                </select>
              </div>
            </div>
          </div>

          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Doctor Name</TableHead>
                <TableHead>Specialization</TableHead>
                <TableHead>Contact</TableHead>
                <TableHead>Verification</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8 text-slate-500">
                    Loading doctors...
                  </TableCell>
                </TableRow>
              ) : filteredDoctors.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8 text-slate-500">
                    No doctors found.
                  </TableCell>
                </TableRow>
              ) : (
                paginatedDoctors.map(doctor => (
                  <TableRow key={doctor._id}>
                    <TableCell className="font-medium text-slate-900">{doctor.fullName}</TableCell>
                    <TableCell className="text-slate-700">{doctor.specialization}</TableCell>
                    <TableCell>
                      <div className="flex flex-col">
                        <span className="text-sm text-slate-900">{doctor.email}</span>
                        <span className="text-xs text-slate-500">{doctor.phone || 'N/A'}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant={getStatusBadgeVariant(doctor.verificationStatus)}>{getDisplayStatus(doctor.verificationStatus)}</Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant={getStatusBadgeVariant(doctor.accountStatus)}>{getDisplayStatus(doctor.accountStatus)}</Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <Stack direction="row" spacing={0.75} sx={{ alignItems: "center", justifyContent: "flex-end" }}>
                        <Tooltip title="Set consultation pricing" arrow>
                          <IconButton
                            size="small"
                            aria-label="Set consultation pricing"
                            onClick={() => handleOpenPricing(doctor)}
                            sx={{
                              width: 32,
                              height: 32,
                              borderRadius: "8px",
                              border: "1px solid #DCE7F5",
                              bgcolor: "#F8FAFF",
                              color: "#2855FF",
                              transition: "all 150ms ease",
                              "&:hover": {
                                bgcolor: "#EFF4FF",
                                borderColor: "#2855FF",
                              },
                            }}
                          >
                            <IndianRupee size={15} strokeWidth={1.75} />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="View details" arrow>
                          <IconButton
                            size="small"
                            aria-label="View details"
                            onClick={() => handleOpenView(doctor)}
                            sx={{
                              width: 32,
                              height: 32,
                              borderRadius: "8px",
                              color: "#64748B",
                              "&:hover": { bgcolor: "#F1F5F9", color: "#0B1D3A" },
                            }}
                          >
                            <Eye size={16} strokeWidth={1.6} />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Delete doctor" arrow>
                          <IconButton
                            size="small"
                            aria-label="Delete doctor"
                            onClick={() => handleOpenDelete(doctor)}
                            sx={{
                              width: 32,
                              height: 32,
                              borderRadius: "8px",
                              color: "#EF4444",
                              "&:hover": { bgcolor: "#FEF2F2", color: "#DC2626" },
                            }}
                          >
                            <Trash2 size={16} strokeWidth={1.6} />
                          </IconButton>
                        </Tooltip>
                      </Stack>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>

          {/* Pagination Controls */}
          <div className="flex items-center justify-between px-4 py-3 border-t border-slate-200 bg-slate-50">
            <div className="text-sm text-slate-500">
              Showing <span className="font-medium">{filteredDoctors.length === 0 ? 0 : startIndex + 1}</span> to <span className="font-medium">{Math.min(startIndex + itemsPerPage, filteredDoctors.length)}</span> of <span className="font-medium">{filteredDoctors.length}</span> entries
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" onClick={handlePrevPage} disabled={currentPage === 1}>
                <ChevronLeft className="w-4 h-4 mr-1" /> Previous
              </Button>
              <div className="text-sm font-medium text-slate-700 px-2">
                Page {currentPage} of {totalPages || 1}
              </div>
              <Button variant="outline" size="sm" onClick={handleNextPage} disabled={currentPage === totalPages || totalPages === 0}>
                Next <ChevronRight className="w-4 h-4 ml-1" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Add/Edit Modal */}
      <Modal
        isOpen={isFormModalOpen}
        onClose={() => setIsFormModalOpen(false)}
        title={selectedDoctor ? "Edit Doctor" : "Register Doctor"}
      >
        <form onSubmit={handleSaveDoctor} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="fullName" className="text-slate-700">Full Name</Label>
              <Input id="fullName" value={formData.fullName} onChange={e => setFormData({ ...formData, fullName: e.target.value })} required className="text-slate-900" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email" className="text-slate-700">Email</Label>
              <Input id="email" type="email" value={formData.email} onChange={e => setFormData({ ...formData, email: e.target.value })} required className="text-slate-900" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="phone" className="text-slate-700">Phone</Label>
              <Input id="phone" value={formData.phone} onChange={e => setFormData({ ...formData, phone: e.target.value })} className="text-slate-900" />
            </div>
            {!selectedDoctor && (
              <div className="space-y-2">
                <Label htmlFor="password" className="text-slate-700">Initial Password</Label>
                <Input id="password" type="password" value={formData.password} onChange={e => setFormData({ ...formData, password: e.target.value })} required minLength={6} placeholder="Min 6 characters" className="text-slate-900" />
              </div>
            )}
            <div className="space-y-2">
              <Label htmlFor="specialization" className="text-slate-700">Specialization</Label>
              <Input id="specialization" value={formData.specialization} onChange={e => setFormData({ ...formData, specialization: e.target.value })} required className="text-slate-900" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="licenseNumber" className="text-slate-700">Medical License Number</Label>
              <Input id="licenseNumber" value={formData.licenseNumber} onChange={e => setFormData({ ...formData, licenseNumber: e.target.value })} required className="text-slate-900" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="yearsOfExperience" className="text-slate-700">Years of Experience</Label>
              <Input id="yearsOfExperience" type="number" value={formData.yearsOfExperience} onChange={e => setFormData({ ...formData, yearsOfExperience: e.target.value })} required className="text-slate-900" />
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="hospitalName" className="text-slate-700">Hospital / Clinic Name</Label>
              <Input id="hospitalName" value={formData.hospitalName} onChange={e => setFormData({ ...formData, hospitalName: e.target.value })} required className="text-slate-900" />
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="clinicAddress" className="text-slate-700">Clinic Address</Label>
              <Input id="clinicAddress" value={formData.clinicAddress} onChange={e => setFormData({ ...formData, clinicAddress: e.target.value })} required className="text-slate-900" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="accountStatus" className="text-slate-700">Account Status</Label>
              <select
                id="accountStatus"
                className="flex h-10 w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                value={formData.accountStatus}
                onChange={e => setFormData({ ...formData, accountStatus: e.target.value })}
              >
                <option value="active">Active</option>
                <option value="suspended">Suspended</option>
              </select>
            </div>
            <div className="space-y-2 flex flex-col justify-end">
              <p className="text-xs text-amber-700 bg-amber-50 p-2.5 rounded-lg border border-amber-200">
                Notice: Doctor verification is handled centrally by the Platform Admin.
              </p>
            </div>
          </div>
          <div className="pt-4 flex justify-end gap-2 border-t border-slate-100">
            <Button type="button" variant="outline" onClick={() => setIsFormModalOpen(false)}>Cancel</Button>
            <Button type="submit">{selectedDoctor ? "Save Changes" : "Register Doctor"}</Button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal isOpen={isDeleteModalOpen} onClose={() => setIsDeleteModalOpen(false)} title="Confirm Deletion">
        <div className="space-y-4">
          <p className="text-slate-600">Are you sure you want to delete <span className="font-semibold text-slate-900">{selectedDoctor?.fullName}</span>? This action cannot be undone.</p>
          <div className="flex justify-end gap-2 pt-4 border-t border-slate-100">
            <Button variant="outline" onClick={() => setIsDeleteModalOpen(false)}>Cancel</Button>
            <Button variant="danger" onClick={handleDeleteDoctor}>Delete Doctor</Button>
          </div>
        </div>
      </Modal>

      {/* View Details Modal */}
      <Modal isOpen={isViewModalOpen} onClose={() => setIsViewModalOpen(false)} title="Doctor Details">
        {selectedDoctor && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-y-4 gap-x-6 text-sm">
              <div>
                <p className="text-slate-500 mb-1">Full Name</p>
                <p className="font-medium text-slate-900">{selectedDoctor.fullName}</p>
              </div>
              <div>
                <p className="text-slate-500 mb-1">Status / Verification</p>
                <div className="flex items-center gap-2">
                  <Badge variant={getStatusBadgeVariant(selectedDoctor.accountStatus)}>{getDisplayStatus(selectedDoctor.accountStatus)}</Badge>
                  <Badge variant={getStatusBadgeVariant(selectedDoctor.verificationStatus)}>{getDisplayStatus(selectedDoctor.verificationStatus)}</Badge>
                </div>
              </div>
              <div>
                <p className="text-slate-500 mb-1">Specialization</p>
                <p className="font-medium text-slate-900">{selectedDoctor.specialization}</p>
              </div>
              <div>
                <p className="text-slate-500 mb-1">License Number</p>
                <p className="font-medium text-slate-900">{selectedDoctor.licenseNumber}</p>
              </div>
              <div>
                <p className="text-slate-500 mb-1">Email</p>
                <p className="font-medium text-slate-900">{selectedDoctor.email}</p>
              </div>
              <div>
                <p className="text-slate-500 mb-1">Phone</p>
                <p className="font-medium text-slate-900">{selectedDoctor.phone || 'N/A'}</p>
              </div>
              <div>
                <p className="text-slate-500 mb-1">Years of Experience</p>
                <p className="font-medium text-slate-900">{selectedDoctor.yearsOfExperience} years</p>
              </div>
            </div>

            <div className="border-t border-slate-100 pt-4 space-y-4 text-sm">
              <h4 className="font-semibold text-slate-900">Clinic / Hospital Information</h4>
              <div className="grid grid-cols-1 gap-y-4 gap-x-6">
                <div>
                  <p className="text-slate-500 mb-1">Hospital / Clinic Name</p>
                  <p className="font-medium text-slate-900">{selectedDoctor.hospitalName}</p>
                </div>
                <div>
                  <p className="text-slate-500 mb-1">Clinic Address</p>
                  <p className="font-medium text-slate-900">{selectedDoctor.clinicAddress}</p>
                </div>
              </div>
            </div>

            <div className="pt-4 flex justify-end border-t border-slate-100">
              <Button onClick={() => setIsViewModalOpen(false)}>Close</Button>
            </div>
          </div>
        )}
      </Modal>

      {/* Set Doctor Consultation Pricing Dialog */}
      <Dialog
        open={isPricingModalOpen}
        onClose={() => setIsPricingModalOpen(false)}
        maxWidth="sm"
        fullWidth
        slotProps={{
          paper: {
            elevation: 0,
            sx: {
              borderRadius: "16px",
              border: "1px solid #E2E8F0",
              boxShadow: "0 20px 44px -16px rgba(11, 29, 58, 0.16)",
              overflow: "hidden",
            },
          },
        }}
      >
        <form onSubmit={handleSaveDoctorPricing}>
          <DialogTitle sx={{ px: 3, py: 2.25, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 2 }}>
            <Box sx={{ minWidth: 0 }}>
              <Stack direction="row" spacing={1} sx={{ alignItems: "center", flexWrap: "wrap" }}>
                <Typography sx={{ fontSize: 17, fontWeight: 600, color: "#0B1D3A", letterSpacing: "-0.015em" }}>
                  Consultation pricing
                </Typography>
                {selectedDoctor?.specialization && (
                  <Chip
                    label={selectedDoctor.specialization}
                    size="small"
                    sx={{
                      height: 22,
                      fontSize: 11.5,
                      fontWeight: 500,
                      bgcolor: "#F1F5F9",
                      color: "#475569",
                      borderRadius: "6px",
                    }}
                  />
                )}
              </Stack>
              <Typography sx={{ fontSize: 13, color: "#64748B", mt: 0.25 }}>
                {selectedDoctor?.fullName || "Doctor"}
              </Typography>
            </Box>
            <IconButton
              size="small"
              aria-label="Close"
              onClick={() => setIsPricingModalOpen(false)}
              sx={{ color: "#64748B", borderRadius: "8px", "&:hover": { bgcolor: "#F1F5F9", color: "#0B1D3A" } }}
            >
              <X size={18} strokeWidth={1.6} />
            </IconButton>
          </DialogTitle>

          <Divider sx={{ borderColor: "#EEF2F6" }} />

          <DialogContent sx={{ p: 3, display: "flex", flexDirection: "column", gap: 2.5 }}>
            <Box
              sx={{
                px: 2,
                py: 1.5,
                borderRadius: "10px",
                bgcolor: "#F8FAFC",
                border: "1px solid #E2E8F0",
                display: "flex",
                alignItems: "center",
                gap: 1.25,
              }}
            >
              <Lock size={15} strokeWidth={1.6} color="#64748B" style={{ flexShrink: 0 }} />
              <Typography sx={{ fontSize: 12.5, color: "#475569", lineHeight: 1.45 }}>
                Managed by hospital admin. Hospital doctors see these fees as read-only and cannot modify them.
              </Typography>
            </Box>

            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: { xs: "1fr", sm: "repeat(3, minmax(0, 1fr))" },
                gap: 2,
              }}
            >
              {[
                { id: "doc-price-chat", key: "chat" as const, label: "Chat consultation", icon: MessageSquare },
                { id: "doc-price-voice", key: "voice" as const, label: "Voice call", icon: Phone },
                { id: "doc-price-video", key: "video" as const, label: "Video call", icon: Video },
              ].map((field) => {
                const FieldIcon = field.icon
                return (
                  <Box key={field.key} sx={{ display: "flex", flexDirection: "column", gap: 0.75 }}>
                    <Stack direction="row" spacing={0.75} sx={{ alignItems: "center" }}>
                      <FieldIcon size={14} strokeWidth={1.6} color="#64748B" />
                      <Typography component="label" htmlFor={field.id} sx={{ fontSize: 12.5, fontWeight: 500, color: "#334155" }}>
                        {field.label}
                      </Typography>
                    </Stack>
                    <TextField
                      id={field.id}
                      type="number"
                      size="small"
                      required
                      value={pricingForm[field.key]}
                      onChange={(e) => setPricingForm((p) => ({ ...p, [field.key]: e.target.value }))}
                      slotProps={{
                        htmlInput: { min: 0, step: 1 },
                        input: {
                          startAdornment: (
                            <InputAdornment position="start">
                              <Typography sx={{ fontSize: 13.5, fontWeight: 500, color: "#64748B" }}>₹</Typography>
                            </InputAdornment>
                          ),
                        },
                      }}
                      sx={{
                        "& .MuiOutlinedInput-root": {
                          borderRadius: "10px",
                          bgcolor: "#FFFFFF",
                          fontSize: 14,
                          fontVariantNumeric: "tabular-nums",
                          "& fieldset": { borderColor: "#E2E8F0" },
                          "&:hover fieldset": { borderColor: "#CBD5E1" },
                          "&.Mui-focused fieldset": { borderColor: "#2855FF", borderWidth: "1.5px" },
                        },
                      }}
                    />
                  </Box>
                )
              })}
            </Box>
          </DialogContent>

          <Divider sx={{ borderColor: "#EEF2F6" }} />

          <DialogActions sx={{ px: 3, py: 2, gap: 1 }}>
            <MuiButton
              type="button"
              variant="outlined"
              onClick={() => setIsPricingModalOpen(false)}
              sx={{
                height: 36,
                px: 2,
                borderRadius: "8px",
                textTransform: "none",
                fontSize: 13.5,
                fontWeight: 500,
                color: "#334155",
                borderColor: "#E2E8F0",
                "&:hover": { borderColor: "#CBD5E1", bgcolor: "#F8FAFC" },
              }}
            >
              Cancel
            </MuiButton>
            <MuiButton
              type="submit"
              variant="contained"
              disableElevation
              disabled={isSavingPricing}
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
              {isSavingPricing ? "Saving..." : "Save pricing"}
            </MuiButton>
          </DialogActions>
        </form>
      </Dialog>
    </div>
  )
}
