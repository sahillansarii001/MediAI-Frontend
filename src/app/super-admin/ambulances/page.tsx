"use client"

import { useState, useEffect, useRef } from "react"
import { Input, Label } from "@/components/ui/input"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Modal } from "@/components/ui/modal"
import { Ambulance, Search, Phone, CreditCard, Car, User, Shield, Sun, Moon, Clock, Plus, Pencil, Trash2, ChevronLeft, ChevronRight } from "lucide-react"
import api from "@/lib/apiClient"
import { toast } from "react-hot-toast"
import { getSocket } from "@/lib/socketClient"

const STATUS_CONFIG = {
  available:   { label: "Available",   color: "bg-blue-100 text-[#0B1D3A] border-[rgba(11, 29, 58,0.12)]" },
  on_duty:     { label: "On Duty",     color: "bg-amber-100 text-amber-700 border-amber-200" },
  maintenance: { label: "Maintenance", color: "bg-red-100 text-red-700 border-red-200" },
}

const SHIFT_CONFIG = {
  morning: { label: "Morning Shift", icon: Sun,   color: "bg-yellow-100 text-yellow-700 border-yellow-200" },
  night:   { label: "Night Shift",   icon: Moon,  color: "bg-indigo-100 text-indigo-700 border-indigo-200" },
  both:    { label: "Both Shifts",   icon: Clock, color: "bg-slate-100 text-slate-600 border-slate-200" },
}

const emptyForm = {
  numberPlate: "",
  driverName: "",
  phoneNumber: "",
  drivingLicense: "",
  status: "available",
  shift: "morning",
}

export default function SuperAdminAmbulancesPage() {
  const [ambulances, setAmbulances] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")
  const [modalOpen, setModalOpen] = useState(false)
  const [editTarget, setEditTarget] = useState(null)
  const [form, setForm] = useState(emptyForm)
  const [submitting, setSubmitting] = useState(false)
  const socketRef = useRef(null)

  const fetchAmbulances = async () => {
    try {
      const res = await api.get("/ambulances")
      if (res.data.success) setAmbulances(res.data.data)
    } catch {
      toast.error("Failed to load ambulance data")
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchAmbulances()

    const socket = getSocket()
    socketRef.current = socket

    const handleConnect = () => socket.emit("joinRoom", "super_admin")
    if (socket.connected) handleConnect()
    socket.on("connect", handleConnect)

    const handleAdded = (newAmb) => {
      setAmbulances(prev => prev.find(a => a._id === newAmb._id) ? prev : [newAmb, ...prev])
      toast.success(`🚑 New ambulance registered: ${newAmb.numberPlate}`)
    }
    const handleUpdated = (updated) => {
      setAmbulances(prev => prev.map(a => a._id === updated._id ? updated : a))
    }
    const handleDeleted = (id) => {
      setAmbulances(prev => prev.filter(a => a._id !== id))
    }

    socket.on("ambulance_added", handleAdded)
    socket.on("ambulance_updated", handleUpdated)
    socket.on("ambulance_deleted", handleDeleted)

    return () => {
      socket.off("connect", handleConnect)
      socket.off("ambulance_added", handleAdded)
      socket.off("ambulance_updated", handleUpdated)
      socket.off("ambulance_deleted", handleDeleted)
    }
  }, [])

  const openAdd = () => {
    setEditTarget(null)
    setForm(emptyForm)
    setModalOpen(true)
  }

  const openEdit = (amb) => {
    setEditTarget(amb)
    setForm({
      numberPlate: amb.numberPlate,
      driverName: amb.driverName,
      phoneNumber: amb.phoneNumber,
      drivingLicense: amb.drivingLicense,
      status: amb.status,
      shift: amb.shift || "morning",
    })
    setModalOpen(true)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.numberPlate || !form.driverName || !form.phoneNumber || !form.drivingLicense) {
      toast.error("All fields are required")
      return
    }
    setSubmitting(true)
    try {
      if (editTarget) {
        const res = await api.put(`/ambulances/${editTarget._id}`, form)
        if (res.data.success) toast.success("Ambulance updated")
      } else {
        const res = await api.post("/ambulances", form)
        if (res.data.success) toast.success("Ambulance registered")
      }
      setModalOpen(false)
      fetchAmbulances()
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to save ambulance")
    } finally {
      setSubmitting(false)
    }
  }

  const handleDelete = async (amb) => {
    if (!confirm(`Are you sure you want to delete ambulance ${amb.numberPlate}?`)) return
    try {
      const res = await api.delete(`/ambulances/${amb._id}`)
      if (res.data.success) {
        toast.success("Ambulance deleted")
        setAmbulances(prev => prev.filter(a => a._id !== amb._id))
      }
    } catch {
      toast.error("Failed to delete ambulance")
    }
  }

  const filtered = ambulances.filter(a =>
    (a.driverName && a.driverName.toLowerCase().includes(searchQuery.toLowerCase())) ||
    (a.numberPlate && a.numberPlate.toLowerCase().includes(searchQuery.toLowerCase()))
  )

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = 6

  const totalPages = Math.ceil(filtered.length / itemsPerPage)
  const startIndex = (currentPage - 1) * itemsPerPage
  const paginatedAmbulances = filtered.slice(startIndex, startIndex + itemsPerPage)

  const handleNextPage = () => { if (currentPage < totalPages) setCurrentPage(p => p + 1) }
  const handlePrevPage = () => { if (currentPage > 1) setCurrentPage(p => p - 1) }

  useEffect(() => {
    setCurrentPage(1)
  }, [searchQuery])

  const stats = {
    total: ambulances.length,
    available: ambulances.filter(a => a.status === "available").length,
    on_duty: ambulances.filter(a => a.status === "on_duty").length,
    maintenance: ambulances.filter(a => a.status === "maintenance").length,
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Ambulance Fleet Management</h1>
          <p className="text-slate-500 mt-1 text-sm">Full administrative dispatch and fleet management across all emergency zones.</p>
        </div>
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0B1D3A] bg-[#f5f5f5] border border-[rgba(11, 29, 58,0.12)] px-3 py-1.5 rounded-full">
            <span className="w-2 h-2 bg-[#f5f5f5]0 rounded-full animate-pulse" />
            Live Updates
          </span>
          <Button onClick={openAdd} className="bg-indigo-600 hover:bg-indigo-700 text-white shadow-xs">
            <Plus className="w-4 h-4 mr-2" /> Register Ambulance
          </Button>
        </div>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Total Fleet",  value: stats.total,       color: "bg-indigo-50 text-indigo-600",  ring: "border-indigo-100"  },
          { label: "Available",    value: stats.available,   color: "bg-[#f5f5f5] text-[#0B1D3A]", ring: "border-blue-100" },
          { label: "On Duty",      value: stats.on_duty,     color: "bg-amber-50 text-amber-600",    ring: "border-amber-100"   },
          { label: "Maintenance",  value: stats.maintenance, color: "bg-red-50 text-red-600",        ring: "border-red-100"     },
        ].map(stat => (
          <div key={stat.label} className={`rounded-xl border ${stat.ring} p-5 bg-white flex items-center gap-4 shadow-sm`}>
            <div className={`p-3 rounded-xl ${stat.color}`}>
              <Ambulance className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs text-slate-400 font-medium mb-0.5">{stat.label}</p>
              <p className="text-3xl font-extrabold text-slate-900 leading-none">{stat.value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Search */}
      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
        <Input
          placeholder="Search by driver name or plate..."
          className="pl-9 bg-white border-slate-200 text-slate-900"
          value={searchQuery}
          onChange={e => setSearchQuery(e.target.value)}
        />
      </div>

      {/* Ambulance Cards Grid */}
      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-24 gap-3 text-slate-400">
          <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-sm font-medium">Loading fleet data...</p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 gap-3 text-slate-400">
          <Ambulance className="w-14 h-14 text-slate-200" />
          <p className="text-base font-semibold text-slate-700">No ambulances found</p>
          <p className="text-sm">Click Register Ambulance to add a unit to the fleet.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {paginatedAmbulances.map(amb => {
            const statusCfg = STATUS_CONFIG[amb.status] || STATUS_CONFIG.available
            const shiftCfg  = SHIFT_CONFIG[amb.shift || "morning"]
            const ShiftIcon = shiftCfg.icon

            return (
              <Card key={amb._id} className="border-slate-200 shadow-sm hover:shadow-md transition-shadow overflow-hidden">
                <div className="h-1.5 bg-linear-to-r from-blue-500 to-indigo-500" />

                <CardContent className="p-5 space-y-4">
                  {/* Number plate + badges */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <div className="p-2 bg-slate-100 rounded-lg">
                        <Car className="w-5 h-5 text-slate-600" />
                      </div>
                      <span className="font-mono font-bold text-slate-900 text-base tracking-wide">
                        {amb.numberPlate}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-1.5 justify-end">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${statusCfg.color}`}>
                        {statusCfg.label}
                      </span>
                      <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${shiftCfg.color}`}>
                        <ShiftIcon className="w-3 h-3" />
                        {shiftCfg.label}
                      </span>
                    </div>
                  </div>

                  <div className="border-t border-slate-100" />

                  {/* Driver details */}
                  <div className="space-y-2.5">
                    <div className="flex items-center gap-3">
                      <User className="w-4 h-4 text-slate-400 shrink-0" />
                      <div>
                        <p className="text-[10px] text-slate-400 uppercase tracking-wide font-semibold">Driver</p>
                        <p className="text-sm font-semibold text-slate-800">{amb.driverName}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <Phone className="w-4 h-4 text-slate-400 shrink-0" />
                      <div>
                        <p className="text-[10px] text-slate-400 uppercase tracking-wide font-semibold">Phone</p>
                        <p className="text-sm font-medium text-slate-700">{amb.phoneNumber}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <CreditCard className="w-4 h-4 text-slate-400 shrink-0" />
                      <div>
                        <p className="text-[10px] text-slate-400 uppercase tracking-wide font-semibold">Driving License</p>
                        <p className="text-sm font-mono text-slate-700">{amb.drivingLicense}</p>
                      </div>
                    </div>
                  </div>

                  <div className="border-t border-slate-100" />

                  {/* Footer: Added by + Action buttons */}
                  <div className="flex items-center justify-between text-xs text-slate-400 pt-1">
                    <div className="flex items-center gap-1.5">
                      <Shield className="w-3.5 h-3.5 text-indigo-500" />
                      <span>
                        {amb.addedBy?.fullName
                          ? <span className="font-medium text-slate-600">{amb.addedBy.fullName}</span>
                          : "Central Admin"}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => openEdit(amb)}
                        className="text-indigo-600 hover:text-indigo-800 font-semibold p-1 hover:bg-indigo-50 rounded"
                        title="Edit Ambulance"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(amb)}
                        className="text-red-500 hover:text-red-700 font-semibold p-1 hover:bg-red-50 rounded"
                        title="Delete Ambulance"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}

      {/* Pagination Controls */}
      {filtered.length > 0 && (
        <div className="flex items-center justify-between px-4 py-3 border-t border-slate-200 mt-8 bg-white rounded-xl shadow-sm">
          <div className="text-sm text-slate-500">
            Showing <span className="font-medium">{startIndex + 1}</span> to <span className="font-medium">{Math.min(startIndex + itemsPerPage, filtered.length)}</span> of <span className="font-medium">{filtered.length}</span> entries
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
      )}

      {/* Add / Edit Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editTarget ? "Edit Ambulance" : "Register New Ambulance"}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Vehicle Number Plate</Label>
              <Input
                required
                placeholder="e.g. DL-01-AB-1234"
                value={form.numberPlate}
                onChange={e => setForm({...form, numberPlate: e.target.value.toUpperCase()})}
              />
            </div>
            <div className="space-y-2">
              <Label>Driver Full Name</Label>
              <Input
                required
                placeholder="Driver Name"
                value={form.driverName}
                onChange={e => setForm({...form, driverName: e.target.value})}
              />
            </div>
            <div className="space-y-2">
              <Label>Driver Phone Number</Label>
              <Input
                required
                placeholder="+91 XXXXX XXXXX"
                value={form.phoneNumber}
                onChange={e => setForm({...form, phoneNumber: e.target.value})}
              />
            </div>
            <div className="space-y-2">
              <Label>Driving License Number</Label>
              <Input
                required
                placeholder="DL-XXXX-XXXX"
                value={form.drivingLicense}
                onChange={e => setForm({...form, drivingLicense: e.target.value})}
              />
            </div>
            <div className="space-y-2">
              <Label>Operational Shift</Label>
              <select
                className="h-10 w-full rounded-md border border-slate-200 px-3 py-2 text-sm bg-white"
                value={form.shift}
                onChange={e => setForm({...form, shift: e.target.value})}
              >
                <option value="morning">Morning Shift (08:00 - 20:00)</option>
                <option value="night">Night Shift (20:00 - 08:00)</option>
                <option value="both">24/7 Both Shifts</option>
              </select>
            </div>
            <div className="space-y-2">
              <Label>Fleet Status</Label>
              <select
                className="h-10 w-full rounded-md border border-slate-200 px-3 py-2 text-sm bg-white"
                value={form.status}
                onChange={e => setForm({...form, status: e.target.value})}
              >
                <option value="available">Available</option>
                <option value="on_duty">On Duty</option>
                <option value="maintenance">Maintenance</option>
              </select>
            </div>
          </div>
          <div className="pt-4 flex justify-end gap-2 border-t border-slate-100">
            <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit" disabled={submitting} className="bg-indigo-600 hover:bg-indigo-700 text-white">
              {submitting ? "Saving..." : (editTarget ? "Update Ambulance" : "Register Ambulance")}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
