"use client";

import { useEffect, useState, type RefObject } from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";

export function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const handler = (e: MediaQueryListEvent) => setReduced(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);

  return reduced;
}

export function useSectionScrollProgress(ref: RefObject<HTMLElement | null>): number {
  const [progress, setProgress] = useState(0);
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    if (reduced) {
      setProgress(1);
      return;
    }

    let rafId = 0;

    const update = () => {
      const el = ref.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const total = Math.max(el.offsetHeight - window.innerHeight, 1);
      const raw = -rect.top / total;
      const clamped = Math.min(1, Math.max(0, raw));
      setProgress(clamped);
    };

    const onScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [ref, reduced]);

  return progress;
}

export function useViewportEntryProgress(ref: RefObject<HTMLElement | null>): number {
  const [progress, setProgress] = useState(0);
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    if (reduced) {
      setProgress(1);
      return;
    }

    let rafId = 0;

    const update = () => {
      const el = ref.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      const raw = (vh - rect.top) / (vh * 0.95);
      setProgress(Math.min(1, Math.max(0, raw)));
    };

    const onScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [ref, reduced]);

  return progress;
}

export function LetterReveal({
  text,
  progress,
  className = "",
  highlightMode = "navy",
}: {
  text: string;
  progress: number;
  className?: string;
  highlightMode?: "navy" | "white" | "statement";
}) {
  const chars = Array.from(text);

  return (
    <span className={className} aria-label={text}>
      {chars.map((char, i) => {
        const start = (i / Math.max(chars.length, 1)) * 0.72;
        const local = Math.min(1, Math.max(0, (progress - start) / 0.28));

        let color = "#0B1D3A";
        if (highlightMode === "white") {
          color = local < 0.35 ? "rgba(255,255,255,0.22)" : "#FFFFFF";
        } else if (highlightMode === "statement") {
          if (local < 0.28) color = "rgba(255,255,255,0.45)";
          else if (local < 0.68) color = "#3F7CFF";
          else color = "#0B1D3A";
        } else {
          color = local < 0.4 ? "rgba(11,29,58,0.2)" : "#0B1D3A";
        }

        const blurPx = highlightMode === "statement" ? (1 - local) * 6 : (1 - local) * 2;
        const translateY = (1 - local) * 8;

        return (
          <span
            key={i}
            aria-hidden="true"
            style={{
              color,
              opacity: highlightMode === "statement" ? 0.35 + local * 0.65 : 0.28 + local * 0.72,
              filter: blurPx > 0.15 ? `blur(${blurPx.toFixed(1)}px)` : "none",
              transform: `translate3d(0, ${translateY.toFixed(1)}px, 0)`,
              display: char === " " ? "inline" : "inline-block",
              transition: "color 120ms linear",
            }}
          >
            {char === " " ? " " : char}
          </span>
        );
      })}
    </span>
  );
}

export function HaldenActionButton({
  href,
  label,
  variant = "primary",
  onClick,
}: {
  href?: string;
  label: string;
  variant?: "primary" | "secondary";
  onClick?: () => void;
}) {
  const isPrimary = variant === "primary";
  const classes = `group relative inline-flex items-center gap-3.5 h-12 pl-6 pr-2 rounded-full text-sm font-medium transition-[background-color,border-color,color,transform] duration-200 ${
    isPrimary
      ? "bg-[#0B1D3A] text-white hover:bg-[#14294F]"
      : "bg-white/95 border border-[#DCE7F5] text-[#0B1D3A] hover:border-[#3F7CFF]"
  }`;

  const inner = (
    <>
      <span>{label}</span>
      <span className="relative inline-flex h-8 w-8 items-center justify-center rounded-full shrink-0">
        <span className="absolute h-2.5 w-2.5 rounded-full bg-[#2FE0D0] transition-[transform,width,height] duration-300 ease-out group-hover:h-8 group-hover:w-8" />
        <ChevronRight
          size={15}
          strokeWidth={2}
          className="relative z-10 text-[#0B1D3A] opacity-0 scale-75 transition-[opacity,transform] duration-200 group-hover:opacity-100 group-hover:scale-100"
        />
      </span>
    </>
  );

  if (href?.startsWith("#")) {
    return (
      <a href={href} className={classes}>
        {inner}
      </a>
    );
  }

  if (href) {
    return (
      <Link href={href} className={classes}>
        {inner}
      </Link>
    );
  }

  return (
    <button type="button" onClick={onClick} className={`${classes} cursor-pointer`}>
      {inner}
    </button>
  );
}

