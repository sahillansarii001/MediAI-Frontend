"use client";

import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";

function LinkedinIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
      <rect width="4" height="12" x="2" y="9" />
      <circle cx="4" cy="4" r="2" />
    </svg>
  );
}

function TwitterIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M22 4s-.7 2.1-2 3.4c1.6 10-9.4 17.3-18 11.6 2.2.1 4.4-.6 6-2C3 15.5.5 9.6 3 5c2.2 2.6 5.6 4.1 9 4-.9-4.2 4-6.6 7-3.8 1.1 0 3-1.2 3-1.2z" />
    </svg>
  );
}

function InstagramIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

const SOCIAL_LINKS = [
  { label: "LinkedIn", href: "#hero", Icon: LinkedinIcon },
  { label: "Twitter", href: "#hero", Icon: TwitterIcon },
  { label: "Instagram", href: "#hero", Icon: InstagramIcon },
] as const;

const FOOTER_COLUMNS = [
  {
    title: "Product",
    links: [
      { label: "Features", href: "#features" },
      { label: "Solutions", href: "#workflow" },
      { label: "Verified Doctors", href: "#doctors" },
      { label: "Updates", href: "#faq" },
    ],
  },
  {
    title: "Science",
    links: [
      { label: "Approach", href: "#benchmarks" },
      { label: "Clinical Safety", href: "#records-emergency" },
      { label: "OCR Vault", href: "#records-emergency" },
      { label: "Metrics", href: "#benchmarks" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "Sign in", href: "/login" },
      { label: "Create account", href: "/register" },
      { label: "Emergency Scan", href: "/emergency-scan" },
      { label: "Testimonials", href: "/testimonials" },
    ],
  },
] as const;

function LogoIcon() {
  return (
    <div className="w-9 h-9 rounded-[10px] bg-[#EAF5FF] border border-[#C6D5EA] flex items-center justify-center shrink-0 shadow-xs">
      <Image
        src="/logo-icon.png"
        alt="MediAI logo"
        width={24}
        height={24}
        className="w-6 h-6 object-contain"
      />
    </div>
  );
}

function FooterCard() {
  return (
    <div className="w-full max-w-6xl mx-auto">
      <div className="bg-[#DCE8FA]/85 rounded-[36px] border border-[#C6D5EA] shadow-[0_18px_48px_-22px_rgba(11,29,58,0.16)] overflow-hidden">
        <div className="bg-white rounded-[30px] m-2 border border-[#E5EEFB] shadow-xs">
          <div className="p-6 md:p-8 lg:p-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 lg:gap-10">
            {/* Brand Info */}
            <div className="lg:col-span-2 space-y-5">
              <Link href="#hero" className="inline-flex items-center gap-2.5">
                <LogoIcon />
                <span className="text-[22px] font-bold tracking-tight text-[#0b1d3a]">
                  MediAI
                </span>
              </Link>

              <p className="text-[#4B5B7C] leading-relaxed text-[14.5px] font-normal max-w-[320px]">
                One connected healthcare platform uniting patients, doctors, and hospitals through live consultations and clinical records.
              </p>

              <div className="flex items-center gap-2.5">
                {SOCIAL_LINKS.map(({ label, href, Icon }) => (
                  <a
                    key={label}
                    href={href}
                    aria-label={label}
                    className="w-[40px] h-[40px] flex items-center justify-center rounded-xl border border-[#DCE7F5] bg-[#F8FAFF] text-[#101B36] shadow-xs hover:border-[#2855FF] hover:bg-[#EAF5FF] hover:text-[#2855FF] transition-all active:scale-95"
                  >
                    <Icon className="w-4.5 h-4.5" />
                  </a>
                ))}
              </div>
            </div>

            {/* Directory Columns */}
            {FOOTER_COLUMNS.map((column) => (
              <div key={column.title} className="space-y-4">
                <h4 className="text-[13px] font-semibold tracking-wide text-[#2855FF]">
                  {column.title}
                </h4>
                <ul className="space-y-3">
                  {column.links.map((item) => {
                    const isAnchor = item.href.startsWith("#");
                    return (
                      <li key={item.label}>
                        {isAnchor ? (
                          <a
                            href={item.href}
                            className="text-[14.5px] font-medium text-[#101B36] hover:text-[#2855FF] transition-colors"
                          >
                            {item.label}
                          </a>
                        ) : (
                          <Link
                            href={item.href}
                            className="text-[14.5px] font-medium text-[#101B36] hover:text-[#2855FF] transition-colors"
                          >
                            {item.label}
                          </Link>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom Legal Bar */}
        <div className="px-6 sm:px-10 md:px-12 py-4 flex flex-col md:flex-row justify-between items-center gap-4 text-[13.5px]">
          <p className="text-[#4B5B7C] font-medium">
            © {new Date().getFullYear()} MediAI. All rights reserved.
          </p>
          <div className="flex gap-6 text-[#4B5B7C] font-medium items-center">
            <a href="#benchmarks" className="hover:text-[#0b1d3a] transition-colors">
              Legal Center
            </a>
            <div className="w-[1px] h-3.5 bg-[#B8CAE4]" />
            <a href="#faq" className="hover:text-[#0b1d3a] transition-colors">
              User Agreement
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

function GlassText() {
  return (
    <div className="relative w-full flex items-center justify-center select-none pt-0">
      <svg className="absolute w-0 h-0" aria-hidden="true" focusable="false">
        <defs>
          <filter id="glass-effect" x="-50%" y="-50%" width="200%" height="200%">
            <feDropShadow
              dx="0"
              dy="4"
              stdDeviation="6"
              floodColor="#000000"
              floodOpacity="0.25"
              result="outer-shadow"
            />
            <feComponentTransfer in="SourceAlpha" result="alpha">
              <feFuncA type="linear" slope="1" />
            </feComponentTransfer>
            <feOffset in="alpha" dx="0" dy="4" result="offset-white" />
            <feGaussianBlur in="offset-white" stdDeviation="4" result="blur-white" />
            <feComposite
              in="alpha"
              in2="blur-white"
              operator="out"
              result="inner-white-mask"
            />
            <feFlood floodColor="#ffffff" floodOpacity="0.25" result="white-fill" />
            <feComposite
              in="white-fill"
              in2="inner-white-mask"
              operator="in"
              result="inner-white-final"
            />
            <feGaussianBlur in="alpha" stdDeviation="6" result="blur-black" />
            <feComposite
              in="alpha"
              in2="blur-black"
              operator="out"
              result="inner-black-mask"
            />
            <feFlood floodColor="#000000" floodOpacity="0.25" result="black-fill" />
            <feComposite
              in="black-fill"
              in2="inner-black-mask"
              operator="in"
              result="inner-black-final"
            />
            <feMerge>
              <feMergeNode in="outer-shadow" />
              <feMergeNode in="SourceGraphic" />
              <feMergeNode in="inner-white-final" />
              <feMergeNode in="inner-black-final" />
            </feMerge>
          </filter>
        </defs>
      </svg>

      <motion.div
        initial={{ opacity: 0, scale: 0.98 }}
        whileInView={{ opacity: 1, scale: 1 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 1.4, ease: [0.16, 1, 0.3, 1] }}
        className="relative pt-4 pb-2"
      >
        <h2
          className="text-[clamp(64px,11vw,150px)] font-bold tracking-tight leading-none select-none text-[#F4F8FF] px-4"
          style={{ filter: "url(#glass-effect)" }}
        >
          MediAI
        </h2>
      </motion.div>
    </div>
  );
}

export default function Footer() {
  return (
    <footer className="w-full flex flex-col items-center gap-0">
      <FooterCard />
      <GlassText />
    </footer>
  );
}

