"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { motion, useReducedMotion } from "framer-motion";

interface DashboardRevealProps {
  children: ReactNode;
  delay?: number;
  className?: string;
}

export function DashboardReveal({ children, delay = 0, className }: DashboardRevealProps) {
  const prefersReducedMotion = useReducedMotion();

  if (prefersReducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 14, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{
        type: "spring",
        stiffness: 320,
        damping: 24,
        mass: 0.85,
        delay,
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

interface DashboardPageTransitionProps {
  children: ReactNode;
  className?: string;
}

export function DashboardPageTransition({ children, className }: DashboardPageTransitionProps) {
  const pathname = usePathname();
  const prefersReducedMotion = useReducedMotion();

  if (prefersReducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      key={pathname}
      initial={{ opacity: 0, x: 18, y: 12 }}
      animate={{ opacity: 1, x: 0, y: 0 }}
      transition={{
        duration: 0.36,
        ease: [0.22, 1, 0.36, 1],
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

