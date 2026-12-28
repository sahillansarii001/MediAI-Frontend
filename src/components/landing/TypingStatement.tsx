"use client";

import { Fragment, useEffect, useMemo, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";

interface TypingStatementProps {
  lines: readonly string[];
  className?: string;
  charDelayMs?: number;
}

export function TypingStatement({
  lines,
  className = "",
  charDelayMs = 18,
}: TypingStatementProps) {
  const prefersReducedMotion = useReducedMotion();
  const containerRef = useRef<HTMLParagraphElement | null>(null);
  const [visibleCount, setVisibleCount] = useState(0);
  const [isInView, setIsInView] = useState(false);

  const totalChars = useMemo(
    () => lines.reduce((sum, line) => sum + line.length, 0),
    [lines],
  );

  useEffect(() => {
    const element = containerRef.current;
    if (!element) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsInView(true);
        } else {
          setIsInView(false);
          setVisibleCount(0);
        }
      },
      { threshold: 0.25 },
    );

    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (prefersReducedMotion) {
      setVisibleCount(totalChars);
      return;
    }
    if (!isInView || visibleCount >= totalChars) return;

    const currentCharIndex = visibleCount;
    let remaining = currentCharIndex;
    let currentChar = "";
    for (const line of lines) {
      if (remaining < line.length) {
        currentChar = line[remaining];
        break;
      }
      remaining -= line.length;
    }

    const delay = currentChar === "," ? charDelayMs * 5 : currentChar === " " ? charDelayMs * 0.7 : charDelayMs;
    const timer = window.setTimeout(() => {
      setVisibleCount((count) => Math.min(count + 1, totalChars));
    }, delay);

    return () => window.clearTimeout(timer);
  }, [charDelayMs, isInView, lines, prefersReducedMotion, totalChars, visibleCount]);

  const effectiveCount = prefersReducedMotion ? totalChars : visibleCount;
  const isTyping = isInView && effectiveCount < totalChars;

  let remainingChars = effectiveCount;
  const renderedLines = lines.map((line) => {
    const take = Math.max(0, Math.min(line.length, remainingChars));
    remainingChars -= take;
    return line.slice(0, take);
  });

  const cursorLineIndex = lines.findIndex((_, index) => {
    if (effectiveCount === 0) return index === 0;
    const charsBeforeAndIncluding = lines
      .slice(0, index + 1)
      .reduce((sum, entry) => sum + entry.length, 0);
    return effectiveCount < charsBeforeAndIncluding || index === lines.length - 1;
  });

  return (
    <p ref={containerRef} className={`relative ${className}`} aria-label={lines.join(" ")}>
      {/* Reserve final layout height so typing never shifts centered text */}
      <span className="invisible select-none block" aria-hidden="true">
        {lines.map((line, index) => (
          <Fragment key={index}>
            {index > 0 && (
              <>
                {" "}
                <br />
              </>
            )}
            {line}
          </Fragment>
        ))}
      </span>

      <span className="absolute inset-0 block" aria-hidden="true">
        {renderedLines.map((text, index) => (
          <Fragment key={index}>
            {index > 0 && (
              <>
                {" "}
                <br />
              </>
            )}
            {text}
            {index === cursorLineIndex && (
              <span
                className={`inline-block w-[0.06em] h-[0.92em] ml-[0.06em] align-[-0.1em] rounded-full bg-[#2855FF] ${
                  isTyping ? "opacity-100" : "animate-pulse"
                }`}
              />
            )}
          </Fragment>
        ))}
      </span>
    </p>
  );
}
