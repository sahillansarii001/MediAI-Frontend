"use client"

import { useEffect, useState, Suspense } from "react"
import { useSearchParams, useRouter } from "next/navigation"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ShieldCheck, CreditCard, Lock } from "lucide-react"
import api from "@/lib/apiClient"
import { toast } from "react-hot-toast"

function CheckoutContent() {
  const searchParams = useSearchParams()
  const router = useRouter()
  
  const type = searchParams.get('type')
  const id = searchParams.get('id')
  const amount = searchParams.get('amount')
  const itemName = searchParams.get('name')
  const razorpayOrderId = searchParams.get('razorpayOrderId')
  const keyIdParam = searchParams.get('keyId')

  const [isProcessing, setIsProcessing] = useState(false)
  const [paymentError, setPaymentError] = useState('')

  const loadRazorpayScript = () =>
    new Promise((resolve) => {
      if (typeof window !== 'undefined' && (window as any).Razorpay) {
        resolve(true)
        return
      }
      const script = document.createElement('script')
      script.src = 'https://checkout.razorpay.com/v1/checkout.js'
      script.onload = () => resolve(true)
      script.onerror = () => resolve(false)
      document.body.appendChild(script)
    })

  const handleSimulatePayment = async () => {
    setIsProcessing(true)
    setPaymentError('')
    try {
      if (!razorpayOrderId) {
        const res = await api.post('/payment/simulate-webhook', { itemId: id, type: type })
        if (res.data.success) {
          toast.success('Payment successful!')
          setTimeout(() => router.push(`/payment/success?type=${encodeURIComponent(type || '')}&id=${encodeURIComponent(id || '')}`), 1500)
        }
        return
      }
      const razorpayKey = keyIdParam || process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID
      if (!razorpayKey) {
        const msg = 'Payment gateway key is missing. Please try again shortly.'
        setPaymentError(msg)
        toast.error(msg)
        setIsProcessing(false)
        return
      }
      const loaded = await loadRazorpayScript()
      if (!loaded) {
        const msg = 'Failed to connect to Razorpay checkout. Check your internet connection or ad blocker.'
        setPaymentError(msg)
        toast.error(msg)
        setIsProcessing(false)
        return
      }

      const options: any = {
        key: razorpayKey,
        amount: Math.round(Number(amount || 0) * 100),
        currency: 'INR',
        name: 'MediAI',
        description: itemName || 'Payment',
        order_id: razorpayOrderId,
        handler: async (response: any) => {
          try {
            const res = await api.post('/payment/verify', {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              itemId: id,
              type: type
            })
            if (res.data.success) {
              toast.success('Payment successful!')
              setTimeout(() => {
                router.push(`/payment/success?type=${encodeURIComponent(type || '')}&id=${encodeURIComponent(id || '')}`)
              }, 1500)
            } else {
              const msg = res.data?.message || 'Payment verification failed'
              setPaymentError(msg)
              toast.error(msg)
              setIsProcessing(false)
            }
          } catch (err: any) {
            console.error(err)
            const msg = err?.response?.data?.message || 'Payment verification failed'
            setPaymentError(msg)
            toast.error(msg)
            setIsProcessing(false)
          }
        },
        modal: {
          ondismiss: () => setIsProcessing(false)
        },
        theme: { color: '#0d9488' }
      }

      const rzp = new (window as any).Razorpay(options)
      rzp.on('payment.failed', (resp: any) => {
        const msg = resp?.error?.description || 'Payment connection failed. Please try again.'
        setPaymentError(msg)
        toast.error(msg)
        setIsProcessing(false)
      })
      rzp.open()
    } catch (err: any) {
      console.error(err)
      const msg = err?.response?.data?.message || 'Payment failed to process'
      setPaymentError(msg)
      toast.error(msg)
      setIsProcessing(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-md shadow-2xl border-0 overflow-hidden">
        <div className="bg-[#1B3A8A] p-6 text-center text-white">
          <div className="flex justify-center mb-4">
            <div className="bg-blue-500/20 p-3 rounded-full">
              <ShieldCheck className="w-8 h-8 text-blue-400" />
            </div>
          </div>
          <h2 className="text-2xl font-bold tracking-tight mb-1">Secure Checkout</h2>
          <p className="text-slate-400 text-sm flex items-center justify-center gap-1">
            <Lock className="w-3 h-3" /> Secure Test Environment
          </p>
        </div>
        
        <CardContent className="p-6 space-y-6">
          <div className="bg-slate-100 rounded-lg p-4 space-y-2">
            <p className="text-sm font-semibold text-slate-500 uppercase tracking-wide">Order Summary</p>
            <h3 className="font-medium text-slate-900">{itemName || 'Unknown Item'}</h3>
            <div className="flex justify-between items-center pt-2 border-t border-slate-200 mt-2">
              <span className="font-semibold text-slate-700">Total Due:</span>
              <span className="text-xl font-bold text-slate-900">₹{amount || '0'}</span>
            </div>
          </div>

          {paymentError && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
              {paymentError}
            </div>
          )}

          <div className="space-y-3">
            <Button 
              className="w-full h-12 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-lg shadow-lg flex items-center gap-2 transition-all"
              onClick={handleSimulatePayment}
              disabled={isProcessing}
            >
              {isProcessing ? (
                <>Processing...</>
              ) : (
                <>
                  <CreditCard className="w-5 h-5" /> Pay ₹{amount}
                </>
              )}
            </Button>
            
            <Button 
              variant="outline" 
              className="w-full h-12 text-slate-500 hover:bg-slate-100"
              onClick={() => router.back()}
              disabled={isProcessing}
            >
              Cancel
            </Button>
          </div>

          <p className="text-xs text-center text-slate-400">
            Payments are processed securely via Razorpay.
          </p>
        </CardContent>
      </Card>
    </div>
  )
}

export default function CheckoutPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center">Loading checkout...</div>}>
      <CheckoutContent />
    </Suspense>
  )
}
