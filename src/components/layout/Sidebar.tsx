"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { useState } from "react"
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
      { name: "Prescription OCR", href: "/patient/prescription-ocr", icon: ScanLine },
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
      { name: "Emergency Scanner", href: "/doctor/emergency-scan", icon: ScanLine, variant: "destructive" },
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
    "fixed inset-y-0 left-0 z-50 flex flex-col bg-[#0b1d3a] text-white transition-all duration-300 ease-in-out sm:relative",
    collapsed ? "w-20" : "w-64",
    mobileOpen ? "translate-x-0" : "-translate-x-full sm:translate-x-0"
  )

  return (
    <>
      {/* Mobile Toggle Button - Visible only on small screens when sidebar is hidden */}
      <button
        className="fixed top-3 left-4 z-50 sm:hidden bg-white p-2 rounded-xl shadow-sm border border-[#DCE7F5]"
        onClick={toggleMobile}
      >
        <Menu className="h-5 w-5 text-[#0b1d3a]" />
      </button>

      {/* Mobile Overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-[#0b1d3a]/40 backdrop-blur-xs sm:hidden"
          onClick={toggleMobile}
        />
      )}

      {/* Sidebar */}
      <aside className={sidebarClass}>
        <div className={cn(
          "flex h-16 items-center relative",
          collapsed ? "justify-center px-0" : "justify-between px-5"
        )}>
          <div className={cn(
            "flex items-center",
            collapsed ? "justify-center mx-auto overflow-visible" : "overflow-hidden"
          )}>
            <Logo
              href={null}
              variant="light"
              iconOnly={collapsed}
              imageClassName="h-8 w-auto"
            />
          </div>
          <button
            onClick={toggleCollapse}
            className={cn(
              "hidden sm:flex p-1.5 rounded-lg text-white/50 hover:bg-white/10 hover:text-[#2fe0d0] transition-colors",
              collapsed ? "absolute right-1 top-1/2 -translate-y-1/2 scale-75" : ""
            )}
          >
            {collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
          </button>
        </div>

        <div className="flex-1 overflow-y-auto py-3 scrollbar-thin scrollbar-thumb-white/10 scrollbar-track-transparent">
          <nav className={cn("space-y-1", collapsed ? "px-2.5" : "pl-3 pr-0")}>
            {currentLinks.map((item) => {
              const isActive = pathname.startsWith(item.href)
              const isDestructive = item.variant === "destructive"

              return (
                <Link
                  key={item.name}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    "flex items-center gap-3 py-2.5 text-[13.5px] font-medium transition-all duration-200 group",
                    collapsed ? "justify-center rounded-xl px-0" : "pl-3.5 pr-4",
                    isActive
                      ? isDestructive
                        ? collapsed
                          ? "bg-red-500/20 text-red-200 font-semibold"
                          : "bg-[#FFF0F0] text-[#B81D1D] font-semibold rounded-l-full"
                        : collapsed
                          ? "bg-[#F8FAFF] text-[#0b1d3a] font-semibold"
                          : "bg-[#F8FAFF] text-[#0b1d3a] font-semibold rounded-l-full shadow-xs"
                      : isDestructive
                        ? "text-red-300/90 hover:bg-red-500/15 hover:text-red-200 rounded-l-full"
                        : "text-[#C8D7EC] hover:bg-white/10 hover:text-white rounded-l-full"
                  )}
                  title={collapsed ? item.name : undefined}
                >
                  <item.icon className={cn(
                    "h-[18px] w-[18px] shrink-0 transition-transform duration-200 group-hover:scale-105",
                    isActive && isDestructive ? "text-[#D92D20]" :
                      isActive ? "text-[#2855FF]" :
                        isDestructive ? "text-red-300" :
                          "text-[#9BB0CE] group-hover:text-[#2fe0d0]"
                  )} />
                  {!collapsed && <span className="truncate">{item.name}</span>}
                </Link>
              )
            })}
          </nav>
        </div>

        <div className="p-3.5 border-t border-white/10">
          {!collapsed ? (
            <div className="bg-white/8 rounded-2xl p-3 border border-white/10">
              <p className="text-[10.5px] font-medium text-[#9BB0CE] uppercase tracking-wider mb-0.5">Logged in as</p>
              <p className="text-sm font-semibold text-white capitalize flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-[#2fe0d0]"></span>
                {role === 'admin' ? 'Hospital' : role === 'super_admin' ? 'Platform Admin' : role}
              </p>
            </div>
          ) : (
            <div className="flex justify-center">
              <div className="h-8 w-8 rounded-xl bg-white/10 border border-white/15 flex items-center justify-center text-xs font-bold text-[#2fe0d0] uppercase">
                {role === 'admin' ? 'H' : role === 'super_admin' ? 'A' : role.charAt(0)}
              </div>
            </div>
          )}
        </div>
      </aside>
    </>
  )
}
