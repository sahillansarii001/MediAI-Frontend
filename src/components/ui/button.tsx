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
      default: "bg-[#00DCE5] text-[#0a0a0a] font-semibold hover:bg-[#00C4CC] shadow-xs active:translate-y-px",
      teal: "bg-[#00DCE5] text-[#0a0a0a] font-semibold hover:bg-[#00C4CC] shadow-xs active:translate-y-px",
      cobalt: "bg-[#00DCE5] text-[#0a0a0a] font-semibold hover:bg-[#00C4CC] shadow-xs active:translate-y-px",
      outline: "border border-[rgba(10,10,10,0.12)] bg-white hover:bg-[#f5f5f5] text-[#0a0a0a]",
      ghost: "hover:bg-[#f5f5f5] hover:text-[#0a0a0a] text-[#6b6b6b]",
      link: "text-[#0a0a0a] underline-offset-4 hover:underline",
      danger: "bg-red-600 text-white hover:bg-red-700 shadow-xs active:translate-y-px",
    }

    const sizes: Record<ButtonSize, string> = {
      default: "min-h-[44px] px-5 py-2 rounded-full text-sm font-medium tracking-[-0.01em]",
      sm: "min-h-[36px] rounded-full px-3.5 text-xs font-medium",
      lg: "min-h-[48px] rounded-full px-7 text-[15px] font-medium tracking-[-0.01em]",
      icon: "h-11 w-11 rounded-full",
    }

    return (
      <button
        ref={ref}
        className={cn(
          "inline-flex items-center justify-center whitespace-nowrap transition-[color,background-color,border-color,box-shadow,transform] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-[1px] active:scale-[0.97] active:translate-y-[0.5px] active:duration-75 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0a0a0a]/30 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 cursor-pointer",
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
