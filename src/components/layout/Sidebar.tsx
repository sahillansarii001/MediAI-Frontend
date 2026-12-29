"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { useState } from "react"
import { motion } from "framer-motion"
import Logo from "@/components/shared/Logo"
import {
  Activity,
  ChevronLeft,
  ChevronRight,
  Menu,
  LayoutDashboard,
  Stethoscope,
  Calendar,
  MessageSquare,
  FileText,
  ScanLine,
  Bell,
  FolderHeart,
  Settings,
  AlertTriangle,
  Users,
  Brain,
  CheckSquare,
  Clock,
  DollarSign,
  ShieldCheck,
  FileSpreadsheet,
  Megaphone,
  LifeBuoy,
  FileClock,
  Truck,
  BriefcaseMedical
} from "lucide-react"


export function Sidebar({ role }) {
  const pathname = usePathname()
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)

  const links = {
    patient: [
      { name: "Dashboard", href: "/patient/dashboard", icon: LayoutDashboard },
      { name: "AI Symptom Checker", href: "/patient/symptom-checker", icon: Activity },
      { name: "Doctor Recommendation", href: "/patient/doctor-recommendation", icon: Stethoscope },
      { name: "Appointments", href: "/patient/appointments", icon: Calendar },
      { name: "Notifications", href: "/patient/notifications", icon: Bell },
      { name: "Doctor Chat", href: "/patient/chat", icon: MessageSquare },
      { name: "Health Reports", href: "/patient/reports", icon: FileText },
      { name: "Scan Prescription", href: "/patient/prescription-ocr", icon: ScanLine },
      { name: "Medicine Reminders", href: "/patient/reminders", icon: Clock },
      { name: "Pharmacy Delivery", href: "/patient/pharmacy", icon: Truck },
      { name: "Health Records", href: "/patient/records", icon: FolderHeart },
      { name: "Profile & Settings", href: "/patient/profile", icon: Settings },
      { name: "Support Tickets", href: "/patient/support-tickets", icon: LifeBuoy },
      { name: "Emergency SOS", href: "/patient/emergency", icon: AlertTriangle, variant: "destructive" },
    ],
    doctor: [
      { name: "Dashboard", href: "/doctor/dashboard", icon: LayoutDashboard },
      { name: "Patient Queue", href: "/doctor/patient-queue", icon: Users },
      { name: "Emergency Scanner", href: "/doctor/emergency-scan", icon: ScanLine },
      { name: "Chat with Patients", href: "/doctor/chat", icon: MessageSquare },
      { name: "Report Verification", href: "/doctor/report-verification", icon: CheckSquare },
      { name: "Appointments", href: "/doctor/appointments", icon: Calendar },
      { name: "Schedule", href: "/doctor/schedule", icon: Clock },
      { name: "Patients", href: "/doctor/patients", icon: FolderHeart },
      { name: "Reports", href: "/doctor/reports", icon: FileText },
      { name: "Earnings", href: "/doctor/earnings", icon: DollarSign },
      { name: "Notifications", href: "/doctor/notifications", icon: Bell },
      { name: "Settings", href: "/doctor/settings", icon: Settings },
      { name: "Support Tickets", href: "/doctor/support-tickets", icon: LifeBuoy },
    ],
    admin: [
      { name: "Hospital Dashboard", href: "/admin/dashboard", icon: LayoutDashboard },
      { name: "Hospital Doctors", href: "/admin/doctors", icon: Stethoscope },
      { name: "Appointments", href: "/admin/appointments", icon: Calendar },
      { name: "Reports", href: "/admin/reports", icon: FileText },
      { name: "Pharmacy Orders", href: "/admin/pharmacy", icon: Truck },
      { name: "Medicine Stock", href: "/admin/medicine-stock", icon: BriefcaseMedical },
      { name: "Emergency Monitoring", href: "/admin/emergency-monitoring", icon: AlertTriangle, variant: "destructive" },
      { name: "Transactions", href: "/admin/transactions", icon: FileSpreadsheet },
      { name: "Support Tickets", href: "/admin/support-tickets", icon: LifeBuoy },
      { name: "Hospital Ambulances", href: "/admin/ambulances", icon: Truck },
      { name: "Hospital Settings", href: "/admin/settings", icon: Settings },
      { name: "Audit Logs", href: "/admin/audit-logs", icon: FileClock },
    ],
    super_admin: [
      { name: "Admin Dashboard", href: "/super-admin/dashboard", icon: LayoutDashboard },
      { name: "Doctor Verification", href: "/super-admin/doctor-verification", icon: ShieldCheck },
      { name: "Manage Doctors", href: "/super-admin/doctors", icon: Stethoscope },
      { name: "Manage Hospitals", href: "/super-admin/admins", icon: BriefcaseMedical },
      { name: "Manage Patients", href: "/super-admin/patients", icon: Users },
      { name: "Ambulance Fleet", href: "/super-admin/ambulances", icon: Truck },
      { name: "Emergency Hub", href: "/super-admin/emergency-control", icon: AlertTriangle, variant: "destructive" },
      { name: "Platform Analytics", href: "/super-admin/analytics", icon: Activity },
      { name: "Global Settings", href: "/super-admin/settings", icon: Settings },
    ]
  }

  const currentLinks = links[role] || []

  const toggleCollapse = () => setCollapsed(!collapsed)
  const toggleMobile = () => setMobileOpen(!mobileOpen)

  const sidebarClass = cn(
    "fixed inset-y-0 left-0 z-50 flex flex-col bg-[#00DCE5] text-[#0a0a0a] transition-all duration-300 ease-in-out sm:relative",
    collapsed ? "w-20" : "w-64",
    mobileOpen ? "translate-x-0" : "-translate-x-full sm:translate-x-0"
  )

  return (
    <>
      {/* Mobile Toggle Button - Visible only on small screens when sidebar is hidden */}
      <button
        className="fixed top-3 left-4 z-50 sm:hidden bg-white p-2 rounded-xl shadow-sm border border-[rgba(10,10,10,0.1)]"
        onClick={toggleMobile}
      >
        <Menu className="h-5 w-5 text-[#0a0a0a]" />
      </button>

      {/* Mobile Overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/45 backdrop-blur-xs sm:hidden"
          onClick={toggleMobile}
        />
      )}

      {/* Sidebar */}
      <aside className={sidebarClass}>
        <div className={cn(
          "flex h-[74px] items-center relative shrink-0",
          collapsed ? "justify-center px-0" : "justify-between px-5"
        )}>
          <div className={cn(
            "flex items-center gap-3",
            collapsed ? "justify-center mx-auto" : "overflow-hidden"
          )}>
            <div className="h-10 w-10 rounded-full bg-white ring-2 ring-white/30 flex items-center justify-center shrink-0 shadow-sm">
              <Logo
                href={null}
                variant="light"
                iconOnly
                imageClassName="h-6 w-6 object-contain"
              />
            </div>
            {!collapsed && (
              <div className="min-w-0">
                <p className="font-display text-[17px] font-bold tracking-tight text-[#0a0a0a] leading-tight">
                  MediAI
                </p>
                <p className="text-[11.5px] font-medium text-[#0a0a0a]/80 leading-tight truncate">
                  {role === "admin"
                    ? "Hospital Portal"
                    : role === "super_admin"
                      ? "Platform Admin"
                      : role === "patient"
                        ? "Patient Portal"
                        : role === "doctor"
                          ? "Doctor Portal"
                          : `${String(role || "").charAt(0).toUpperCase()}${String(role || "").slice(1)} Portal`}
                </p>
              </div>
            )}
          </div>
          <button
            type="button"
            onClick={toggleCollapse}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            className={cn(
              "hidden sm:flex p-1.5 rounded-lg text-[#0a0a0a]/75 hover:bg-white/15 hover:text-[#0a0a0a] transition-colors",
              collapsed ? "absolute right-1 top-1/2 -translate-y-1/2 scale-75" : ""
            )}
          >
            {collapsed ? <ChevronRight size={17} /> : <ChevronLeft size={17} />}
          </button>
        </div>

        <div className="flex-1 overflow-y-auto overflow-x-hidden scrollbar-thin scrollbar-thumb-white/10 scrollbar-track-transparent">
          <nav className={cn("space-y-1 pt-5 pb-5", collapsed ? "px-2.5" : "pl-4 pr-0")}>
            {currentLinks.map((item) => {
              const isActive = pathname.startsWith(item.href)
              const isDestructive = item.variant === "destructive"

              return (
                <Link
                  key={item.name}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    "relative flex items-center gap-3 py-2.5 text-[13.5px] font-medium transition-colors duration-200 group",
                    collapsed ? "justify-center rounded-xl px-0" : "pl-4 pr-4",
                    isActive
                      ? isDestructive
                        ? "z-10 text-[#B81D1D] font-semibold"
                        : "z-10 text-[#0a0a0a] font-semibold"
                      : isDestructive
                        ? "text-rose-100 hover:bg-rose-500/25 hover:text-[#0a0a0a] rounded-full mr-3"
                        : "text-[#0a0a0a]/80 hover:bg-white/10 hover:text-[#0a0a0a] rounded-full mr-3"
                  )}
                  title={collapsed ? item.name : undefined}
                >
                  {/* Smooth gliding active pill + concave corner fillets */}
                  {isActive && (
                    <motion.div
                      layoutId="sidebarActiveTab"
                      transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
                      className={cn(
                        "pointer-events-none absolute inset-0 z-0",
                        collapsed
                          ? isDestructive
                            ? "rounded-xl bg-red-500/20"
                            : "rounded-xl bg-[#FFFFFF]"
                          : isDestructive
                            ? "rounded-l-full bg-[#FFF0F0]"
                            : "rounded-l-full bg-[#FFFFFF]"
                      )}
                    >
                      {!collapsed && (
                        <>
                          <span
                            aria-hidden="true"
                            className="pointer-events-none absolute -top-5 right-0 h-5 w-5"
                            style={{
                              background: isDestructive
                                ? "radial-gradient(circle at 0 0, transparent 20px, #FFF0F0 20.5px)"
                                : "radial-gradient(circle at 0 0, transparent 20px, #FFFFFF 20.5px)",
                            }}
                          />
                          <span
                            aria-hidden="true"
                            className="pointer-events-none absolute -bottom-5 right-0 h-5 w-5"
                            style={{
                              background: isDestructive
                                ? "radial-gradient(circle at 0 100%, transparent 20px, #FFF0F0 20.5px)"
                                : "radial-gradient(circle at 0 100%, transparent 20px, #FFFFFF 20.5px)",
                            }}
                          />
                        </>
                      )}
                    </motion.div>
                  )}
                  <item.icon className={cn(
                    "relative z-10 h-[18px] w-[18px] shrink-0 transition-transform duration-200 group-hover:scale-105",
                    isActive && isDestructive ? "text-[#D92D20]" :
                      isActive ? "text-[#0a0a0a]" :
                        isDestructive ? "text-rose-100" :
                          "text-[#0a0a0a]/75 group-hover:text-[#0a0a0a]"
                  )} />
                  {!collapsed && <span className="relative z-10 truncate">{item.name}</span>}
                </Link>
              )
            })}
          </nav>
        </div>

        <div className="px-4 py-3.5 border-t border-white/15 shrink-0">
          {!collapsed ? (
            <Link
              href={
                role === "patient"
                  ? "/patient/profile/security"
                  : role === "doctor"
                    ? "/doctor/settings/security"
                    : role === "admin"
                      ? "/admin/settings/security"
                      : "/super-admin/settings"
              }
              className="flex items-center gap-2.5 px-2 py-1.5 text-xs font-medium text-[#0a0a0a]/85 hover:text-[#0a0a0a] transition-colors"
            >
              <ShieldCheck className="h-4 w-4 text-[#0a0a0a] shrink-0" />
              <span className="truncate">Security &amp; Privacy</span>
            </Link>
          ) : (
            <div className="flex justify-center">
              <ShieldCheck className="h-4 w-4 text-[#0a0a0a]" />
            </div>
          )}
        </div>
      </aside>
    </>
  )
}
