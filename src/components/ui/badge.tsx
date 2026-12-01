import type { HTMLAttributes } from "react"

import { cn } from "@/lib/utils"

type Variant = "neutral" | "primary" | "success" | "warning" | "danger" | "outline"

const VARIANTS: Record<Variant, string> = {
  neutral: "bg-muted text-muted-foreground border-border",
  primary: "bg-primary/10 text-primary border-primary/20",
  success: "bg-success/10 text-success border-success/20",
  warning: "bg-warning/15 text-warning-foreground border-warning/30",
  danger: "bg-destructive/10 text-destructive border-destructive/20",
  outline: "bg-transparent text-foreground border-border",
}

type BadgeProps = HTMLAttributes<HTMLSpanElement> & { variant?: Variant }

export function Badge({ variant = "neutral", className, ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium",
        VARIANTS[variant],
        className
      )}
      {...props}
    />
  )
}
