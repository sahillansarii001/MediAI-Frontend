"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input, Label } from "@/components/ui/input"
import { Building2, Check, IndianRupee, Lock, MessageSquare, Phone, Video } from "lucide-react"
import api from "@/lib/apiClient"
import { toast } from "react-hot-toast"

interface PricingInfo {
  practiceType: "hospital" | "clinic"
  managedByHospital: boolean
  pricingConfigured: boolean
  pricing: { chat: number; voice: number; video: number } | null
  hospitalName: string
}

export function ConsultationPricingCard() {
  const [info, setInfo] = useState<PricingInfo | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [prices, setPrices] = useState({ chat: "100", voice: "200", video: "300" })

  useEffect(() => {
    let active = true
    api
      .get("/doctors/pricing")
      .then((res) => {
        if (!active || !res.data?.success) return
        const data: PricingInfo = res.data.data
        setInfo(data)
        if (data.pricing) {
          setPrices({
            chat: String(data.pricing.chat ?? 100),
            voice: String(data.pricing.voice ?? 200),
            video: String(data.pricing.video ?? 300),
          })
        }
      })
      .catch(() => {
        // Ignore silent fetch error; card handles null state gracefully
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  const handleSavePricing = async (e: React.FormEvent) => {
    e.preventDefault()
    const chat = Number(prices.chat)
    const voice = Number(prices.voice)
    const video = Number(prices.video)
    if (
      !Number.isFinite(chat) || chat < 0 ||
      !Number.isFinite(voice) || voice < 0 ||
      !Number.isFinite(video) || video < 0
    ) {
      toast.error("Please enter valid non-negative prices.")
      return
    }

    try {
      setSaving(true)
      const res = await api.put("/doctors/pricing", { chat, voice, video })
      if (res.data?.success) {
        setInfo(res.data.data)
        toast.success("Consultation pricing updated!")
      }
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Failed to update consultation pricing")
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <Card className="border-slate-200 shadow-sm">
        <CardContent className="p-6 text-sm text-slate-500">
          Loading consultation pricing...
        </CardContent>
      </Card>
    )
  }

  if (!info) return null

  const isHospital = info.managedByHospital || info.practiceType === "hospital"

  return (
    <Card className="border-slate-200 shadow-sm">
      <CardHeader className="pb-4 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <CardTitle className="text-lg text-slate-900 flex items-center gap-2">
            <IndianRupee className="h-4 w-4 text-[#2855FF]" />
            Consultation Pricing
          </CardTitle>
          <CardDescription className="text-slate-500 mt-0.5">
            {isHospital
              ? `Managed by ${info.hospitalName || "your associated hospital"}`
              : "Configure your independent clinic consultation fees."}
          </CardDescription>
        </div>

        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
            isHospital
              ? "bg-[#EFF4FF] text-[#1E44D9] border border-[#DCE7F5]"
              : "bg-emerald-50 text-emerald-700 border border-emerald-200"
          }`}
        >
          {isHospital ? <Building2 className="h-3.5 w-3.5" /> : null}
          {isHospital ? "Hospital Doctor" : "Clinic Doctor"}
        </span>
      </CardHeader>

      <CardContent className="pt-5">
        {isHospital ? (
          info.pricingConfigured && info.pricing ? (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {[
                  { label: "Chat Consultation", value: info.pricing.chat, icon: MessageSquare },
                  { label: "Voice Call", value: info.pricing.voice, icon: Phone },
                  { label: "Video Call", value: info.pricing.video, icon: Video },
                ].map((item) => (
                  <div
                    key={item.label}
                    className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between"
                  >
                    <div className="flex items-center gap-2 text-slate-600">
                      <item.icon className="h-4 w-4 text-[#2855FF]" />
                      <span className="text-xs font-medium">{item.label}</span>
                    </div>
                    <span className="text-sm font-bold text-slate-900 tabular-nums">
                      ₹{item.value}
                    </span>
                  </div>
                ))}
              </div>
              <p className="text-xs text-slate-500 flex items-center gap-1.5">
                <Lock className="h-3.5 w-3.5 text-slate-400" />
                Hospital-managed pricing is read-only and can only be updated by your hospital admin.
              </p>
            </div>
          ) : (
            <div className="p-4 rounded-xl bg-[#F8FAFF] border border-[#DCE7F5] flex items-center gap-3 text-sm text-[#0B1D3A]">
              <Lock className="h-4 w-4 text-[#2855FF] shrink-0" />
              <div>
                <p className="font-semibold">Managed by Hospital</p>
                <p className="text-xs text-slate-500 mt-0.5">
                  Pricing has not been configured by {info.hospitalName || "your hospital"} yet.
                </p>
              </div>
            </div>
          )
        ) : (
          <form onSubmit={handleSavePricing} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="price-chat" className="text-xs font-medium text-slate-700 flex items-center gap-1.5">
                  <MessageSquare className="h-3.5 w-3.5 text-[#2855FF]" />
                  Chat Consultation (₹)
                </Label>
                <Input
                  id="price-chat"
                  type="number"
                  min="0"
                  step="1"
                  value={prices.chat}
                  onChange={(e) => setPrices((p) => ({ ...p, chat: e.target.value }))}
                  required
                  className="bg-slate-50/50 border-slate-200 focus:border-[#2855FF]"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="price-voice" className="text-xs font-medium text-slate-700 flex items-center gap-1.5">
                  <Phone className="h-3.5 w-3.5 text-[#2855FF]" />
                  Voice Call Consultation (₹)
                </Label>
                <Input
                  id="price-voice"
                  type="number"
                  min="0"
                  step="1"
                  value={prices.voice}
                  onChange={(e) => setPrices((p) => ({ ...p, voice: e.target.value }))}
                  required
                  className="bg-slate-50/50 border-slate-200 focus:border-[#2855FF]"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="price-video" className="text-xs font-medium text-slate-700 flex items-center gap-1.5">
                  <Video className="h-3.5 w-3.5 text-[#2855FF]" />
                  Video Call Consultation (₹)
                </Label>
                <Input
                  id="price-video"
                  type="number"
                  min="0"
                  step="1"
                  value={prices.video}
                  onChange={(e) => setPrices((p) => ({ ...p, video: e.target.value }))}
                  required
                  className="bg-slate-50/50 border-slate-200 focus:border-[#2855FF]"
                />
              </div>
            </div>

            <div className="flex justify-end">
              <Button
                type="submit"
                disabled={saving}
                className="bg-[#2855FF] hover:bg-[#1E44D9] text-white font-medium h-9 px-5 rounded-lg shadow-sm"
              >
                {saving ? "Saving..." : <><Check className="mr-1.5 h-4 w-4" /> Save Pricing</>}
              </Button>
            </div>
          </form>
        )}
      </CardContent>
    </Card>
  )
}

