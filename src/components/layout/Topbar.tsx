"use client"

import { getSocket } from "@/lib/socketClient";

import { useState, useEffect, useRef, useMemo } from 'react';
import { AnimatePresence, motion, useReducedMotion } from "framer-motion"
import { Button } from "@/components/ui/button"
import MuiButton from "@mui/material/Button"
import Chip from "@mui/material/Chip"
import IconButton from "@mui/material/IconButton"
import { Bell, Search, User, LogOut, Check, CheckCheck, Clock, Trash2, ArrowUpRight, Stethoscope, Calendar, FileText, Pill, Compass, FolderHeart } from "lucide-react"
import { Input } from "@/components/ui/input"
import Avatar from "@mui/material/Avatar"
import Box from "@mui/material/Box"
import Divider from "@mui/material/Divider"
import Fade from "@mui/material/Fade"
import List from "@mui/material/List"
import ListItemButton from "@mui/material/ListItemButton"
import ListItemIcon from "@mui/material/ListItemIcon"
import ListItemText from "@mui/material/ListItemText"
import Paper from "@mui/material/Paper"
import Stack from "@mui/material/Stack"
import Typography from "@mui/material/Typography"

import Link from "next/link"
import { useRouter, usePathname } from "next/navigation"
import api from "@/lib/apiClient"
import { useAuth } from "@/context/AuthContext"

const ROLE_SEARCH_ROUTES = {
  patient: [
    { title: "Dashboard", subtitle: "Overview & vitals", route: "/patient/dashboard" },
    { title: "AI Symptom Checker", subtitle: "Triage symptoms", route: "/patient/symptom-checker" },
    { title: "Doctor Recommendation", subtitle: "Find specialists", route: "/patient/doctor-recommendation" },
    { title: "Appointments", subtitle: "Manage consultations", route: "/patient/appointments" },
    { title: "Notifications", subtitle: "Alerts & updates", route: "/patient/notifications" },
    { title: "Doctor Chat", subtitle: "Live consultation messages", route: "/patient/chat" },
    { title: "Health Reports", subtitle: "Approved clinical reports", route: "/patient/reports" },
    { title: "Prescription OCR", subtitle: "Scan paper prescriptions", route: "/patient/prescription-ocr" },
    { title: "Medicine Reminders", subtitle: "Daily dosage schedule", route: "/patient/reminders" },
    { title: "Health Records", subtitle: "Encrypted medical vault", route: "/patient/records" },
    { title: "Profile & Settings", subtitle: "Account & medical ID", route: "/patient/profile" },
    { title: "Support Tickets", subtitle: "Help & support", route: "/patient/support-tickets" },
    { title: "Emergency SOS", subtitle: "Urgent dispatch", route: "/patient/emergency" },
  ],
  doctor: [
    { title: "Dashboard", subtitle: "Doctor overview", route: "/doctor/dashboard" },
    { title: "Patient Queue", subtitle: "Incoming requests", route: "/doctor/patient-queue" },
    { title: "Emergency Scanner", subtitle: "Medical ID lookup", route: "/doctor/emergency-scan" },
    { title: "Chat with Patients", subtitle: "Live consultations", route: "/doctor/chat" },
    { title: "Report Verification", subtitle: "Review & approve drafts", route: "/doctor/report-verification" },
    { title: "Appointments", subtitle: "Consultation schedule", route: "/doctor/appointments" },
    { title: "Schedule", subtitle: "Availability & breaks", route: "/doctor/schedule" },
    { title: "Patients", subtitle: "Patient directory", route: "/doctor/patients" },
    { title: "Reports", subtitle: "Clinical reports", route: "/doctor/reports" },
    { title: "Earnings", subtitle: "Consultation payouts", route: "/doctor/earnings" },
    { title: "Settings", subtitle: "Profile & security", route: "/doctor/settings" },
  ],
  admin: [
    { title: "Hospital Dashboard", subtitle: "Facility overview", route: "/admin/dashboard" },
    { title: "Hospital Doctors", subtitle: "Manage clinicians", route: "/admin/doctors" },
    { title: "Appointments", subtitle: "Manage visits", route: "/admin/appointments" },
    { title: "Reports", subtitle: "Clinical reports", route: "/admin/reports" },
    { title: "Emergency Monitoring", subtitle: "Active SOS cases", route: "/admin/emergency-monitoring" },
    { title: "Hospital Ambulances", subtitle: "Fleet dispatch", route: "/admin/ambulances" },
    { title: "Audit Logs", subtitle: "Activity history", route: "/admin/audit-logs" },
  ],
  super_admin: [
    { title: "Admin Dashboard", subtitle: "Platform overview", route: "/super-admin/dashboard" },
    { title: "Doctor Verification", subtitle: "Approve registrations", route: "/super-admin/doctor-verification" },
    { title: "Manage Doctors", subtitle: "Global directory", route: "/super-admin/doctors" },
    { title: "Manage Hospitals", subtitle: "Hospital accounts", route: "/super-admin/admins" },
    { title: "Manage Patients", subtitle: "Patient directory", route: "/super-admin/patients" },
    { title: "Emergency Hub", subtitle: "Global SOS control", route: "/super-admin/emergency-control" },
    { title: "Platform Analytics", subtitle: "Usage metrics", route: "/super-admin/analytics" },
  ],
};

export function Topbar({ role: propsRole }) {
  const prefersReducedMotion = useReducedMotion()
  const router = useRouter()
  const pathname = usePathname()
  const { user, role, logout } = useAuth()
  const [notifications, setNotifications] = useState([])
  const [unreadCount, setUnreadCount] = useState(0)
  const [showNotifications, setShowNotifications] = useState(false)
  const [showBreakModal, setShowBreakModal] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")
  const [searchFocused, setSearchFocused] = useState(false)
  const [searchHighlight, setSearchHighlight] = useState(0)
  const [searchCategory, setSearchCategory] = useState<string>("All")
  const [searchPool, setSearchPool] = useState<Array<{ id: string; title: string; subtitle: string; category: string; route: string }>>([])
  const [searchLoaded, setSearchLoaded] = useState(false)
  const notificationRef = useRef(null)
  const searchRef = useRef<HTMLDivElement>(null)

  const activeRole = (role || propsRole || "patient") as keyof typeof ROLE_SEARCH_ROUTES;

  const loadSearchPool = async () => {
    if (searchLoaded || !user) return;
    setSearchLoaded(true);
    const items: Array<{ id: string; title: string; subtitle: string; category: string; route: string }> = [];
    try {
      if (activeRole === "patient") {
        const [docsRes, apptsRes, remsRes, repsRes] = await Promise.allSettled([
          api.get("/doctors"),
          api.get("/appointments/patient"),
          api.get("/medicines/patient"),
          api.get("/reports/patient"),
        ]);
        if (docsRes.status === "fulfilled" && docsRes.value.data?.success) {
          for (const d of docsRes.value.data.data || []) {
            items.push({
              id: `doc-${d._id}`,
              title: d.fullName || "Doctor",
              subtitle: d.specialization || "Verified Specialist",
              category: "Doctor",
              route: `/patient/doctor-recommendation?search=${encodeURIComponent(d.fullName || "")}`,
            });
          }
        }
        if (apptsRes.status === "fulfilled" && apptsRes.value.data?.success) {
          for (const a of apptsRes.value.data.data || []) {
            items.push({
              id: `appt-${a._id}`,
              title: a.doctor?.fullName ? `Visit with ${a.doctor.fullName}` : "Consultation",
              subtitle: `${new Date(a.date).toLocaleDateString()} • ${a.status || "Scheduled"}`,
              category: "Appointment",
              route: "/patient/appointments",
            });
          }
        }
        if (remsRes.status === "fulfilled" && remsRes.value.data?.success) {
          for (const m of remsRes.value.data.data || []) {
            items.push({
              id: `med-${m._id}`,
              title: m.medicineName || m.name || "Medicine",
              subtitle: `${m.dosage || ""} ${m.time || ""}`.trim() || "Reminder",
              category: "Reminder",
              route: "/patient/reminders",
            });
          }
        }
        if (repsRes.status === "fulfilled" && repsRes.value.data?.success) {
          for (const r of repsRes.value.data.data || []) {
            items.push({
              id: `rep-${r._id}`,
              title: r.diagnosis || "Clinical Report",
              subtitle: r.doctor?.fullName ? `By ${r.doctor.fullName}` : "Report",
              category: "Report",
              route: "/patient/reports",
            });
          }
        }
        const docsList = (user as any)?.documents || [];
        for (let i = 0; i < docsList.length; i++) {
          const doc = docsList[i];
          items.push({
            id: `rec-${doc._id || i}`,
            title: doc.title || doc.name || doc.fileName || "Medical Record",
            subtitle: doc.type || doc.category || "Health Record",
            category: "Record",
            route: "/patient/records",
          });
        }
      } else if (activeRole === "doctor") {
        const [apptsRes, repsRes] = await Promise.allSettled([
          api.get("/appointments/doctor"),
          api.get("/reports/doctor"),
        ]);
        if (apptsRes.status === "fulfilled" && apptsRes.value.data?.success) {
          for (const a of apptsRes.value.data.data || []) {
            items.push({
              id: `doc-appt-${a._id}`,
              title: a.patient?.fullName || "Patient Visit",
              subtitle: `${new Date(a.date).toLocaleDateString()} • ${a.status || ""}`,
              category: "Appointment",
              route: "/doctor/appointments",
            });
          }
        }
        if (repsRes.status === "fulfilled" && repsRes.value.data?.success) {
          for (const r of repsRes.value.data.data || []) {
            items.push({
              id: `doc-rep-${r._id}`,
              title: r.diagnosis || "Clinical Report",
              subtitle: r.patient?.fullName || "Report",
              category: "Report",
              route: "/doctor/reports",
            });
          }
        }
      }
    } catch {
      // keep route suggestions working even if network fetch fails
    }
    setSearchPool(items);
  };

  const suggestions = useMemo(() => {
    const routes = (ROLE_SEARCH_ROUTES[activeRole] || ROLE_SEARCH_ROUTES.patient).map((r) => ({
      id: `route-${r.route}`,
      title: r.title,
      subtitle: r.subtitle,
      category: "Page",
      route: r.route,
    }));
    const q = searchQuery.trim().toLowerCase();
    const combined = [...searchPool, ...routes];

    const byCategory =
      searchCategory === "All"
        ? combined
        : combined.filter((item) => item.category === searchCategory);

    if (!q) {
      if (activeRole === "patient" && searchCategory === "All" && searchPool.length > 0) {
        const picked: typeof combined = [];
        const cats = ["Appointment", "Doctor", "Record", "Report", "Reminder"];
        for (const c of cats) {
          picked.push(...searchPool.filter((i) => i.category === c).slice(0, 2));
        }
        const patientShortcuts = routes.filter((r) =>
          ["/patient/appointments", "/patient/doctor-recommendation", "/patient/records", "/patient/reports", "/patient/reminders"].includes(r.route)
        );
        const merged = [...picked, ...patientShortcuts];
        const seen = new Set<string>();
        return merged.filter((item) => {
          if (seen.has(item.id)) return false;
          seen.add(item.id);
          return true;
        }).slice(0, 7);
      }
      return byCategory.slice(0, 7);
    }

    return byCategory
      .filter(
        (item) =>
          item.title.toLowerCase().includes(q) ||
          item.subtitle.toLowerCase().includes(q) ||
          item.category.toLowerCase().includes(q)
      )
      .slice(0, 8);
  }, [activeRole, searchPool, searchQuery, searchCategory]);

  const handleSelectSuggestion = (route: string) => {
    setSearchFocused(false);
    setSearchQuery("");
    router.push(route);
  };

  useEffect(() => {
    if (!searchFocused && !showNotifications) return;
    const mainEl = document.querySelector("main") as HTMLElement | null;
    const prevBodyOverflow = document.body.style.overflow;
    const prevMainOverflow = mainEl?.style.overflowY ?? "";

    document.body.style.overflow = "hidden";
    if (mainEl) {
      mainEl.style.overflowY = "hidden";
    }

    return () => {
      document.body.style.overflow = prevBodyOverflow;
      if (mainEl) {
        mainEl.style.overflowY = prevMainOverflow;
      }
    };
  }, [searchFocused, showNotifications]);

  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 15000); // Poll every 15s

    // Click outside handler
    const handleClickOutside = (event) => {
      if (notificationRef.current && !notificationRef.current.contains(event.target)) {
        setShowNotifications(false);
      }
      if (searchRef.current && !searchRef.current.contains(event.target)) {
        setSearchFocused(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);

    // Socket.io setup for real-time notifications using pooled singleton
    const notificationRoom =
      role === 'patient' ? `patient_${user?._id}` :
      role === 'doctor' ? `doctor_${user?._id}` :
      (role === 'admin' || role === 'hospital_admin') ? 'admin_room' :
      role === 'super_admin' ? 'super_admin' : null;
    let socket = null;
    if (user && user._id && notificationRoom) {
      socket = getSocket();
      if (socket) {
        const handleNewNotification = (data) => {
          fetchNotifications();
        };

        const handleConnect = () => {
          socket.emit('joinRoom', notificationRoom);
        };

        socket.on('connect', handleConnect);
        socket.on('new_notification', handleNewNotification);

        if (socket.connected) {
          socket.emit('joinRoom', notificationRoom);
        }

        return () => {
          clearInterval(interval);
          document.removeEventListener("mousedown", handleClickOutside);
          socket.off('connect', handleConnect);
          socket.off('new_notification', handleNewNotification);
        };
      }
    }

    return () => {
      clearInterval(interval);
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [user, role]);

  const fetchNotifications = async () => {
    if (!user) return;
    try {
      const res = await api.get('/notifications')
      if (res.data?.success && Array.isArray(res.data.data)) {
        const sorted = res.data.data.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        setNotifications(sorted);
        const unread = sorted.filter(n => !n.isRead).length;
        setUnreadCount(unread);
      }
    } catch (err) {
      // Quietly ignore background network polling errors during reloads/sleep
    }
  }

  const markAsRead = async (id, route) => {
    try {
      await api.patch(`/notifications/${id}/read`)
      fetchNotifications()
      if (route) {
        setShowNotifications(false)
        router.push(route)
      }
    } catch (err) {
      console.error("Failed to mark as read")
    }
  }

  const markAllRead = async () => {
    try {
      await api.patch('/notifications/read-all');
      fetchNotifications();
    } catch (err) {
      console.error('Failed to mark all as read', err);
    }
  };
  const handleDelete = async (id) => {

    try {
      await api.delete(`/notifications/${id}`)
      fetchNotifications()
    } catch (err) {
      console.error('Failed to delete notification:', err)
    }
  }

  const handleSetBreak = async (duration) => {
    try {
      const res = await api.patch('/auth/profile', {
        onlineStatus: 'break',
        breakDuration: duration,
      })
      if (res.data.success) {
        const stored = JSON.parse(sessionStorage.getItem('user') || '{}')
        const base = stored.user || stored
        const updated = {
          ...base,
          onlineStatus: 'break',
          breakExpiresAt: res.data.data.breakExpiresAt,
        }
        sessionStorage.setItem('user', JSON.stringify(updated))
        window.dispatchEvent(new CustomEvent('profileUpdated'))
      }
    } catch (err) {
      console.error('Failed to set break:', err)
    } finally {
      setShowBreakModal(false)
    }
  }

const getTimeAgo = (date) => {
  const seconds = Math.floor((new Date().getTime() - new Date(date).getTime()) / 1000)
  if (seconds < 60) return "just now"
  const minutes = Math.floor(seconds / 60)
  if (minutes < 60) return `${minutes}m ago`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}h ago`
  return new Date(date).toLocaleDateString()
}

return (
  <header className="h-16 border-b border-[#E5E5E5] bg-[#FFFFFF]/90 backdrop-blur-md px-4 sm:px-8 flex items-center justify-between gap-4 sticky top-0 z-40">
    <div className="flex-1 max-w-md hidden sm:block" ref={searchRef}>
      <div className="relative">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#898D94] pointer-events-none" />
        <Input
          type="search"
          value={searchQuery}
          onFocus={() => {
            setSearchFocused(true);
            loadSearchPool();
          }}
          onChange={(e) => {
            setSearchQuery(e.target.value);
            setSearchHighlight(0);
            if (!searchFocused) setSearchFocused(true);
            loadSearchPool();
          }}
          onKeyDown={(e) => {
            if (!suggestions.length) return;
            if (e.key === "ArrowDown") {
              e.preventDefault();
              setSearchHighlight((prev) => (prev + 1) % suggestions.length);
            } else if (e.key === "ArrowUp") {
              e.preventDefault();
              setSearchHighlight((prev) => (prev - 1 + suggestions.length) % suggestions.length);
            } else if (e.key === "Enter") {
              e.preventDefault();
              const chosen = suggestions[searchHighlight] || suggestions[0];
              if (chosen) handleSelectSuggestion(chosen.route);
            } else if (e.key === "Escape") {
              setSearchFocused(false);
            }
          }}
          placeholder="Search records, appointments, or doctors..."
          className="pl-10 h-10 rounded-full bg-white border-[#E5E5E5] text-sm text-[#0B1D3A] placeholder:text-[#898D94] focus-visible:ring-[#2855FF]/25 focus-visible:border-[#2855FF]"
        />

        <Fade in={searchFocused} timeout={160} unmountOnExit>
          <Paper
            elevation={0}
            sx={{
              position: "absolute",
              left: 0,
              mt: 1,
              width: { xs: "100%", sm: 520 },
              maxWidth: "calc(100vw - 32px)",
              bgcolor: "#FFFFFF",
              border: "1px solid #E5E5E5",
              borderRadius: "16px",
              boxShadow: "0 20px 48px -16px rgba(11, 29, 58, 0.22)",
              overflow: "hidden",
              zIndex: 50,
            }}
          >
            <Box
              sx={{
                px: 2,
                pt: 1.5,
                pb: activeRole === "patient" ? 1.25 : 1.5,
                borderBottom: "1px solid #EEF3FA",
                bgcolor: "#FFFFFF",
              }}
            >
              <Stack direction="row" sx={{ alignItems: "center", justifyContent: "space-between", mb: activeRole === "patient" ? 1.25 : 0 }}>
                <Typography
                  sx={{
                    fontSize: "12px",
                    fontWeight: 500,
                    color: "#6b6b6b",
                    letterSpacing: "0.01em",
                  }}
                >
                  {searchQuery.trim() ? `Results for "${searchQuery.trim()}"` : "Quick search"}
                </Typography>
                <Typography sx={{ fontSize: "11px", fontWeight: 500, color: "#898D94", fontVariantNumeric: "tabular-nums" }}>
                  {suggestions.length} {suggestions.length === 1 ? "result" : "results"}
                </Typography>
              </Stack>

              {activeRole === "patient" && (
                <Stack
                  direction="row"
                  spacing={0.75}
                  sx={{
                    overflowX: "auto",
                    flexWrap: "nowrap",
                    pb: 0.25,
                    scrollbarWidth: "none",
                    "&::-webkit-scrollbar": { display: "none" },
                  }}
                >
                  {["All", "Appointment", "Doctor", "Record", "Report", "Reminder"].map((cat) => {
                    const active = searchCategory === cat;
                    return (
                      <Box
                        key={cat}
                        component="button"
                        type="button"
                        onClick={() => {
                          setSearchCategory(cat);
                          setSearchHighlight(0);
                        }}
                        sx={{
                          px: 1.25,
                          py: 0.625,
                          borderRadius: "8px",
                          fontSize: "12px",
                          fontWeight: 500,
                          whiteSpace: "nowrap",
                          flexShrink: 0,
                          cursor: "pointer",
                          border: "1px solid",
                          borderColor: active ? "#0B1D3A" : "#E6EEF8",
                          bgcolor: active ? "#0B1D3A" : "#FFFFFF",
                          color: active ? "#FFFFFF" : "#6b6b6b",
                          transition: "background-color 140ms ease, border-color 140ms ease, color 140ms ease",
                          "&:hover": {
                            borderColor: active ? "#0B1D3A" : "#2855FF",
                            color: active ? "#FFFFFF" : "#2855FF",
                          },
                        }}
                      >
                        {cat === "All" ? "All" : `${cat}s`}
                      </Box>
                    );
                  })}
                </Stack>
              )}
            </Box>

            {suggestions.length === 0 ? (
              <Box sx={{ py: 4, px: 3, textAlign: "center" }}>
                <Typography sx={{ fontSize: "13px", fontWeight: 500, color: "#0B1D3A", mb: 0.5 }}>
                  No matching results
                </Typography>
                <Typography sx={{ fontSize: "12px", color: "#6b6b6b" }}>
                  Try searching by doctor name, appointment, or report
                </Typography>
              </Box>
            ) : (
              <List
                disablePadding
                sx={{
                  maxHeight: 336,
                  overflowY: "auto",
                  overscrollBehavior: "contain",
                  p: 1,
                  scrollbarWidth: "thin",
                  scrollbarColor: "#E5E5E5 transparent",
                }}
              >
                {suggestions.map((item, idx) => {
                  const isHighlighted = idx === searchHighlight;
                  const CategoryIcon =
                    item.category === "Doctor"
                      ? Stethoscope
                      : item.category === "Appointment"
                        ? Calendar
                        : item.category === "Reminder"
                          ? Pill
                          : item.category === "Record"
                            ? FolderHeart
                            : item.category === "Report"
                              ? FileText
                              : Compass;

                  const initials = item.title
                    .replace(/^Dr\.\s*/i, "")
                    .split(" ")
                    .filter(Boolean)
                    .slice(0, 2)
                    .map((w) => w[0]?.toUpperCase())
                    .join("");

                  return (
                    <ListItemButton
                      key={item.id}
                      onMouseEnter={() => setSearchHighlight(idx)}
                      onClick={() => handleSelectSuggestion(item.route)}
                      selected={isHighlighted}
                      sx={{
                        borderRadius: "10px",
                        px: 1.5,
                        py: 1,
                        mb: 0.25,
                        gap: 1.5,
                        transition: "background-color 120ms ease",
                        "&.Mui-selected": {
                          bgcolor: "#F2F6FF",
                        },
                        "&.Mui-selected:hover": {
                          bgcolor: "#ECF2FF",
                        },
                        "&:hover": {
                          bgcolor: "#FFFFFF",
                        },
                      }}
                    >
                      <ListItemIcon sx={{ minWidth: 36 }}>
                        {item.category === "Doctor" ? (
                          <Avatar
                            sx={{
                              width: 34,
                              height: 34,
                              fontSize: "12px",
                              fontWeight: 600,
                              bgcolor: isHighlighted ? "#2855FF" : "#ececec",
                              color: isHighlighted ? "#FFFFFF" : "#2855FF",
                              transition: "background-color 140ms ease, color 140ms ease",
                            }}
                          >
                            {initials || "DR"}
                          </Avatar>
                        ) : (
                          <Box
                            sx={{
                              width: 34,
                              height: 34,
                              borderRadius: "9px",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              bgcolor: isHighlighted ? "#ececec" : "#F4F7FC",
                              color: isHighlighted ? "#2855FF" : "#6b6b6b",
                              transition: "background-color 140ms ease, color 140ms ease",
                            }}
                          >
                            <CategoryIcon size={16} strokeWidth={1.6} />
                          </Box>
                        )}
                      </ListItemIcon>

                      <ListItemText
                        primary={item.title}
                        secondary={item.subtitle}
                        slotProps={{
                          primary: {
                            noWrap: true,
                            sx: {
                              fontSize: "13px",
                              fontWeight: 500,
                              color: "#0B1D3A",
                            },
                          },
                          secondary: {
                            noWrap: true,
                            sx: {
                              fontSize: "12px",
                              color: "#6b6b6b",
                            },
                          },
                        }}
                        sx={{ my: 0 }}
                      />

                      <Stack direction="row" spacing={1} sx={{ alignItems: "center", flexShrink: 0 }}>
                        <Typography
                          sx={{
                            fontSize: "11px",
                            fontWeight: 500,
                            color: isHighlighted ? "#2855FF" : "#898D94",
                          }}
                        >
                          {item.category}
                        </Typography>
                        <ArrowUpRight
                          size={14}
                          strokeWidth={1.75}
                          style={{
                            color: isHighlighted ? "#2855FF" : "#9AA7BD",
                            transform: isHighlighted ? "translate(1px, -1px)" : "none",
                            transition: "transform 140ms ease, color 140ms ease",
                          }}
                        />
                      </Stack>
                    </ListItemButton>
                  );
                })}
              </List>
            )}

            <Divider sx={{ borderColor: "#EEF3FA" }} />
            <Stack
              direction="row"
              sx={{ px: 2, py: 1, bgcolor: "#FFFFFF", alignItems: "center", justifyContent: "space-between" }}
            >
              <Stack direction="row" spacing={1.5} sx={{ alignItems: "center" }}>
                <Stack direction="row" spacing={0.5} sx={{ alignItems: "center" }}>
                  <Box
                    component="kbd"
                    sx={{
                      px: 0.75,
                      py: 0.25,
                      fontSize: "10px",
                      fontWeight: 600,
                      color: "#6b6b6b",
                      bgcolor: "#FFFFFF",
                      border: "1px solid #E5E5E5",
                      borderRadius: "5px",
                      lineHeight: 1.2,
                    }}
                  >
                    ↑↓
                  </Box>
                  <Typography sx={{ fontSize: "11px", color: "#6b6b6b" }}>Navigate</Typography>
                </Stack>
                <Stack direction="row" spacing={0.5} sx={{ alignItems: "center" }}>
                  <Box
                    component="kbd"
                    sx={{
                      px: 0.75,
                      py: 0.25,
                      fontSize: "10px",
                      fontWeight: 600,
                      color: "#6b6b6b",
                      bgcolor: "#FFFFFF",
                      border: "1px solid #E5E5E5",
                      borderRadius: "5px",
                      lineHeight: 1.2,
                    }}
                  >
                    ↵
                  </Box>
                  <Typography sx={{ fontSize: "11px", color: "#6b6b6b" }}>Open</Typography>
                </Stack>
              </Stack>
              <Stack direction="row" spacing={0.5} sx={{ alignItems: "center" }}>
                <Box
                  component="kbd"
                  sx={{
                    px: 0.75,
                    py: 0.25,
                    fontSize: "10px",
                    fontWeight: 600,
                    color: "#6b6b6b",
                    bgcolor: "#FFFFFF",
                    border: "1px solid #E5E5E5",
                    borderRadius: "5px",
                    lineHeight: 1.2,
                  }}
                >
                  Esc
                </Box>
                <Typography sx={{ fontSize: "11px", color: "#6b6b6b" }}>Close</Typography>
              </Stack>
            </Stack>
          </Paper>
        </Fade>
      </div>
    </div>

    <div className="flex-1 sm:hidden ml-10"></div>

    <div className="flex items-center gap-2.5 sm:gap-3">
      {/* Notifications Dropdown Container */}
      <div className="relative" ref={notificationRef}>
        <button
          onClick={() => setShowNotifications(!showNotifications)}
          className={`relative inline-flex items-center gap-2 h-9 px-3.5 rounded-full border text-xs font-medium transition-all cursor-pointer ${
            showNotifications
              ? "bg-[#f5f5f5] border-[#2855FF] text-[#1E44D9]"
              : "bg-white border-[#E5E5E5] text-[#0B1D3A] hover:border-[#2855FF]"
          }`}
        >
          <Bell className="h-3.5 w-3.5" />
          <span className="hidden sm:inline tabular-nums">
            {unreadCount} {unreadCount === 1 ? "Alert" : "Alerts"}
          </span>
          {unreadCount > 0 && (
            <span className="h-2 w-2 rounded-full bg-[#2855FF]" />
          )}
        </button>

        <AnimatePresence>
          {showNotifications && (
            <motion.div
              initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -8, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -6, scale: 0.98 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              style={{ transformOrigin: "top right" }}
              className="fixed inset-x-3 top-[68px] sm:inset-x-auto sm:top-auto sm:absolute sm:right-0 sm:mt-2 w-auto sm:w-[390px] z-50"
            >
              <Paper
                elevation={0}
                sx={{
                  borderRadius: "16px",
                  border: "1px solid #E2E8F0",
                  bgcolor: "#FFFFFF",
                  boxShadow: "0 20px 44px -16px rgba(11, 29, 58, 0.16)",
                  overflow: "hidden",
                }}
              >
                <Stack
                  direction="row"
                  sx={{
                    px: 2.25,
                    py: 1.75,
                    alignItems: "center",
                    justifyContent: "space-between",
                    bgcolor: "#F8FAFC",
                    borderBottom: "1px solid #EEF2F6",
                  }}
                >
                  <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
                    <Typography sx={{ fontSize: 14.5, fontWeight: 600, color: "#0B1D3A", letterSpacing: "-0.01em" }}>
                      Notifications
                    </Typography>
                    {unreadCount > 0 && (
                      <Chip
                        label={`${unreadCount} new`}
                        size="small"
                        sx={{
                          height: 20,
                          fontSize: 11,
                          fontWeight: 600,
                          bgcolor: "#EFF4FF",
                          color: "#1E44D9",
                          borderRadius: "999px",
                          "& .MuiChip-label": { px: 1 },
                        }}
                      />
                    )}
                  </Stack>

                  {unreadCount > 0 && (
                    <MuiButton
                      size="small"
                      onClick={markAllRead}
                      startIcon={<CheckCheck size={14} strokeWidth={1.75} />}
                      sx={{
                        textTransform: "none",
                        fontSize: 12,
                        fontWeight: 500,
                        color: "#2855FF",
                        borderRadius: "8px",
                        px: 1,
                        py: 0.4,
                        minWidth: "auto",
                        "&:hover": { bgcolor: "#EFF4FF" },
                      }}
                    >
                      Mark all read
                    </MuiButton>
                  )}
                </Stack>

                <Box className="max-h-[50dvh] sm:max-h-[400px] overflow-y-auto overscroll-contain">
                  {notifications.length === 0 ? (
                    <Box sx={{ py: 6, px: 3, textAlign: "center" }}>
                      <Box
                        sx={{
                          width: 44,
                          height: 44,
                          borderRadius: "12px",
                          bgcolor: "#F1F5F9",
                          color: "#94A3B8",
                          display: "inline-flex",
                          alignItems: "center",
                          justifyContent: "center",
                          mb: 1.5,
                        }}
                      >
                        <Bell size={20} strokeWidth={1.6} />
                      </Box>
                      <Typography sx={{ fontSize: 13.5, fontWeight: 500, color: "#64748B" }}>
                        No notifications yet
                      </Typography>
                    </Box>
                  ) : (
                    <List disablePadding>
                      {notifications.map((notif, idx) => {
                        const isEmergency = /sos|emergency|critical/i.test(notif.title || "")
                        return (
                          <ListItemButton
                            key={notif._id}
                            onClick={() => markAsRead(notif._id, notif.route)}
                            sx={{
                              alignItems: "flex-start",
                              gap: 1.5,
                              px: 2.25,
                              py: 1.75,
                              bgcolor: !notif.isRead ? "#F8FAFF" : "#FFFFFF",
                              borderBottom: idx < notifications.length - 1 ? "1px solid #F1F5F9" : "none",
                              transition: "background-color 150ms ease",
                              "&:hover": { bgcolor: !notif.isRead ? "#F1F5FF" : "#F8FAFC" },
                            }}
                          >
                            <Box
                              sx={{
                                width: 34,
                                height: 34,
                                borderRadius: "10px",
                                flexShrink: 0,
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                mt: 0.25,
                                bgcolor: isEmergency
                                  ? "#FEF2F2"
                                  : !notif.isRead
                                  ? "#EFF4FF"
                                  : "#F1F5F9",
                                color: isEmergency
                                  ? "#DC2626"
                                  : !notif.isRead
                                  ? "#2855FF"
                                  : "#64748B",
                              }}
                            >
                              <Bell size={16} strokeWidth={1.7} />
                            </Box>

                            <Box sx={{ flex: 1, minWidth: 0 }}>
                              <Stack direction="row" spacing={1} sx={{ alignItems: "center", justifyContent: "space-between", mb: 0.35 }}>
                                <Typography
                                  noWrap
                                  sx={{
                                    fontSize: 13.5,
                                    fontWeight: !notif.isRead ? 600 : 500,
                                    color: !notif.isRead ? "#0B1D3A" : "#475569",
                                  }}
                                >
                                  {notif.title}
                                </Typography>
                                {!notif.isRead && (
                                  <Box
                                    sx={{
                                      width: 7,
                                      height: 7,
                                      borderRadius: "9999px",
                                      bgcolor: isEmergency ? "#EF4444" : "#2855FF",
                                      flexShrink: 0,
                                    }}
                                  />
                                )}
                              </Stack>

                              <Typography
                                sx={{
                                  fontSize: 12.5,
                                  color: "#64748B",
                                  lineHeight: 1.45,
                                  display: "-webkit-box",
                                  WebkitLineClamp: 2,
                                  WebkitBoxOrient: "vertical",
                                  overflow: "hidden",
                                  mb: 1,
                                }}
                              >
                                {notif.message}
                              </Typography>

                              <Stack direction="row" sx={{ alignItems: "center", justifyContent: "space-between" }}>
                                <Stack direction="row" spacing={0.6} sx={{ alignItems: "center", color: "#94A3B8" }}>
                                  <Clock size={12} strokeWidth={1.6} />
                                  <Typography sx={{ fontSize: 11, fontVariantNumeric: "tabular-nums", color: "#94A3B8" }}>
                                    {getTimeAgo(notif.createdAt)}
                                  </Typography>
                                </Stack>

                                <IconButton
                                  size="small"
                                  aria-label="Delete notification"
                                  onClick={(e) => {
                                    e.stopPropagation()
                                    handleDelete(notif._id)
                                  }}
                                  sx={{
                                    width: 26,
                                    height: 26,
                                    borderRadius: "6px",
                                    color: "#94A3B8",
                                    "&:hover": { color: "#EF4444", bgcolor: "#FEF2F2" },
                                  }}
                                >
                                  <Trash2 size={13} strokeWidth={1.6} />
                                </IconButton>
                              </Stack>
                            </Box>
                          </ListItemButton>
                        )
                      })}
                    </List>
                  )}
                </Box>
              </Paper>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="h-8 w-px bg-slate-200 mx-2 hidden sm:block" />

      <div className="flex items-center gap-3">
        {role === 'doctor' && (
          <div className="mr-2">
            <div
              className="text-xs font-bold rounded-full px-3 py-1.5 border select-none transition-all duration-300 inline-flex items-center gap-1.5"
              style={{
                color: (user?.onlineStatus === 'available' || !user?.onlineStatus) ? '#2855FF' : user?.onlineStatus === 'busy' ? '#b91c1c' : '#c2410c',
                borderColor: (user?.onlineStatus === 'available' || !user?.onlineStatus) ? '#BFDBFE' : user?.onlineStatus === 'busy' ? '#fecaca' : '#fed7aa',
                backgroundColor: (user?.onlineStatus === 'available' || !user?.onlineStatus) ? '#EFF6FF' : user?.onlineStatus === 'busy' ? '#fef2f2' : '#fff7ed'
              }}
            >
              {(() => {
                const formatTime12 = (t) => {
                  if (!t) return '';
                  const [h, m] = t.split(':');
                  const hours = parseInt(h, 10);
                  const ampm = hours >= 12 ? 'PM' : 'AM';
                  const formattedHours = (hours % 12 || 12).toString().padStart(2, '0');
                  return `${formattedHours}:${m} ${ampm}`;
                };
                return user?.onlineStatus === 'busy'
                  ? '🔴 Busy (In Chat)'
                  : user?.onlineStatus === 'break'
                    ? user?.breakExpiresAt
                      ? `🟠 On Break (until ${new Date(user.breakExpiresAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })})`
                      : user?.dailyBreak?.enabled
                        ? `🟠 Scheduled Break (${formatTime12(user.dailyBreak.startTime)} - ${formatTime12(user.dailyBreak.endTime)})`
                        : '🟠 On Break'
                    : (
                      <>
                        <span className="h-2 w-2 rounded-full bg-[#2855FF] shrink-0" />
                        <span>Active</span>
                      </>
                    );
              })()}
            </div>
          </div>
        )}
        <div className="text-right hidden sm:block">
          <p className="text-sm font-medium text-slate-900 leading-none">{user?.fullName || user?.name || "User"}</p>
          <p className="text-xs text-slate-500 mt-1">{role ? role.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()) : ''}</p>
        </div>
        <button
          type="button"
          onClick={() =>
            router.push(
              role === "patient"
                ? "/patient/profile"
                : role === "doctor"
                  ? "/doctor/settings"
                  : role === "admin"
                    ? "/admin/settings"
                    : "/super-admin/settings"
            )
          }
          aria-label="Go to settings"
          title="Settings"
          className="h-9 w-9 rounded-full bg-blue-100 flex items-center justify-center overflow-hidden border border-slate-200 shadow-sm hover:border-[#2855FF] hover:ring-2 hover:ring-[#2855FF]/15 transition-all cursor-pointer active:scale-95"
        >
          {user?.avatar ? (
            <img
              src={user.avatar.startsWith("http") ? user.avatar : `${process.env.NEXT_PUBLIC_API_URL?.replace("/api", "") || "http://localhost:5000"}/uploads/${user.avatar}`}
              alt={user.fullName || user.name}
              className="h-full w-full object-cover"
            />
          ) : (
            <User className="h-5 w-5 text-[#0B1D3A]" />
          )}
        </button>
        <button
          onClick={logout}
          className="p-2 text-red-500 hover:text-red-600 hover:bg-red-50 transition-colors rounded-full"
          title="Logout"
        >
          <LogOut className="h-5 w-5" />
        </button>
      </div>
    </div>

    {/* Break Duration Modal */}
    {showBreakModal && (
      <div className="fixed inset-0 z-9999 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
        <div className="bg-white rounded-3xl p-6 w-full max-w-sm shadow-2xl border border-slate-100 flex flex-col gap-6 transform scale-100 transition-all duration-300">
          <div className="text-center space-y-2">
            <div className="h-12 w-12 mx-auto rounded-2xl bg-orange-50 flex items-center justify-center text-orange-500 mb-2">
              <Clock className="h-6 w-6 animate-pulse" />
            </div>
            <h3 className="text-xl font-bold text-slate-800">Set Break Duration</h3>
            <p className="text-sm text-slate-500">How long will you be away? Your status will automatically reset to Available after the break ends.</p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {[
              { label: '15 Mins', value: '15' },
              { label: '30 Mins', value: '30' },
              { label: '1 Hour', value: '60' },
              { label: '2 Hours', value: '120' }
            ].map((opt) => (
              <button
                key={opt.value}
                onClick={() => handleSetBreak(opt.value)}
                className="py-3 px-4 rounded-xl border border-slate-200 hover:border-orange-500 hover:bg-orange-50/30 text-slate-700 font-semibold text-sm transition-all duration-200"
              >
                {opt.label}
              </button>
            ))}
          </div>

          <button
            onClick={() => handleSetBreak('indefinite')}
            className="py-3 px-4 rounded-xl border border-dashed border-slate-300 hover:border-slate-400 hover:bg-slate-50 text-slate-600 font-semibold text-sm transition-all duration-200 animate-pulse"
          >
            Indefinite (Until manually changed)
          </button>

          <div className="flex gap-3 justify-end border-t pt-4">
            <button
              onClick={() => setShowBreakModal(false)}
              className="px-4 py-2 text-sm font-semibold text-slate-500 hover:text-slate-700 hover:bg-slate-50 rounded-lg transition-all duration-200"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    )}
  </header>
)
}

