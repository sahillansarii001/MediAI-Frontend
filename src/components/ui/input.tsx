import * as React from "react"
import { cn } from "@/lib/utils"

export type InputProps = React.InputHTMLAttributes<HTMLInputElement>
export type LabelProps = React.LabelHTMLAttributes<HTMLLabelElement>

const Input = React.forwardRef<HTMLInputElement, InputProps>(({ className, type, ...props }, ref) => {
  return (
    <input
      type={type}
      className={cn(
        "flex h-10 w-full rounded-xl border border-[#DCE7F5] bg-white px-3.5 py-2 text-sm text-[#0b1d3a] ring-offset-white file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-[#898D94] focus-visible:outline-none focus-visible:border-[#2855FF] focus-visible:ring-2 focus-visible:ring-[#2855FF]/20 disabled:cursor-not-allowed disabled:opacity-50 transition-colors",
        className
      )}
      ref={ref}
      {...props}
    />
  )
})
Input.displayName = "Input"

const Label = React.forwardRef<HTMLLabelElement, LabelProps>(({ className, ...props }, ref) => (
  <label
    ref={ref}
    className={cn(
      "text-sm font-medium leading-none text-[#0b1d3a] peer-disabled:cursor-not-allowed peer-disabled:opacity-70",
      className
    )}
    {...props}
  />
))
Label.displayName = "Label"

export { Input, Label }
