"use client"

import { useState, Suspense } from "react"
import Link from "next/link"
import { Input, Label } from "@/components/ui/input"
import { Eye, EyeOff, ArrowLeft } from "lucide-react"
import Logo from "@/components/shared/Logo"
import api from "@/lib/apiClient"
import { useAuth } from "@/context/AuthContext"

function LoginContent() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [needsOtp, setNeedsOtp] = useState(false)
  const [otp, setOtp] = useState("")
  const [rememberMe, setRememberMe] = useState(false)
  const { login } = useAuth()

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError("")

    try {
      const response = await api.post('/auth/login', { email, password })
      if (response.data.success) {
        login(response.data, response.data.token, response.data.role, rememberMe)
      }
    } catch (err: any) {
      if (err.response?.status === 401 && err.response?.data?.requireOtp) {
        setNeedsOtp(true)
        setError(err.response.data.message)
      } else {
        setError(err.response?.data?.message || "Failed to sign in.")
      }
    } finally {
      setLoading(false)
    }
  }

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError("")

    try {
      const res = await api.post('/auth/verify-otp', {
        email: email.trim().toLowerCase(),
        otp: otp.trim(),
      })

      if (res.data.success) {
        if (res.data.token && res.data.role) {
          login(res.data, res.data.token, res.data.role, rememberMe)
        } else {
          const loginRes = await api.post('/auth/login', { email, password })
          if (loginRes.data.success) {
            login(loginRes.data, loginRes.data.token, loginRes.data.role, rememberMe)
          }
        }
      }
    } catch (err: any) {
      setError(err.response?.data?.message || "OTP verification failed. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen lg:h-screen w-full bg-[#F4F8FF] medical-grid">
      <div className="hidden lg:flex w-1/2 flex-col justify-between bg-[#101B36] p-12 text-white border-r border-[#DCE7F5]/10">
        <Logo href="/" variant="light" />

        <div className="max-w-lg space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-white/10 border border-white/15 text-[#55D8F2] text-xs font-medium">
            <span className="h-2 w-2 rounded-full bg-[#55D8F2]" />
            Connected healthcare platform
          </div>

          <h1 className="font-display text-4xl font-semibold tracking-tight leading-[1.12] text-white">
            One account across patients, doctors, and hospitals
          </h1>

          <p className="text-sm text-[#C8D7EC] leading-relaxed">
            Access live video consultations, structured OCR medical records, daily medicine reminders, and physician-approved reports from one secure workspace.
          </p>

          <div className="rounded-xl overflow-hidden border border-white/15 bg-[#19284C]">
            <img
              src="/landing/hero-ecosystem.jpg"
              alt="Connected hospital, doctor, and patient workspaces"
              className="w-full h-52 object-cover"
            />
          </div>

          <div className="grid grid-cols-2 gap-4 pt-2 border-t border-white/15 text-xs">
            <div>
              <div className="font-mono font-semibold text-base text-white">AES-256</div>
              <div className="text-[#C8D7EC]">Encrypted records</div>
            </div>
            <div>
              <div className="font-mono font-semibold text-base text-white">Role-based</div>
              <div className="text-[#C8D7EC]">Verified clinical access</div>
            </div>
          </div>
        </div>

        <p className="text-xs text-[#9BB0CE]">
          © {new Date().getFullYear()} MediAI. All rights reserved.
        </p>
      </div>

      <div className="flex w-full lg:w-1/2 items-center justify-center p-6 sm:p-10 overflow-y-auto">
        <div className="w-full max-w-md space-y-6">
          <div className="flex items-center justify-between">
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-sm font-medium text-[#4B5B7C] hover:text-[#101B36] transition-colors duration-150"
            >
              <ArrowLeft className="h-4 w-4" strokeWidth={1.6} />
              Back to home
            </Link>
            <div className="lg:hidden">
              <Logo href="/" />
            </div>
          </div>

          <div className="rounded-2xl bg-white border border-[#DCE7F5] p-7 sm:p-8 space-y-6">
            <div className="space-y-1.5">
              <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[#101B36]">
                {needsOtp ? "Verify your email" : "Sign in"}
              </h2>
              <p className="text-sm text-[#4B5B7C]">
                {needsOtp
                  ? `Enter the 6-digit code sent to ${email}`
                  : "Enter your credentials to open your MediAI workspace"}
              </p>
            </div>

            {error && (
              <div className="p-3.5 bg-[#FFF0F0] text-[#B81D1D] text-sm rounded-xl border border-[#FFD1D1]">
                {error}
              </div>
            )}

            {needsOtp ? (
              <form onSubmit={handleVerifyOtp} className="space-y-5">
                <div className="space-y-2">
                  <Label htmlFor="otp" className="text-[#101B36]">Verification code</Label>
                  <Input
                    id="otp"
                    type="text"
                    maxLength={6}
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                    required
                    className="text-center text-2xl tracking-[0.4em] h-12 rounded-lg border-[#DCE7F5] focus-visible:ring-[#2855FF] font-mono"
                    placeholder="000000"
                  />
                </div>
                <div className="space-y-2">
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full h-11 rounded-lg bg-[#2855FF] hover:bg-[#1E44D9] disabled:opacity-60 text-white text-sm font-medium transition-colors duration-150 cursor-pointer"
                  >
                    {loading ? "Verifying..." : "Verify and continue"}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setNeedsOtp(false)
                      setOtp("")
                      setError("")
                    }}
                    className="w-full h-10 rounded-lg text-sm font-medium text-[#4B5B7C] hover:text-[#101B36] hover:bg-[#F4F8FF] transition-colors duration-150 cursor-pointer"
                  >
                    Back to sign in
                  </button>
                </div>
              </form>
            ) : (
              <form onSubmit={handleLogin} className="space-y-4">
                <div className="space-y-1.5">
                  <Label htmlFor="email" className="text-[#101B36]">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="h-11 rounded-lg border-[#DCE7F5] focus-visible:ring-[#2855FF] bg-white"
                  />
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="password" className="text-[#101B36]">Password</Label>
                    <Link
                      href="/auth/forgot-password"
                      className="text-xs font-medium text-[#2855FF] hover:underline"
                    >
                      Forgot password?
                    </Link>
                  </div>
                  <div className="relative">
                    <Input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      placeholder="Enter your password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      className="pr-11 h-11 rounded-lg border-[#DCE7F5] focus-visible:ring-[#2855FF] bg-white"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? "Hide password" : "Show password"}
                      className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#4B5B7C] hover:text-[#101B36] cursor-pointer"
                    >
                      {showPassword ? <EyeOff size={17} strokeWidth={1.6} /> : <Eye size={17} strokeWidth={1.6} />}
                    </button>
                  </div>
                </div>

                <div className="flex items-center gap-2 py-1">
                  <input
                    type="checkbox"
                    id="remember"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="h-4 w-4 rounded border-[#DCE7F5] text-[#2855FF] focus:ring-[#2855FF]"
                  />
                  <label htmlFor="remember" className="text-sm text-[#4B5B7C] cursor-pointer select-none">
                    Remember me for 30 days
                  </label>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full h-11 rounded-lg bg-[#2855FF] hover:bg-[#1E44D9] disabled:opacity-60 text-white text-sm font-medium transition-colors duration-150 cursor-pointer"
                >
                  {loading ? "Signing in..." : "Sign in"}
                </button>
              </form>
            )}

            <p className="text-center text-sm text-[#4B5B7C] pt-2 border-t border-[#DCE7F5]">
              Do not have an account?{" "}
              <Link href="/auth/register" className="text-[#2855FF] font-medium hover:underline">
                Create account
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-[#F4F8FF] text-sm text-[#4B5B7C]">
          Loading...
        </div>
      }
    >
      <LoginContent />
    </Suspense>
  )
}
