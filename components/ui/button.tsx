import * as React from "react"
import { cn } from "@/lib/utils"

export interface ButtonProps
    extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: "default" | "destructive" | "outline" | "secondary" | "ghost" | "link"
    size?: "default" | "sm" | "lg" | "icon"
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
    ({ className, variant = "default", size = "default", ...props }, ref) => {
        const Comp = "button"

        const baseStyles = "inline-flex items-center justify-center whitespace-nowrap rounded-lg text-sm font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 active:scale-[0.98]"

        const variants = {
            default: "bg-blue-600 text-white hover:bg-blue-700 shadow-md",
            destructive: "bg-red-600 text-white hover:bg-red-700 shadow-md",
            outline: "border-2 border-slate-200 bg-white hover:bg-slate-50 hover:border-slate-300 text-slate-700",
            secondary: "bg-blue-50 text-blue-700 hover:bg-blue-100",
            ghost: "hover:bg-slate-100 text-slate-600 hover:text-slate-900",
            link: "text-blue-600 underline-offset-4 hover:underline",
        }

        const sizes = {
            default: "h-10 px-5 py-2",
            sm: "h-9 rounded-md px-3",
            lg: "h-12 rounded-lg px-8",
            icon: "h-10 w-10",
        }

        return (
            <Comp
                className={cn(baseStyles, variants[variant], sizes[size], className)}
                ref={ref}
                {...props}
            />
        )
    }
)
Button.displayName = "Button"

export { Button }
