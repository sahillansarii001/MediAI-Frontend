"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { toast } from "react-hot-toast";

const FOOTER_COLUMNS = [
  {
    title: "Explore",
    links: [
      { label: "How it works", href: "#how-it-works" },
      { label: "Features", href: "#features" },
      { label: "Compare", href: "#compare" },
      { label: "FAQ", href: "#faq" },
    ],
  },
  {
    title: "Product",
    links: [
      { label: "AI Symptom Checker", href: "/patient/symptom-checker" },
      { label: "Prescription OCR", href: "/patient/prescription-ocr" },
      { label: "Emergency Scan", href: "/emergency-scan" },
      { label: "Care Plans", href: "#care" },
    ],
  },
  {
    title: "Portals",
    links: [
      { label: "Patient Portal", href: "/auth/login?role=patient" },
      { label: "Doctor Portal", href: "/auth/login?role=doctor" },
      { label: "Create Account", href: "/register" },
      { label: "Testimonials", href: "/testimonials" },
    ],
  },
  {
    title: "Contact",
    links: [
      { label: "Support", href: "/patient/support-tickets" },
      { label: "Emergency 112", href: "tel:112" },
      { label: "Sign in", href: "/login" },
    ],
  },
] as const;

export default function Footer() {
  const [email, setEmail] = useState("");

  const handleJoin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    toast.success("Subscribed to MediAI clinical updates.");
    setEmail("");
  };

  return (
    <footer className="bg-white border-t border-[rgba(10,10,10,0.08)] pt-14 pb-10">
      <div className="norma-container">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 pb-12">
          <div className="lg:col-span-4 space-y-4">
            <Link href="#hero" className="inline-flex items-center gap-2.5">
              <Image
                src="/logo-icon.png"
                alt="MediAI logo"
                width={28}
                height={28}
                className="w-7 h-7 object-contain"
              />
              <span className="text-[18px] font-semibold tracking-tight text-[#0a0a0a]">
                MediAI
              </span>
            </Link>
            <p className="text-[14px] text-[#6b6b6b] leading-relaxed max-w-[280px]">
              A calmer, real-time clinical workspace for patients and verified doctors.
            </p>
            <form onSubmit={handleJoin} className="flex items-center gap-2 max-w-[320px] pt-1">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="youremail@domain.com"
                aria-label="Email address for updates"
                className="min-h-[44px] flex-1 rounded-full border border-[rgba(10,10,10,0.12)] bg-[#f5f5f5] px-4 text-[13.5px] text-[#0a0a0a] placeholder:text-[#a1a1a1] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0a0a0a]/25"
              />
              <button
                type="submit"
                className="min-h-[44px] px-5 rounded-full bg-[#00DCE5] text-[#0a0a0a] text-[13.5px] font-medium hover:bg-[#00C4CC] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0a0a0a]/30"
              >
                Join
              </button>
            </form>
          </div>

          <div className="lg:col-span-8 grid grid-cols-2 sm:grid-cols-4 gap-8">
            {FOOTER_COLUMNS.map((col) => (
              <div key={col.title} className="space-y-3">
                <h3 className="text-[13px] font-semibold text-[#0a0a0a]">{col.title}</h3>
                <ul className="space-y-2.5">
                  {col.links.map((item) => (
                    <li key={item.label}>
                      <Link
                        href={item.href}
                        className="text-[13.5px] text-[#6b6b6b] hover:text-[#0a0a0a] transition-colors"
                      >
                        {item.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="pt-6 border-t border-[rgba(10,10,10,0.08)] flex flex-col sm:flex-row items-center justify-between gap-4 text-[12.5px] text-[#6b6b6b]">
          <p>© {new Date().getFullYear()} MediAI Healthcare. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <Link href="#faq" className="hover:text-[#0a0a0a] transition-colors">
              Privacy
            </Link>
            <Link href="#care" className="hover:text-[#0a0a0a] transition-colors">
              Clinical Terms
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
