import * as React from "react"
import { cn } from "@/lib/utils"

export type ButtonVariant = "default" | "teal" | "cobalt" | "outline" | "ghost" | "link" | "danger"
export type ButtonSize = "default" | "sm" | "lg" | "icon"

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  size?: ButtonSize
  asChild?: boolean
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "default", size = "default", asChild: _asChild, ...props }, ref) => {
    const variants: Record<ButtonVariant, string> = {
      default: "bg-[#2855FF] text-white hover:bg-[#1E44D9] shadow-sm active:translate-y-px",
      teal: "bg-[#2855FF] text-white hover:bg-[#1E44D9] shadow-sm shadow-[#2855FF]/20 active:translate-y-px",
      cobalt: "bg-[#2855FF] text-white hover:bg-[#1E44D9] shadow-sm active:translate-y-px",
      outline: "border border-[#DCE7F5] bg-white hover:bg-[#F4F8FF] text-[#101B36] shadow-2xs",
      ghost: "hover:bg-slate-100 hover:text-slate-900 text-slate-600",
      link: "text-[#2855FF] underline-offset-4 hover:underline",
      danger: "bg-rose-600 text-white hover:bg-rose-700 shadow-sm shadow-rose-600/20 active:translate-y-px",
    }

    const sizes: Record<ButtonSize, string> = {
      default: "h-10 px-4 py-2 rounded-lg text-sm font-semibold",
      sm: "h-8.5 rounded-lg px-3 text-xs font-semibold",
      lg: "h-12 rounded-xl px-7 text-base font-semibold",
      icon: "h-10 w-10 rounded-lg",
    }

    return (
      <button
        ref={ref}
        className={cn(
          "inline-flex items-center justify-center whitespace-nowrap transition-[color,background-color,border-color,box-shadow,transform] duration-200 ease-[cubic-bezier(0.34,1.56,0.64,1)] hover:-translate-y-[1px] active:scale-[0.965] active:translate-y-[0.5px] active:duration-75 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2855FF]/40 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 cursor-pointer",
          variants[variant],
          sizes[size],
          className
        )}
        {...props}
      />
    )
  }
)
Button.displayName = "Button"

export { Button }
