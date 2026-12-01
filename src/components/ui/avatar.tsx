import type { HTMLAttributes } from "react"

import { cn } from "@/lib/utils"

export function Avatar({ className, ...props }: HTMLAttributes<HTMLSpanElement>) {
  return (
    <span
      className={cn(
        "relative flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-muted text-muted-foreground",
        className
      )}
      {...props}
    />
  )
}

export function AvatarImage({
  className,
  src,
  alt,
  ...props
}: { className?: string; src?: string; alt?: string } & React.ImgHTMLAttributes<HTMLImageElement>) {
  if (!src) return null
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt ?? ""}
      className={cn("size-full object-cover", className)}
      {...props}
    />
  )
}

export function AvatarFallback({ className, ...props }: HTMLAttributes<HTMLSpanElement>) {
  return (
    <span
      className={cn(
        "flex size-full items-center justify-center bg-primary/10 text-xs font-semibold text-primary",
        className
      )}
      {...props}
    />
  )
}
