"use client";

import type { ReactNode } from "react";
import { motion } from "framer-motion";

export type RevealDirection = "up" | "left" | "right";

export interface ScrollRevealProps {
  children: ReactNode;
  direction?: RevealDirection;
  delay?: number;
  distance?: number;
  className?: string;
}

export function ScrollReveal({
  children,
  direction = "up",
  delay = 0,
  distance = 28,
  className,
}: ScrollRevealProps) {
  const initialOffset =
    direction === "left"
      ? { x: -distance, y: 0 }
      : direction === "right"
      ? { x: distance, y: 0 }
      : { x: 0, y: distance };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.975, ...initialOffset }}
      whileInView={{ opacity: 1, scale: 1, x: 0, y: 0 }}
      viewport={{ once: false, amount: 0.08 }}
      transition={{
        duration: 0.58,
        delay,
        ease: [0.22, 1.06, 0.36, 1],
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

