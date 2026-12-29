import Image from "next/image";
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
    <div className={cn("group inline-flex items-center gap-2.5 select-none", className)}>
      <Image
        src="/logo-icon.png"
        alt="MediAI logo"
        width={36}
        height={36}
        className={cn(
          "h-9 w-9 object-contain shrink-0 transition-transform duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover:scale-105 group-hover:-rotate-6 group-active:scale-95",
          imageClassName
        )}
        priority
      />

      {!iconOnly && showText && (
        <span
          className={cn(
            "text-xl font-semibold tracking-tight font-display",
            isLight ? "text-white" : "text-[#0a0a0a]",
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
        className="inline-flex items-center outline-none focus-visible:ring-2 focus-visible:ring-[#0a0a0a]/30 rounded-lg active:scale-[0.97] transition-transform duration-150"
      >
        {content}
      </Link>
    );
  }

  return content;
}
