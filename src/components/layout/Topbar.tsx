"use client"

import { getSocket } from "@/lib/socketClient";

import { useState, useEffect, useRef } from 'react';
import { Button } from "@/components/ui/button"
import { Bell, Search, User, LogOut, Check, CheckCheck, Clock, Trash2 } from "lucide-react"
import { Input } from "@/components/ui/input"

import Link from "next/link"
import { useRouter, usePathname } from "next/navigation"
import api from "@/lib/apiClient"
import { useAuth } from "@/context/AuthContext"

export function Topbar({ role: propsRole }) {
  const router = useRouter()
  const pathname = usePathname()
  const { user, role, logout } = useAuth()
  const [notifications, setNotifications] = useState([])
  const [unreadCount, setUnreadCount] = useState(0)
  const [showNotifications, setShowNotifications] = useState(false)
  const [showBreakModal, setShowBreakModal] = useState(false)
  const notificationRef = useRef(null)

  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 15000); // Poll every 15s

    // Click outside handler
    const handleClickOutside = (event) => {
      if (notificationRef.current && !notificationRef.current.contains(event.target)) {
        setShowNotifications(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);

    // Socket.io setup for real-time notifications using pooled singleton
    let socket = null;
    if (user && user._id) {
      socket = getSocket();
      if (socket) {
        const handleNewNotification = (data) => {
          fetchNotifications();
        };

        const handleConnect = () => {
          socket.emit('joinRoom', `patient_${user._id}`);
        };

        socket.on('connect', handleConnect);
        socket.on('new_notification', handleNewNotification);

        if (socket.connected) {
          socket.emit('joinRoom', `patient_${user._id}`);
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
  }, [user]);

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
  <header className="h-16 border-b border-[#DCE7F5] bg-[#F8FAFF]/90 backdrop-blur-md px-4 sm:px-8 flex items-center justify-between gap-4 sticky top-0 z-40">
    <div className="flex-1 max-w-md hidden sm:block">
      <div className="relative">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#898D94]" />
        <Input
          type="search"
          placeholder="Search records, appointments, or doctors..."
          className="pl-10 h-10 rounded-full bg-white border-[#DCE7F5] text-sm text-[#0b1d3a] placeholder:text-[#898D94] focus-visible:ring-[#2855FF]/25 focus-visible:border-[#2855FF]"
        />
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
              ? "bg-[#EAF5FF] border-[#2855FF] text-[#2855FF]"
              : "bg-white border-[#DCE7F5] text-[#101B36] hover:border-[#2855FF]"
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

        {showNotifications && (
          <div className="absolute right-0 mt-2 w-[320px] sm:w-95 bg-white border border-slate-200 rounded-xl shadow-2xl overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200">
            <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
              <h3 className="font-bold text-slate-900 flex items-center gap-2 text-sm">
                Notifications
                {unreadCount > 0 && <span className="bg-teal-100 text-teal-700 text-[10px] px-2 py-0.5 rounded-full">{unreadCount} new</span>}
              </h3>
              {unreadCount > 0 && (
                <button onClick={markAllRead} className="text-[11px] font-medium text-teal-600 hover:text-teal-700 flex items-center gap-1">
                  <CheckCheck className="h-3 w-3" /> Mark all read
                </button>
              )}
            </div>

            <div className="max-h-100 overflow-y-auto">
              {notifications.length === 0 ? (
                <div className="p-8 text-center">
                  <Bell className="h-8 w-8 mx-auto text-slate-200 mb-2" />
                  <p className="text-sm text-slate-500">No notifications yet</p>
                </div>
              ) : (
                <div className="divide-y divide-slate-50">
                  {notifications.map((notif) => (
                    <div
                      key={notif._id}
                      onClick={() => markAsRead(notif._id, notif.route)}
                      className={`p-4 hover:bg-slate-50 cursor-pointer transition-colors flex gap-3 ${!notif.isRead ? 'bg-teal-50/30' : ''}`}
                    >
                      <div className={`h-8 w-8 rounded-full shrink-0 flex items-center justify-center ${!notif.isRead ? 'bg-teal-100 text-teal-600' : 'bg-slate-100 text-slate-400'}`}>
                        <Bell className="h-4 w-4" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex justify-between items-start mb-0.5">
                          <p className={`text-sm font-semibold truncate ${!notif.isRead ? 'text-slate-900' : 'text-slate-600'}`}>
                            {notif.title}
                          </p>
                          {!notif.isRead && <div className="h-2 w-2 rounded-full bg-teal-500 mt-1.5 shrink-0" />}
                        </div>
                        <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed mb-1.5">
                          {notif.message}
                        </p>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-1.5 text-[10px] text-slate-400">
                            <Clock className="h-3 w-3" /> {getTimeAgo(notif.createdAt)}
                          </div>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={(e) => { e.stopPropagation(); handleDelete(notif._id); }}
                            className="shrink-0 h-6 w-6 p-0 hover:text-red-500"
                          >
                            <Trash2 className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {notifications.length > 0 && (
              <div className="p-3 bg-slate-50 border-t border-slate-100 text-center">
                <p className="text-[10px] text-slate-400 font-medium">Click on a notification to view details</p>
              </div>
            )}
          </div>
        )}
      </div>

      <div className="h-8 w-px bg-slate-200 mx-2 hidden sm:block" />

      <div className="flex items-center gap-3">
        {role === 'doctor' && (
          <div className="mr-2">
            <div
              className="text-xs font-bold rounded-full px-3 py-1.5 border select-none transition-all duration-300"
              style={{
                color: (user?.onlineStatus === 'available' || !user?.onlineStatus) ? '#10b981' : user?.onlineStatus === 'busy' ? '#ef4444' : '#f97316',
                borderColor: (user?.onlineStatus === 'available' || !user?.onlineStatus) ? '#a7f3d0' : user?.onlineStatus === 'busy' ? '#fecaca' : '#fed7aa',
                backgroundColor: (user?.onlineStatus === 'available' || !user?.onlineStatus) ? '#ecfdf5' : user?.onlineStatus === 'busy' ? '#fef2f2' : '#fff7ed'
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
                    : '🟢 Active';
              })()}
            </div>
          </div>
        )}
        <div className="text-right hidden sm:block">
          <p className="text-sm font-medium text-slate-900 leading-none">{user?.fullName || user?.name || "User"}</p>
          <p className="text-xs text-slate-500 mt-1 capitalize">{role ? role.replace('_', ' ') : ''}</p>
        </div>
        <div className="h-9 w-9 rounded-full bg-teal-100 flex items-center justify-center overflow-hidden border border-slate-200 shadow-sm">
          {user?.avatar ? (
            <img
              src={user.avatar.startsWith("http") ? user.avatar : `${process.env.NEXT_PUBLIC_API_URL?.replace("/api", "") || "http://localhost:5000"}/uploads/${user.avatar}`}
              alt={user.fullName || user.name}
              className="h-full w-full object-cover"
            />
          ) : (
            <User className="h-5 w-5 text-teal-600" />
          )}
        </div>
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

