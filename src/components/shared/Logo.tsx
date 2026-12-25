import Link from "next/link";
import { cn } from "@/lib/utils";

export interface LogoProps {
  showText?: boolean;
  className?: string;
  imageClassName?: string;
  textClassName?: string;
  iconOnly?: boolean;
  href?: string;
  variant?: "dark" | "light";
}

export default function Logo({
  showText = true,
  className,
  imageClassName,
  textClassName,
  iconOnly = false,
  href = "/",
  variant = "dark",
}: LogoProps) {
  const isLight = variant === "light";

  const content = (
    <div className={cn("inline-flex items-center gap-2.5 select-none", className)}>
      <span
        className={cn(
          "inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#2855FF] text-white shrink-0",
          imageClassName
        )}
        aria-hidden="true"
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
          <path
            d="M12 5V19M5 12H19"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <circle cx="12" cy="12" r="3.5" stroke="#55D8F2" strokeWidth="1.5" />
        </svg>
      </span>

      {!iconOnly && showText && (
        <span
          className={cn(
            "text-lg font-semibold tracking-tight font-display",
            isLight ? "text-white" : "text-[#101B36]",
            textClassName
          )}
        >
          MediAI
        </span>
      )}
    </div>
  );

  if (href) {
    return (
      <Link
        href={href}
        className="inline-flex items-center outline-none focus-visible:ring-2 focus-visible:ring-[#2855FF] rounded-lg"
      >
        {content}
      </Link>
    );
  }

  return content;
}
