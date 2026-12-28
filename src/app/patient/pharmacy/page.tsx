"use client"

import React, { useState, useEffect, useRef } from "react"
import { useRouter } from "next/navigation"
import { motion, useReducedMotion } from "framer-motion"
import { ShoppingBag, Plus, Minus, Trash2, Clock, CheckCircle, Truck, Package, XCircle, Search, ChevronDown, MapPin } from "lucide-react"
import Box from "@mui/material/Box"
import Divider from "@mui/material/Divider"
import IconButton from "@mui/material/IconButton"
import MuiButton from "@mui/material/Button"
import Paper from "@mui/material/Paper"
import Stack from "@mui/material/Stack"
import TextField from "@mui/material/TextField"
import Tooltip from "@mui/material/Tooltip"
import Typography from "@mui/material/Typography"
import api from "@/lib/apiClient"
import { toast } from "react-hot-toast"

const SearchableMedicineSelect = ({
  availableMedicines,
  selectedId,
  onChange,
}: {
  availableMedicines: any[]
  selectedId: string
  onChange: (id: string) => void
}) => {
  const [search, setSearch] = useState("")
  const [isOpen, setIsOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!isOpen) return
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [isOpen])

  const selectedMed = availableMedicines.find((m) => m._id === selectedId)
  const displayValue = selectedMed
    ? `${selectedMed.name} ${selectedMed.mg ? `(${selectedMed.mg}mg)` : ""} · ₹${Math.round(selectedMed.price * (1 - (selectedMed.discount || 0) / 100))}`
    : ""

  const filtered = availableMedicines.filter((m) =>
    m.name.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <Box ref={containerRef} sx={{ position: "relative", width: "100%" }}>
      <Box
        role="button"
        tabIndex={0}
        onClick={() => setIsOpen((prev) => !prev)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault()
            setIsOpen((prev) => !prev)
          }
        }}
        sx={{
          height: 40,
          px: 1.5,
          borderRadius: "10px",
          bgcolor: "#FFFFFF",
          border: isOpen ? "1.5px solid #2855FF" : "1px solid #DCE7F5",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 1,
          cursor: "pointer",
          transition: "border-color 160ms ease",
          "&:hover": { borderColor: isOpen ? "#2855FF" : "#B6CCF8" },
        }}
      >
        <Typography
          sx={{
            fontSize: 13.5,
            fontWeight: selectedMed ? 500 : 400,
            color: selectedMed ? "#0b1d3a" : "#94A3B8",
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
          }}
        >
          {displayValue || "Select a medicine"}
        </Typography>
        <ChevronDown
          size={15}
          strokeWidth={1.85}
          color="#64748B"
          style={{
            flexShrink: 0,
            transform: isOpen ? "rotate(180deg)" : "rotate(0deg)",
            transition: "transform 160ms ease",
          }}
        />
      </Box>

      {isOpen && (
        <Paper
          elevation={0}
          sx={{
            position: "absolute",
            zIndex: 30,
            left: 0,
            right: 0,
            mt: 0.75,
            borderRadius: "12px",
            border: "1px solid #DCE7F5",
            bgcolor: "#FFFFFF",
            boxShadow: "0 16px 36px -14px rgba(11, 29, 58, 0.2)",
            maxHeight: 240,
            display: "flex",
            flexDirection: "column",
            overflow: "hidden",
          }}
        >
          <Box
            sx={{
              px: 1.5,
              py: 1,
              borderBottom: "1px solid #EEF3FA",
              bgcolor: "#F8FAFF",
              display: "flex",
              alignItems: "center",
              gap: 1,
            }}
          >
            <Search size={14} strokeWidth={1.85} color="#898D94" />
            <input
              type="text"
              className="w-full text-sm text-[#0b1d3a] placeholder:text-[#94A3B8] outline-none bg-transparent"
              placeholder="Search medicine..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              autoFocus
            />
          </Box>
          <Box sx={{ overflowY: "auto", flex: 1 }}>
            {filtered.map((med) => {
              const discount = med.discount || 0
              const discountedPrice = Math.round(med.price * (1 - discount / 100))
              return (
                <Box
                  key={med._id}
                  onClick={() => {
                    onChange(med._id)
                    setIsOpen(false)
                    setSearch("")
                  }}
                  sx={{
                    px: 1.5,
                    py: 1.1,
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 1,
                    borderBottom: "1px solid #F8FAFC",
                    "&:hover": { bgcolor: "#F4F8FF" },
                    "&:last-of-type": { borderBottom: "none" },
                  }}
                >
                  <Typography sx={{ fontSize: 13.5, fontWeight: 500, color: "#0b1d3a" }}>
                    {med.name}
                    {med.mg && (
                      <Box component="span" sx={{ ml: 0.75, fontSize: 12, color: "#64748B", fontWeight: 400 }}>
                        ({med.mg}mg)
                      </Box>
                    )}
                  </Typography>
                  <Typography sx={{ fontSize: 13, fontWeight: 600, color: "#2855FF", fontVariantNumeric: "tabular-nums" }}>
                    ₹{discountedPrice}
                  </Typography>
                </Box>
              )
            })}
            {filtered.length === 0 && (
              <Typography sx={{ p: 2, textAlign: "center", fontSize: 13, color: "#898D94" }}>
                No medicines found
              </Typography>
            )}
          </Box>
        </Paper>
      )}
    </Box>
  )
}

export default function PatientPharmacy() {
  const prefersReducedMotion = useReducedMotion()
  const router = useRouter()
  const [orders, setOrders] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const [cart, setCart] = useState<Array<Record<string, any>>>([
    { medicineId: "", medicineName: "", quantity: 1, maxQty: 1, price: 0 },
  ])
  const [deliveryAddress, setDeliveryAddress] = useState("")
  const [availableMedicines, setAvailableMedicines] = useState<any[]>([])

  const fetchOrdersAndStock = async () => {
    try {
      setIsLoading(true)
      const [ordersRes, stockRes] = await Promise.all([
        api.get("/medicine-orders/patient"),
        api.get("/medicine-stock"),
      ])
      if (ordersRes.data.success) {
        setOrders(ordersRes.data.data)
      }
      if (stockRes.data.success) {
        setAvailableMedicines(
          stockRes.data.data.filter((m: any) => m.quantity > 0 && m.isActive !== false)
        )
      }
    } catch (error) {
      console.error(error)
      toast.error("Failed to load data")
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchOrdersAndStock()

    const handleOrderUpdate = () => fetchOrdersAndStock()
    const handleStockUpdate = () => fetchOrdersAndStock()

    window.addEventListener("orderStatusUpdated", handleOrderUpdate)
    window.addEventListener("medicineStockUpdated", handleStockUpdate)

    return () => {
      window.removeEventListener("orderStatusUpdated", handleOrderUpdate)
      window.removeEventListener("medicineStockUpdated", handleStockUpdate)
    }
  }, [])

  const handleAddToCart = () => {
    setCart([...cart, { medicineId: "", medicineName: "", quantity: 1, maxQty: 1, price: 0 }])
  }

  const handleRemoveFromCart = (index: number) => {
    const newCart = [...cart]
    newCart.splice(index, 1)
    setCart(newCart)
  }

  const handleMedicineSelect = (index: number, medicineId: string) => {
    const med = availableMedicines.find((m) => m._id === medicineId)
    const newCart = [...cart]
    if (med) {
      const discount = med.discount || 0
      const discountedPrice = Math.round(med.price * (1 - discount / 100))
      newCart[index] = {
        ...newCart[index],
        medicineId: med._id,
        medicineName: med.name,
        maxQty: med.quantity,
        price: discountedPrice,
        originalPrice: med.price,
        discount: med.discount,
        quantity: 1,
      }
    } else {
      newCart[index] = { medicineId: "", medicineName: "", quantity: 1, maxQty: 1, price: 0 }
    }
    setCart(newCart)
  }

  const handleCartChange = (index: number, field: string, value: any) => {
    const newCart = [...cart]
    newCart[index][field] = value
    setCart(newCart)
  }

  const cartTotal = cart.reduce((total, item) => total + item.price * item.quantity, 0)

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault()

    const validItems = cart.filter((item) => item.medicineId)
    if (validItems.length === 0) {
      return toast.error("Please add at least one medicine")
    }
    if (!deliveryAddress.trim()) {
      return toast.error("Please provide a delivery address")
    }

    try {
      setIsSubmitting(true)
      const res = await api.post("/medicine-orders", {
        items: validItems,
        deliveryAddress,
      })
      if (res.data.success) {
        toast.success("Order placed, redirecting to payment...")
        const orderId = res.data.data._id

        const paymentRes = await api.post("/payment/checkout", {
          itemId: orderId,
          type: "medicine_order",
        })

        if (paymentRes.data.success) {
          router.push(paymentRes.data.data.url)
        } else {
          toast.error("Failed to initiate payment")
        }
      }
    } catch (error: any) {
      console.error("Order error:", error.response?.data || error.message || error)
      toast.error(error.response?.data?.message || "Failed to place order")
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDeleteOrder = async (id: string) => {
    if (!window.confirm("Are you sure you want to cancel and delete this order?")) return
    const previous = orders
    setOrders((prev) => prev.filter((o) => o._id !== id))
    try {
      const res = await api.delete(`/medicine-orders/${id}`)
      if (res.data.success) {
        toast.success("Order deleted successfully")
        fetchOrdersAndStock()
      }
    } catch (error: any) {
      console.error(error)
      setOrders(previous)
      toast.error(error.response?.data?.message || "Failed to delete order")
    }
  }

  const getStatusMeta = (status: string) => {
    switch (status) {
      case "pending":
        return { label: "Pending approval", dot: "#F59E0B", text: "#B45309", bg: "#FFFBEB", border: "#FDE68A", icon: <Clock size={14} strokeWidth={1.85} /> }
      case "confirmed":
        return { label: "Confirmed", dot: "#2855FF", text: "#1E44D9", bg: "#EEF4FF", border: "#D4E2FF", icon: <CheckCircle size={14} strokeWidth={1.85} /> }
      case "out_for_delivery":
        return { label: "Out for delivery", dot: "#2855FF", text: "#1E44D9", bg: "#EEF4FF", border: "#D4E2FF", icon: <Truck size={14} strokeWidth={1.85} /> }
      case "delivered":
        return { label: "Delivered", dot: "#10B981", text: "#047857", bg: "#ECFDF5", border: "#A7F3D0", icon: <Package size={14} strokeWidth={1.85} /> }
      case "cancelled":
        return { label: "Cancelled", dot: "#EF4444", text: "#B91C1C", bg: "#FEF2F2", border: "#FECACA", icon: <XCircle size={14} strokeWidth={1.85} /> }
      default:
        return { label: status, dot: "#64748B", text: "#475569", bg: "#F8FAFC", border: "#E2E8F0", icon: <Clock size={14} strokeWidth={1.85} /> }
    }
  }

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 3, pb: 5 }}>
      {/* Header */}
      <Stack
        direction={{ xs: "column", sm: "row" }}
        spacing={2}
        sx={{ alignItems: { sm: "flex-end" }, justifyContent: "space-between" }}
      >
        <Box>
          <Typography
            component="h1"
            sx={{
              fontFamily: "var(--font-display), sans-serif",
              fontSize: { xs: 22, sm: 26 },
              fontWeight: 600,
              letterSpacing: "-0.02em",
              color: "#0b1d3a",
              lineHeight: 1.2,
            }}
          >
            Pharmacy Delivery
          </Typography>
          <Typography sx={{ fontSize: 14, color: "#5B6B8A", mt: 0.5 }}>
            Order prescribed and over-the-counter medicines directly to your doorstep
          </Typography>
        </Box>
        <Typography
          sx={{
            fontSize: 13,
            fontWeight: 500,
            color: "#5B6B8A",
            fontVariantNumeric: "tabular-nums",
            flexShrink: 0,
          }}
        >
          {orders.length} {orders.length === 1 ? "order" : "orders"}
        </Typography>
      </Stack>

      {/* Main 2-Column Workspace */}
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", lg: "5fr 7fr" },
          gap: 3,
          alignItems: "start",
        }}
      >
        {/* Left: Place New Order */}
        <Paper
          elevation={0}
          sx={{
            position: { lg: "sticky" },
            top: { lg: 20 },
            borderRadius: "16px",
            border: "1px solid #DCE7F5",
            bgcolor: "#FFFFFF",
            overflow: "visible",
          }}
        >
          <Box
            sx={{
              px: 3,
              py: 2.25,
              borderBottom: "1px solid #EEF3FA",
              bgcolor: "#F8FAFF",
              borderRadius: "16px 16px 0 0",
              display: "flex",
              alignItems: "center",
              gap: 1.5,
            }}
          >
            <Box
              sx={{
                width: 36,
                height: 36,
                borderRadius: "10px",
                bgcolor: "#EEF4FF",
                border: "1px solid #D4E2FF",
                color: "#2855FF",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <ShoppingBag size={18} strokeWidth={1.85} />
            </Box>
            <Box>
              <Typography sx={{ fontSize: 16, fontWeight: 600, color: "#0b1d3a" }}>
                Place new order
              </Typography>
              <Typography sx={{ fontSize: 12.5, color: "#5B6B8A" }}>
                Select medicines and enter delivery address
              </Typography>
            </Box>
          </Box>

          <Box component="form" onSubmit={handleSubmitOrder} sx={{ p: 3 }}>
            <Stack spacing={2.5}>
              {/* Medicines List */}
              <Box>
                <Typography sx={{ fontSize: 12.5, fontWeight: 600, color: "#334155", mb: 1 }}>
                  Medicines required
                </Typography>

                <Stack spacing={1.25}>
                  {cart.map((item, index) => (
                    <Box
                      key={index}
                      sx={{
                        p: 1.5,
                        borderRadius: "12px",
                        bgcolor: "#F8FAFF",
                        border: "1px solid #E2E8F0",
                      }}
                    >
                      <Stack spacing={1.25}>
                        <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
                          <Box sx={{ flex: 1, minWidth: 0 }}>
                            <SearchableMedicineSelect
                              availableMedicines={availableMedicines}
                              selectedId={item.medicineId}
                              onChange={(val) => handleMedicineSelect(index, val)}
                            />
                          </Box>
                          {cart.length > 1 && (
                            <Tooltip title="Remove item">
                              <IconButton
                                type="button"
                                size="small"
                                aria-label="Remove item"
                                onClick={() => handleRemoveFromCart(index)}
                                sx={{
                                  width: 32,
                                  height: 32,
                                  borderRadius: "8px",
                                  color: "#898D94",
                                  "&:hover": { bgcolor: "#FEF2F2", color: "#B91C1C" },
                                }}
                              >
                                <Trash2 size={15} strokeWidth={1.85} />
                              </IconButton>
                            </Tooltip>
                          )}
                        </Stack>

                        <Stack direction="row" sx={{ alignItems: "center", justifyContent: "space-between" }}>
                          <Stack direction="row" spacing={0.75} sx={{ alignItems: "center" }}>
                            <Typography sx={{ fontSize: 12, fontWeight: 500, color: "#64748B", mr: 0.5 }}>
                              Qty
                            </Typography>
                            <IconButton
                              type="button"
                              size="small"
                              disabled={!item.medicineId || item.quantity <= 1}
                              onClick={() => handleCartChange(index, "quantity", Math.max(1, item.quantity - 1))}
                              sx={{
                                width: 28,
                                height: 28,
                                borderRadius: "7px",
                                border: "1px solid #DCE7F5",
                                bgcolor: "#FFFFFF",
                                color: "#0b1d3a",
                              }}
                            >
                              <Minus size={13} strokeWidth={2} />
                            </IconButton>
                            <Typography
                              sx={{
                                minWidth: 24,
                                textAlign: "center",
                                fontSize: 13.5,
                                fontWeight: 600,
                                color: "#0b1d3a",
                                fontVariantNumeric: "tabular-nums",
                              }}
                            >
                              {item.quantity}
                            </Typography>
                            <IconButton
                              type="button"
                              size="small"
                              disabled={!item.medicineId || item.quantity >= (item.maxQty || 1)}
                              onClick={() =>
                                handleCartChange(index, "quantity", Math.min(item.maxQty || 1, item.quantity + 1))
                              }
                              sx={{
                                width: 28,
                                height: 28,
                                borderRadius: "7px",
                                border: "1px solid #DCE7F5",
                                bgcolor: "#FFFFFF",
                                color: "#0b1d3a",
                              }}
                            >
                              <Plus size={13} strokeWidth={2} />
                            </IconButton>
                          </Stack>

                          {item.medicineId && (
                            <Typography
                              sx={{
                                fontSize: 14,
                                fontWeight: 600,
                                color: "#0b1d3a",
                                fontVariantNumeric: "tabular-nums",
                              }}
                            >
                              ₹{item.price * item.quantity}
                            </Typography>
                          )}
                        </Stack>
                      </Stack>
                    </Box>
                  ))}

                  <MuiButton
                    type="button"
                    variant="outlined"
                    size="small"
                    onClick={handleAddToCart}
                    startIcon={<Plus size={14} strokeWidth={2} />}
                    sx={{
                      height: 36,
                      borderRadius: "9px",
                      borderColor: "#DCE7F5",
                      color: "#2855FF",
                      bgcolor: "#FFFFFF",
                      fontSize: 13,
                      fontWeight: 500,
                      textTransform: "none",
                      "&:hover": { borderColor: "#2855FF", bgcolor: "#F8FAFF" },
                    }}
                  >
                    Add another medicine
                  </MuiButton>
                </Stack>
              </Box>

              {/* Delivery Address */}
              <Box>
                <Typography
                  component="label"
                  htmlFor="pharmacyAddress"
                  sx={{ display: "block", fontSize: 12.5, fontWeight: 600, color: "#334155", mb: 0.75 }}
                >
                  Delivery address
                </Typography>
                <TextField
                  id="pharmacyAddress"
                  fullWidth
                  multiline
                  minRows={2}
                  size="small"
                  placeholder="Enter your full home address"
                  value={deliveryAddress}
                  onChange={(e) => setDeliveryAddress(e.target.value)}
                  sx={{
                    "& .MuiOutlinedInput-root": {
                      borderRadius: "10px",
                      bgcolor: "#F8FAFF",
                      fontSize: 13.5,
                      "& fieldset": { borderColor: "#DCE7F5" },
                      "&:hover fieldset": { borderColor: "#B6CCF8" },
                      "&.Mui-focused fieldset": { borderColor: "#2855FF", borderWidth: "1.5px" },
                      "&.Mui-focused": { bgcolor: "#FFFFFF" },
                    },
                  }}
                />
              </Box>

              {/* Total + Submit */}
              <Box sx={{ pt: 2, borderTop: "1px solid #EEF3FA" }}>
                <Stack direction="row" sx={{ alignItems: "center", justifyContent: "space-between", mb: 2 }}>
                  <Typography sx={{ fontSize: 14, fontWeight: 500, color: "#5B6B8A" }}>
                    Total amount
                  </Typography>
                  <Typography
                    sx={{
                      fontSize: 22,
                      fontWeight: 700,
                      color: "#0b1d3a",
                      fontVariantNumeric: "tabular-nums",
                    }}
                  >
                    ₹{cartTotal}
                  </Typography>
                </Stack>

                <MuiButton
                  type="submit"
                  fullWidth
                  variant="contained"
                  disableElevation
                  disabled={isSubmitting}
                  sx={{
                    height: 44,
                    borderRadius: "10px",
                    bgcolor: "#2855FF",
                    color: "#FFFFFF",
                    fontSize: 14,
                    fontWeight: 500,
                    textTransform: "none",
                    "&:hover": { bgcolor: "#1E44D9" },
                    "&.Mui-disabled": { bgcolor: "#CBD5E1", color: "#FFFFFF" },
                  }}
                >
                  {isSubmitting ? "Placing Order..." : "Confirm Order"}
                </MuiButton>
              </Box>
            </Stack>
          </Box>
        </Paper>

        {/* Right: Order History */}
        <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
          <Typography sx={{ fontSize: 16, fontWeight: 600, color: "#0b1d3a" }}>
            Your orders
          </Typography>

          {isLoading ? (
            <Box sx={{ py: 8, textAlign: "center" }}>
              <div className="h-9 w-9 mx-auto animate-spin rounded-full border-3 border-[#2855FF] border-t-transparent mb-3" />
              <Typography sx={{ fontSize: 14, color: "#5B6B8A" }}>Loading orders...</Typography>
            </Box>
          ) : orders.length === 0 ? (
            <Paper
              elevation={0}
              sx={{
                textAlign: "center",
                py: 8,
                px: 3,
                bgcolor: "#FFFFFF",
                border: "1px dashed #DCE7F5",
                borderRadius: "16px",
              }}
            >
              <Box
                sx={{
                  display: "inline-flex",
                  width: 48,
                  height: 48,
                  alignItems: "center",
                  justifyContent: "center",
                  borderRadius: "12px",
                  bgcolor: "#F8FAFF",
                  border: "1px solid #EEF3FA",
                  mb: 1.75,
                }}
              >
                <Package size={22} strokeWidth={1.75} color="#898D94" />
              </Box>
              <Typography sx={{ fontSize: 16.5, fontWeight: 600, color: "#0b1d3a" }}>
                No orders yet
              </Typography>
              <Typography sx={{ fontSize: 13.5, color: "#5B6B8A", mt: 0.5 }}>
                Orders you place on the left will appear here with live delivery status
              </Typography>
            </Paper>
          ) : (
            <Stack spacing={2}>
              {orders.map((order, idx) => {
                const statusMeta = getStatusMeta(order.status)
                const shortId = order._id.substring(order._id.length - 8).toUpperCase()
                return (
                  <motion.div
                    key={order._id}
                    initial={prefersReducedMotion ? false : { opacity: 0, x: 22 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.36, delay: Math.min(idx * 0.05, 0.25), ease: [0.22, 1, 0.36, 1] }}
                  >
                    <Paper
                      elevation={0}
                      sx={{
                        borderRadius: "16px",
                        border: "1px solid #DCE7F5",
                        bgcolor: "#FFFFFF",
                        overflow: "hidden",
                      }}
                    >
                      {/* Order Header */}
                      <Box
                        sx={{
                          px: { xs: 2.25, sm: 3 },
                          py: 1.75,
                          bgcolor: "#F8FAFF",
                          borderBottom: "1px solid #EEF3FA",
                        }}
                      >
                        <Stack
                          direction={{ xs: "column", sm: "row" }}
                          spacing={1.5}
                          sx={{ alignItems: { sm: "center" }, justifyContent: "space-between" }}
                        >
                          <Box>
                            <Typography sx={{ fontSize: 13, fontWeight: 600, color: "#0b1d3a", fontVariantNumeric: "tabular-nums" }}>
                              Order #{shortId}
                            </Typography>
                            <Typography sx={{ fontSize: 12, color: "#64748B", mt: 0.2, fontVariantNumeric: "tabular-nums" }}>
                              {new Date(order.createdAt).toLocaleDateString()} at {new Date(order.createdAt).toLocaleTimeString()}
                            </Typography>
                          </Box>

                          <Stack direction="row" spacing={1.25} sx={{ alignItems: "center" }}>
                            <Box
                              sx={{
                                display: "inline-flex",
                                alignItems: "center",
                                gap: 0.75,
                                px: 1.25,
                                py: 0.4,
                                borderRadius: "999px",
                                bgcolor: statusMeta.bg,
                                border: `1px solid ${statusMeta.border}`,
                                color: statusMeta.text,
                              }}
                            >
                              {statusMeta.icon}
                              <Typography sx={{ fontSize: 11.5, fontWeight: 600, lineHeight: 1 }}>
                                {statusMeta.label}
                              </Typography>
                            </Box>

                            <Typography
                              sx={{
                                fontSize: 12,
                                fontWeight: 600,
                                color: order.paymentStatus === "paid" ? "#047857" : "#B45309",
                                fontVariantNumeric: "tabular-nums",
                              }}
                            >
                              {order.paymentStatus === "paid" ? `Paid ₹${order.totalAmount || 0}` : "Payment pending"}
                            </Typography>

                            <Tooltip title="Delete order">
                              <IconButton
                                size="small"
                                aria-label="Delete order"
                                onClick={() => handleDeleteOrder(order._id)}
                                sx={{
                                  width: 30,
                                  height: 30,
                                  borderRadius: "8px",
                                  color: "#898D94",
                                  "&:hover": { bgcolor: "#FEF2F2", color: "#B91C1C" },
                                }}
                              >
                                <Trash2 size={14.5} strokeWidth={1.85} />
                              </IconButton>
                            </Tooltip>
                          </Stack>
                        </Stack>
                      </Box>

                      {/* Order Body */}
                      <Box sx={{ p: { xs: 2.25, sm: 3 } }}>
                        <Box
                          sx={{
                            display: "grid",
                            gridTemplateColumns: { xs: "1fr", md: "1.2fr 1fr" },
                            gap: 2.5,
                          }}
                        >
                          <Box>
                            <Typography sx={{ fontSize: 12.5, fontWeight: 600, color: "#5B6B8A", mb: 1 }}>
                              Items
                            </Typography>
                            <Stack spacing={1}>
                              {order.items.map((item: any, itemIdx: number) => (
                                <Box key={itemIdx}>
                                  {itemIdx > 0 && <Divider sx={{ borderColor: "#F1F5F9", mb: 1 }} />}
                                  <Stack direction="row" sx={{ alignItems: "center", justifyContent: "space-between", gap: 1 }}>
                                    <Typography sx={{ fontSize: 13.5, fontWeight: 500, color: "#0b1d3a" }}>
                                      {item.medicineName}
                                    </Typography>
                                    <Stack direction="row" spacing={1.5} sx={{ alignItems: "center", flexShrink: 0 }}>
                                      <Typography sx={{ fontSize: 12, fontWeight: 500, color: "#64748B", fontVariantNumeric: "tabular-nums" }}>
                                        Qty {item.quantity}
                                      </Typography>
                                      {item.price > 0 && (
                                        <Typography sx={{ fontSize: 13.5, fontWeight: 600, color: "#0b1d3a", fontVariantNumeric: "tabular-nums", minWidth: 44, textAlign: "right" }}>
                                          ₹{item.price * item.quantity}
                                        </Typography>
                                      )}
                                    </Stack>
                                  </Stack>
                                </Box>
                              ))}
                            </Stack>
                          </Box>

                          <Box>
                            <Typography sx={{ fontSize: 12.5, fontWeight: 600, color: "#5B6B8A", mb: 1 }}>
                              Delivery address
                            </Typography>
                            <Paper
                              elevation={0}
                              sx={{
                                p: 1.5,
                                borderRadius: "10px",
                                bgcolor: "#F8FAFF",
                                border: "1px solid #EEF3FA",
                                display: "flex",
                                alignItems: "flex-start",
                                gap: 1,
                              }}
                            >
                              <MapPin size={14} strokeWidth={1.85} color="#64748B" style={{ marginTop: 2, flexShrink: 0 }} />
                              <Typography sx={{ fontSize: 13, color: "#334155", lineHeight: 1.5 }}>
                                {order.deliveryAddress}
                              </Typography>
                            </Paper>
                          </Box>
                        </Box>
                      </Box>
                    </Paper>
                  </motion.div>
                )
              })}
            </Stack>
          )}
        </Box>
      </Box>
    </Box>
  )
}
