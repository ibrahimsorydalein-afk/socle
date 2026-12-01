import type { HTMLAttributes } from "react"

import { cn } from "@/lib/utils"

type Variant = "info" | "error" | "success" | "warning"

const VARIANTS: Record<Variant, string> = {
  info: "border-primary/20 bg-primary/5 text-foreground",
  error: "border-destructive/30 bg-destructive/5 text-destructive",
  success: "border-success/30 bg-success/5 text-success",
  warning: "border-warning/40 bg-warning/10 text-warning-foreground",
}

type AlertProps = HTMLAttributes<HTMLDivElement> & { variant?: Variant }

export function Alert({ variant = "info", className, ...props }: AlertProps) {
  return (
    <div
      role={variant === "error" ? "alert" : "status"}
      className={cn("rounded-md border px-4 py-3 text-sm", VARIANTS[variant], className)}
      {...props}
    />
  )
}

export function AlertTitle({ className, ...props }: HTMLAttributes<HTMLParagraphElement>) {
  return <p className={cn("font-medium", className)} {...props} />
}

export function AlertDescription({
  className,
  ...props
}: HTMLAttributes<HTMLParagraphElement>) {
  return <p className={cn("mt-1 text-sm opacity-90", className)} {...props} />
}
