"use client";

import { Fragment, useEffect, useMemo, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";

interface TypingStatementProps {
  id?: string;
  lines: readonly string[];
  className?: string;
}

const clamp = (value: number, min: number, max: number) =>
  value < min ? min : value > max ? max : value;

export function TypingStatement({
  id = "statement",
  lines,
  className = "",
}: TypingStatementProps) {
  const prefersReducedMotion = useReducedMotion();
  const sectionRef = useRef<HTMLElement | null>(null);
  const [visibleCount, setVisibleCount] = useState(0);
  const [hasEntered, setHasEntered] = useState(false);

  const totalChars = useMemo(
    () => lines.reduce((sum, line) => sum + line.length, 0),
    [lines],
  );

  useEffect(() => {
    if (prefersReducedMotion) {
      setVisibleCount(totalChars);
      setHasEntered(true);
      return;
    }

    const section = sectionRef.current;
    if (!section) return;

    let rafId = 0;

    const updateProgress = () => {
      rafId = 0;
      const rect = section.getBoundingClientRect();
      const scrollableDistance = Math.max(section.offsetHeight - window.innerHeight, 1);

      // Start typing slightly before the sticky frame locks at the top, and finish
      // at 90% scroll so the full statement lingers briefly before scrolling away.
      const scrolled = -rect.top;
      const rawProgress = clamp(scrolled / scrollableDistance, 0, 1);
      const typingProgress = clamp(rawProgress / 0.9, 0, 1);

      setHasEntered(rect.top < window.innerHeight && rect.bottom > 0);
      setVisibleCount(Math.round(typingProgress * totalChars));
    };

    const scheduleUpdate = () => {
      if (!rafId) {
        rafId = requestAnimationFrame(updateProgress);
      }
    };

    updateProgress();
    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate, { passive: true });

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
    };
  }, [prefersReducedMotion, totalChars]);

  const effectiveCount = prefersReducedMotion ? totalChars : visibleCount;
  const isTyping = hasEntered && effectiveCount > 0 && effectiveCount < totalChars;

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
    <section
      ref={sectionRef}
      id={id}
      className={
        prefersReducedMotion
          ? "relative h-[78vh] min-h-[420px] flex items-center justify-center pointer-events-none px-4"
          : "relative h-[240vh] md:h-[260vh] pointer-events-none"
      }
    >
      <div
        className={
          prefersReducedMotion
            ? "w-full flex items-center justify-center"
            : "sticky top-0 h-screen w-full flex items-center justify-center px-4"
        }
      >
        <p className={`relative ${className}`} aria-label={lines.join(" ")}>
          {/* Reserve final layout height so centered text never shifts while typing */}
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
      </div>
    </section>
  );
}
