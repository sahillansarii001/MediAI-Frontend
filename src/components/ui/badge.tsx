import * as React from "react"
import { cn } from "@/lib/utils"

export type BadgeVariant =
  | "default"
  | "secondary"
  | "destructive"
  | "outline"
  | "success"
  | "warning"
  | "teal"

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: BadgeVariant | string
}

function Badge({ className, variant = "default", ...props }: BadgeProps) {
  const variants: Record<string, string> = {
    default: "border-transparent bg-[#00DCE5] text-[#0a0a0a]",
    secondary: "border-transparent bg-[#f5f5f5] text-[#0a0a0a]",
    destructive: "border-transparent bg-red-600 text-white",
    outline: "border-[rgba(10,10,10,0.12)] text-[#0a0a0a] bg-white",
    success: "border-transparent bg-[#E7F5EF] text-[#16865D]",
    warning: "border-transparent bg-amber-100 text-amber-800",
    teal: "border-transparent bg-[#00DCE5]/20 text-[#0a0a0a]",
  }

  return (
    <div
      className={cn(
        "inline-flex items-center rounded-full border border-slate-200 px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-slate-950 focus:ring-offset-2",
        variants[variant] || variants.default,
        className
      )}
      {...props}
    />
  )
}

export { Badge }
