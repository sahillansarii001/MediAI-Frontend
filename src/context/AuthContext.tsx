"use client"

import React, { createContext, useContext, useState, useEffect, useMemo, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import api, { refreshAccessToken } from '@/lib/apiClient'
import { getSocket } from '@/lib/socketClient'
import type { AuthUser, UserRole } from '@/types'

export interface AuthContextValue {
  user: AuthUser | null
  token: string | null
  role: UserRole | string | null
  authLoaded: boolean
  login: (userData: AuthUser, userToken: string, userRole: string, rememberMe?: boolean) => void
  logout: () => void
}

const AuthContext = createContext<AuthContextValue>({
  user: null,
  token: null,
  role: null,
  authLoaded: false,
  login: () => {},
  logout: () => {},
})

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [token, setToken] = useState<string | null>(null)
  const [role, setRole] = useState<string | null>(null)
  const [authLoaded, setAuthLoaded] = useState(false)
  const router = useRouter()

  const logout = useCallback(() => {
    // Revoke the refresh cookie and all sessions on the server.
    api.post('/auth/logout', {}).catch(() => {})
    sessionStorage.removeItem('token')
    sessionStorage.removeItem('refreshToken')
    sessionStorage.removeItem('role')
    sessionStorage.removeItem('user')
    localStorage.removeItem('token')
    localStorage.removeItem('refreshToken')
    localStorage.removeItem('role')
    localStorage.removeItem('user')
    setToken(null)
    setRole(null)
    setUser(null)
    router.push('/auth/login')
  }, [router])

  useEffect(() => {
    const loadAuth = () => {
      try {
        const activeStorage = localStorage.getItem('token') ? localStorage : sessionStorage
        const storedToken = activeStorage.getItem('token')
        const storedRole = activeStorage.getItem('role')
        const storedUser = activeStorage.getItem('user')

        if (storedToken && storedRole) {
          setToken(storedToken)
          setRole(storedRole)
          if (storedUser) {
            try {
              setUser(JSON.parse(storedUser))
            } catch {
              console.error("[AuthContext] Failed to parse stored user")
            }
          }
        } else {
          setToken(null)
          setRole(null)
          setUser(null)
        }
      } catch (e) {
        console.error("[AuthContext] Failed to load auth from storage:", e)
      } finally {
        setAuthLoaded(true)
      }
    }

    loadAuth()

    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'token' || e.key === 'role' || e.key === null) {
        loadAuth()
      }
    }

    const handleTokenRefreshed = (e: Event) => {
      const nextToken = (e as CustomEvent<{ token?: string }>).detail?.token
      if (nextToken) {
        setToken(prev => (prev === nextToken ? prev : nextToken))
      }
    }

    window.addEventListener('storage', handleStorageChange)
    window.addEventListener('authTokenRefreshed', handleTokenRefreshed)
    return () => {
      window.removeEventListener('storage', handleStorageChange)
      window.removeEventListener('authTokenRefreshed', handleTokenRefreshed)
    }
  }, [])

  // Proactively refresh access token before its 15m expiry to prevent 401/socket races
  useEffect(() => {
    if (!authLoaded || !token || typeof window === 'undefined') return

    let timeoutId: ReturnType<typeof setTimeout> | null = null
    const getJwtExpMs = (jwtToken: string): number | null => {
      try {
        const payloadPart = jwtToken.split('.')[1]
        if (!payloadPart) return null
        const base64 = payloadPart.replace(/-/g, '+').replace(/_/g, '/')
        const decoded = JSON.parse(atob(base64))
        return typeof decoded?.exp === 'number' ? decoded.exp * 1000 : null
      } catch {
        return null
      }
    }

    const expMs = getJwtExpMs(token)
    if (!expMs) return

    const triggerSilentRefresh = () => {
      refreshAccessToken(token).catch(() => {
        // Reactive 401 interceptor handles actual session revocation
      })
    }

    const refreshDelay = Math.max(expMs - Date.now() - 90_000, 5_000)
    timeoutId = setTimeout(triggerSilentRefresh, refreshDelay)

    const handleVisibility = () => {
      if (document.visibilityState === 'visible' && expMs - Date.now() < 120_000) {
        triggerSilentRefresh()
      }
    }
    document.addEventListener('visibilitychange', handleVisibility)

    return () => {
      if (timeoutId) clearTimeout(timeoutId)
      document.removeEventListener('visibilitychange', handleVisibility)
    }
  }, [authLoaded, token])

  useEffect(() => {
    if (authLoaded && token && role) {
      const verifyToken = async () => {
        try {
          const res = await api.get('/auth/me')
          if (res.data.success) {
            const actualUser = res.data.data
            setUser(prevUser => {
              if (JSON.stringify(prevUser) === JSON.stringify(actualUser)) {
                return prevUser
              }
              return actualUser
            })
            const activeStorage = localStorage.getItem('token') ? localStorage : sessionStorage
            if (actualUser.role) {
              setRole(actualUser.role)
              activeStorage.setItem('role', actualUser.role)
            }
            activeStorage.setItem('user', JSON.stringify(actualUser))
          }
        } catch (err: any) {
          const status = err?.response?.status
          if (status === 401) {
            console.warn("[AuthContext] 401 Unauthorized - logging out")
            logout()
          } else if (!status) {
            console.warn("[AuthContext] verifyToken deferred: backend unreachable")
          } else {
            console.warn("[AuthContext] verifyToken failed:", status)
          }
        }
      }

      verifyToken()
    }
  }, [authLoaded, token, role, logout])

  useEffect(() => {
    const handleProfileUpdated = () => {
      const activeStorage = localStorage.getItem('token') ? localStorage : sessionStorage
      const storedUser = activeStorage.getItem('user')
      if (storedUser) {
        try {
          const parsedUser = JSON.parse(storedUser)
          setUser(prevUser => {
            if (JSON.stringify(prevUser) === JSON.stringify(parsedUser)) {
              return prevUser
            }
            return parsedUser
          })
        } catch (e) {
          console.error("[AuthContext] Failed to parse updated user from storage", e)
        }
      }
    }
    window.addEventListener("profileUpdated", handleProfileUpdated)
    return () => window.removeEventListener("profileUpdated", handleProfileUpdated)
  }, [])

  useEffect(() => {
    if (authLoaded && user && role === 'doctor') {
      const socket = getSocket()
      if (!socket) return

      const handleDoctorStatus = (data: { doctorId?: string; status?: string; breakExpiresAt?: string }) => {
        if (data.doctorId === user._id || data.doctorId === user.id) {
          setUser(prev => {
            if (!prev || prev.onlineStatus === data.status) return prev
            const updated: AuthUser = { ...prev, onlineStatus: data.status }
            if (data.breakExpiresAt) {
              updated.breakExpiresAt = data.breakExpiresAt
            } else if (data.status !== 'break') {
              updated.breakExpiresAt = undefined
            }
            const activeStorage = localStorage.getItem('token') ? localStorage : sessionStorage
            activeStorage.setItem('user', JSON.stringify(updated))
            return updated
          })
        }
      }

      socket.on('doctorStatusChanged', handleDoctorStatus)
      return () => {
        socket.off('doctorStatusChanged', handleDoctorStatus)
      }
    }
  }, [authLoaded, user?._id, user?.id, role])

  const login = useCallback(
    (userData: AuthUser, userToken: string, userRole: string, rememberMe = false) => {
      const storage = rememberMe ? localStorage : sessionStorage

      storage.setItem('token', userToken)
      storage.setItem('role', userRole)
      storage.setItem('user', JSON.stringify(userData))

      setToken(userToken)
      setRole(userRole)
      setUser(userData)

      const routePath = userRole.replace('_', '-')
      router.push(`/${routePath}/dashboard`)
    },
    [router]
  )

  const contextValue = useMemo<AuthContextValue>(
    () => ({ user, token, role, authLoaded, login, logout }),
    [user, token, role, authLoaded, login, logout]
  )

  return (
    <AuthContext.Provider value={contextValue}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
