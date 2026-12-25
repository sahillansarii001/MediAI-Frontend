"use client";

import { useEffect, type CSSProperties, type RefObject } from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";

type ScrollEntry = {
  el: HTMLElement;
  mode: "sticky" | "entry";
};

const registry = new Set<ScrollEntry>();
let listenersAttached = false;
let rafId = 0;

function flushScrollProgress() {
  rafId = 0;
  const vh = window.innerHeight || 1;

  registry.forEach(({ el, mode }) => {
    const rect = el.getBoundingClientRect();
    let progress = 0;

    if (mode === "sticky") {
      const scrollable = Math.max(el.offsetHeight - vh, 1);
      progress = Math.min(1, Math.max(0, -rect.top / scrollable));
    } else {
      progress = Math.min(1, Math.max(0, (vh - rect.top) / (vh * 0.92)));
    }

    el.style.setProperty("--p", progress.toFixed(4));
  });
}

function onScrollOrResize() {
  if (!rafId) {
    rafId = requestAnimationFrame(flushScrollProgress);
  }
}

function ensureGlobalScrollEngine() {
  if (listenersAttached) return;
  listenersAttached = true;
  window.addEventListener("scroll", onScrollOrResize, { passive: true });
  window.addEventListener("resize", onScrollOrResize, { passive: true });
}

function teardownIfEmpty() {
  if (registry.size > 0 || !listenersAttached) return;
  listenersAttached = false;
  window.removeEventListener("scroll", onScrollOrResize);
  window.removeEventListener("resize", onScrollOrResize);
  if (rafId) {
    cancelAnimationFrame(rafId);
    rafId = 0;
  }
}

/**
 * Registers an element with the single coordinated rAF scroll loop.
 * Writes `--p` (0..1) directly to the DOM element with ZERO React re-renders.
 */
export function useScrollProgressVar(
  ref: RefObject<HTMLElement | null>,
  mode: "sticky" | "entry" = "sticky"
) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mq.matches) {
      el.style.setProperty("--p", "1");
      return;
    }

    const entry: ScrollEntry = { el, mode };
    registry.add(entry);
    ensureGlobalScrollEngine();
    flushScrollProgress();

    return () => {
      registry.delete(entry);
      teardownIfEmpty();
    };
  }, [ref, mode]);
}

export function ScrollRevealText({
  text,
  mode = "navy",
  offset = 0,
  span = 0.72,
  className = "",
}: {
  text: string;
  mode?: "navy" | "white" | "statement";
  offset?: number;
  span?: number;
  className?: string;
}) {
  const chars = Array.from(text);
  const charClass =
    mode === "statement"
      ? "reveal-char-statement"
      : mode === "white"
      ? "reveal-char-white"
      : "reveal-char";

  return (
    <span className={className} aria-label={text}>
      {chars.map((char, i) => {
        if (char === " ") return " ";
        const start = offset + (i / Math.max(chars.length, 1)) * span;
        return (
          <span
            key={i}
            aria-hidden="true"
            className={charClass}
            style={{ "--start": start.toFixed(3) } as CSSProperties}
          >
            {char}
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
  const classes = `group relative inline-flex items-center gap-3.5 h-12 pl-6 pr-2 rounded-full text-sm font-medium transition-[background-color,border-color,color] duration-200 ${
    isPrimary
      ? "bg-[#0B1D3A] text-white hover:bg-[#14294F]"
      : "bg-white/95 border border-[#DCE7F5] text-[#0B1D3A] hover:border-[#3F7CFF]"
  }`;

  const inner = (
    <>
      <span>{label}</span>
      <span className="relative inline-flex h-8 w-8 items-center justify-center rounded-full shrink-0">
        <span className="absolute h-2.5 w-2.5 rounded-full bg-[#2FE0D0] transition-[width,height] duration-250 ease-out group-hover:h-8 group-hover:w-8" />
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
