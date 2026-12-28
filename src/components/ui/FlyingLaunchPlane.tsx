"use client";

import { useRef, useState, useCallback, useEffect } from "react";
import { createPortal } from "react-dom";
import { motion, useReducedMotion } from "framer-motion";
import { Send } from "lucide-react";

export interface LaunchFlight {
  id: number;
  startX: number;
  startY: number;
  dx: number;
  dy: number;
}

export function FlyingPlaneOverlay({ flights }: { flights: LaunchFlight[] }) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted || typeof document === "undefined" || flights.length === 0) {
    return null;
  }

  return createPortal(
    <>
      {flights.map((flight) => (
        <motion.div
          key={flight.id}
          aria-hidden="true"
          initial={{
            x: 0,
            y: 0,
            scale: 1,
            rotate: 0,
            opacity: 1,
          }}
          animate={{
            x: [0, -10, flight.dx],
            y: [0, 8, flight.dy],
            scale: [1, 0.88, 1.15],
            rotate: [0, -16, 10],
            opacity: [1, 1, 0],
          }}
          transition={{
            duration: 1.45,
            times: [0, 0.16, 1],
            ease: [0.22, 1, 0.36, 1],
          }}
          style={{
            position: "fixed",
            left: flight.startX - 16,
            top: flight.startY - 16,
            width: 32,
            height: 32,
            zIndex: 9999,
            pointerEvents: "none",
            willChange: "transform, opacity",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            borderRadius: "9999px",
            background: "#2855FF",
            color: "#FFFFFF",
            boxShadow: "0 10px 26px -4px rgba(40, 85, 255, 0.55)",
          }}
        >
          <Send size={16} strokeWidth={2.1} />
        </motion.div>
      ))}
    </>,
    document.body
  );
}

export function useFlyingLaunch() {
  const iconRef = useRef<HTMLSpanElement>(null);
  const [flights, setFlights] = useState<LaunchFlight[]>([]);
  const prefersReducedMotion = useReducedMotion();

  const triggerLaunch = useCallback(() => {
    if (prefersReducedMotion || typeof window === "undefined") return;
    const el = iconRef.current;
    if (!el) return;

    const rect = el.getBoundingClientRect();
    const startX = rect.left + rect.width / 2;
    const startY = rect.top + rect.height / 2;
    const dx = window.innerWidth - startX + 48;
    const dy = -(startY + 48);
    const id = Date.now() + Math.random();

    setFlights((prev) => [...prev, { id, startX, startY, dx, dy }]);
    window.setTimeout(() => {
      setFlights((prev) => prev.filter((f) => f.id !== id));
    }, 1650);
  }, [prefersReducedMotion]);

  return { iconRef, flights, triggerLaunch };
}
