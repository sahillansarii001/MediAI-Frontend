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
      initial={{ scale: 0, rotate: -14 }}
      animate={{ scale: 1, rotate: 0 }}
      transition={{ type: "spring", stiffness: 320, damping: 20 }}
      whileHover={{ scale: 1.08, y: -2 }}
      whileTap={{ scale: 0.9, rotate: -6 }}
      className="group fixed bottom-[86px] right-6 z-40 flex h-13 w-13 items-center justify-center rounded-full bg-[#2855FF] hover:bg-[#1E44D9] text-white shadow-lg shadow-[#2855FF]/30 ring-2 ring-white focus:outline-none focus:ring-[#2855FF] cursor-grab active:cursor-grabbing"
    >
      <Scan className="h-5 w-5 pointer-events-none transition-transform duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover:scale-110" />
      <span className="absolute -top-1.5 -right-1 flex items-center justify-center rounded-full bg-[#1E44D9] px-1.5 py-0.5 text-[9px] font-semibold leading-none ring-2 ring-white pointer-events-none transition-transform duration-300 delay-75 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover:scale-110">
        SCAN
      </span>
    </motion.button>
  )
}
