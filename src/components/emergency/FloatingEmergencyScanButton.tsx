"use client"

import { useRouter } from "next/navigation"
import { Scan } from "lucide-react"
import { motion } from "framer-motion"

export function FloatingEmergencyScanButton() {
  const router = useRouter()

  return (
    <motion.button
      drag
      dragMomentum={false}
      onClick={() => router.push("/emergency-scan")}
      initial={{ scale: 0 }}
      animate={{ scale: 1 }}
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      className="fixed bottom-[86px] right-5 z-40 flex h-13 w-13 items-center justify-center rounded-full bg-[#0e1f3d] text-white shadow-lg shadow-[#0e1f3d]/25 ring-2 ring-white focus:outline-none focus:ring-[#2855FF] cursor-grab active:cursor-grabbing"
    >
      <Scan className="h-5 w-5 pointer-events-none" />
      <span className="absolute -top-1.5 -right-1 flex items-center justify-center rounded-full bg-[#2855FF] px-1.5 py-0.5 text-[9px] font-semibold leading-none ring-2 ring-white pointer-events-none">
        SCAN
      </span>
    </motion.button>
  )
}
