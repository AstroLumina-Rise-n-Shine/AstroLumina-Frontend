import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cn } from "@/lib/utils"

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "default" | "destructive" | "outline" | "ghost" | "luxury" | "gold"
  size?: "default" | "sm" | "lg"
  asChild?: boolean
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "default", size = "default", asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button"
    const baseStyles = "inline-flex items-center justify-center rounded-full font-medium transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cosmic-500 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 cursor-pointer"

    const variants = {
      default: "bg-linear-to-r from-cosmic-600 to-cosmic-500 text-white shadow-glow-purple hover:from-cosmic-500 hover:to-cosmic-400",
      destructive: "bg-red-500 text-white hover:bg-red-600",
      outline: "border border-[rgba(212,175,55,0.2)] bg-[#0d0d26]/50 hover:bg-[#0d0d26]/70 text-[#dfd9ff]",
      ghost: "hover:bg-[#141238]/50 hover:text-white",
      luxury: "bg-linear-to-r from-cosmic-600 via-cosmic-500 to-cosmic-600 text-white shadow-luxury-purple hover:from-cosmic-500 hover:via-cosmic-400 hover:to-cosmic-500",
      gold: "bg-linear-to-r from-champagne-600 via-champagne-400 to-champagne-600 text-white shadow-glow-gold hover:from-champagne-400 hover:via-champagne-300 hover:to-champagne-500",
    }

    const sizes = {
      default: "h-10 px-4 py-2",
      sm: "h-8 px-3 text-sm",
      lg: "h-11 px-8 text-lg",
    }

    return (
      <Comp className={cn(baseStyles, variants[variant], sizes[size], className)} ref={ref} {...props} />
    )
  }
)
Button.displayName = "Button"

export { Button }
