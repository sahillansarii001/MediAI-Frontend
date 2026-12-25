"use client";

import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import Logo from "@/components/shared/Logo";

export const HALDEN_NAV_ITEMS = [
  { id: "clinical-features", href: "#clinical-features", label: "Clinical Features" },
  { id: "workflow", href: "#workflow", label: "Workflow" },
  { id: "verified-doctors", href: "#verified-doctors", label: "Verified Doctors" },
  { id: "clinical-benchmarks", href: "#clinical-benchmarks", label: "Clinical Benchmarks" },
  { id: "faq", href: "#faq", label: "FAQ" },
] as const;

export function FloatingNavbar() {
  const [activeId, setActiveId] = useState<string>("clinical-features");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [entered, setEntered] = useState(false);

  useEffect(() => {
    const id = requestAnimationFrame(() => setEntered(true));
    return () => cancelAnimationFrame(id);
  }, []);

  useEffect(() => {
    const observers: IntersectionObserver[] = [];

    HALDEN_NAV_ITEMS.forEach((item) => {
      const el = document.getElementById(item.id);
      if (!el) return;
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              setActiveId(item.id);
            }
          });
        },
        { rootMargin: "-35% 0px -55% 0px", threshold: 0.01 }
      );
      observer.observe(el);
      observers.push(observer);
    });

    return () => observers.forEach((o) => o.disconnect());
  }, []);

  return (
    <header
      className={`fixed top-4 inset-x-0 z-50 px-3 sm:px-6 transition-[transform,opacity] duration-500 ease-out ${
        entered ? "translate-y-0 opacity-100" : "-translate-y-4 opacity-0"
      }`}
    >
      <nav
        aria-label="Primary navigation"
        className="max-w-[1380px] mx-auto h-14 px-5 sm:px-6 rounded-full bg-white/95 backdrop-blur-md border border-[#E6ECF5] halden-pill-shadow flex items-center justify-between gap-4"
      >
        <Logo href="#hero" imageClassName="h-7 w-7" textClassName="text-base" />

        <div className="hidden lg:flex items-center justify-center gap-1 flex-1">
          {HALDEN_NAV_ITEMS.map((item) => {
            const isActive = activeId === item.id;
            return (
              <a
                key={item.id}
                href={item.href}
                onClick={() => setActiveId(item.id)}
                className={`px-3.5 py-1.5 rounded-full text-[13px] font-medium whitespace-nowrap transition-[background-color,color] duration-150 ${
                  isActive
                    ? "bg-[#EAF6FF] text-[#3F7CFF]"
                    : "text-[#4B5B7C] hover:text-[#0B1D3A] hover:bg-[#F4F8FF]"
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label="Toggle navigation menu"
          aria-expanded={mobileOpen}
          className="lg:hidden inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#DCE7F5] bg-[#F4F8FF] text-[#0B1D3A] cursor-pointer"
        >
          {mobileOpen ? <X size={17} strokeWidth={1.6} /> : <Menu size={17} strokeWidth={1.6} />}
        </button>
      </nav>

      {mobileOpen && (
        <div className="lg:hidden max-w-5xl mx-auto mt-2 rounded-2xl bg-white/96 backdrop-blur-md border border-[#DCE7F5] p-3 halden-pill-shadow space-y-1">
          {HALDEN_NAV_ITEMS.map((item) => {
            const isActive = activeId === item.id;
            return (
              <a
                key={item.id}
                href={item.href}
                onClick={() => {
                  setActiveId(item.id);
                  setMobileOpen(false);
                }}
                className={`block px-4 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-[#EAF6FF] text-[#3F7CFF]"
                    : "text-[#0B1D3A] hover:bg-[#F4F8FF]"
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </div>
      )}
    </header>
  );
}

