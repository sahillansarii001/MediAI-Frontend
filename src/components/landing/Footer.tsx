"use client";

import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";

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
      { label: "Platform Overview", href: "#statement" },
      { label: "Consultations", href: "#clinical-features" },
      { label: "AI Report Workflow", href: "#workflow" },
      { label: "OCR & Reminders", href: "#records-emergency" },
    ],
  },
  {
    title: "Patient Resources",
    links: [
      { label: "Find a Doctor", href: "#find-doctor" },
      { label: "Emergency Scan", href: "/emergency-scan" },
      { label: "Clinical Safety", href: "#clinical-benchmarks" },
      { label: "Patient FAQ", href: "#faq" },
    ],
  },
  {
    title: "Doctor Resources",
    links: [
      { label: "Doctor Portal", href: "/login" },
      { label: "Join as Doctor", href: "/register" },
      { label: "Verification Process", href: "#verified-doctors" },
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
    <div className="w-full max-w-7xl mx-auto">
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

              <p className="text-[13px] text-[#4B5B7C]">
                Contact:{" "}
                <a
                  href="mailto:support@mediai.health"
                  className="font-medium text-[#0b1d3a] hover:text-[#2855FF] transition-colors"
                >
                  support@mediai.health
                </a>
              </p>

              <div className="flex items-center gap-2.5">
                {SOCIAL_LINKS.map(({ label, href, Icon }) => (
                  <a
                    key={label}
                    href={href}
                    aria-label={label}
                    className="w-[40px] h-[40px] flex items-center justify-center rounded-xl border border-[#DCE7F5] bg-[#F8FAFF] text-[#101B36] shadow-xs hover:-translate-y-0.5 hover:border-[#2855FF] hover:bg-[#EAF5FF] hover:text-[#2855FF] hover:shadow-[0_8px_18px_-8px_rgba(40,85,255,0.45)] transition-all duration-200 active:scale-95"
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
                    const linkClasses =
                      "group relative inline-flex items-center gap-1.5 text-[14.5px] font-medium text-[#101B36] hover:text-[#2855FF] transition-all duration-200 hover:translate-x-1";
                    const content = (
                      <>
                        <span className="relative after:content-[''] after:absolute after:left-0 after:-bottom-0.5 after:h-[1.5px] after:w-full after:rounded-full after:bg-gradient-to-r after:from-[#2855FF] after:to-[#55D8F2] after:origin-left after:scale-x-0 group-hover:after:scale-x-100 after:transition-transform after:duration-200">
                          {item.label}
                        </span>
                        <ArrowRight className="w-3.5 h-3.5 text-[#2855FF] opacity-0 -translate-x-1.5 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-200" />
                      </>
                    );
                    return (
                      <li key={item.label}>
                        {isAnchor ? (
                          <a href={item.href} className={linkClasses}>
                            {content}
                          </a>
                        ) : (
                          <Link href={item.href} className={linkClasses}>
                            {content}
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
            <a
              href="#clinical-benchmarks"
              className="relative py-0.5 hover:text-[#2855FF] transition-colors duration-200 after:content-[''] after:absolute after:left-0 after:bottom-0 after:h-[1.5px] after:w-full after:rounded-full after:bg-[#2855FF] after:origin-left after:scale-x-0 hover:after:scale-x-100 after:transition-transform after:duration-200"
            >
              Privacy Policy
            </a>
            <div className="w-[1px] h-3.5 bg-[#B8CAE4]" />
            <a
              href="#faq"
              className="relative py-0.5 hover:text-[#2855FF] transition-colors duration-200 after:content-[''] after:absolute after:left-0 after:bottom-0 after:h-[1.5px] after:w-full after:rounded-full after:bg-[#2855FF] after:origin-left after:scale-x-0 hover:after:scale-x-100 after:transition-transform after:duration-200"
            >
              Terms &amp; Conditions
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Footer() {
  return (
    <footer className="w-full flex flex-col items-center">
      <FooterCard />
    </footer>
  );
}

