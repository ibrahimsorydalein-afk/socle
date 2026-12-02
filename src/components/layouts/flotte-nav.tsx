"use client"

import { useState } from "react"
import { ChevronDown, ChevronRight } from "lucide-react"

import { NavLink, type NavIcon } from "@/components/layouts/nav-link"

type Child = { href: string; label: string }

export function FlotteNav({
  href,
  label,
  icon,
  items,
}: {
  href: string
  label: string
  icon: NavIcon
  items: Child[]
}) {
  const [open, setOpen] = useState(false)

  return (
    <div className="space-y-1">
      <div className="flex items-center">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-label={open ? "Fermer Flotte" : "Ouvrir Flotte"}
          className="inline-flex size-11 shrink-0 items-center justify-center rounded-md text-sidebar-foreground transition-colors hover:bg-sidebar-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {open ? <ChevronDown className="size-4" aria-hidden /> : <ChevronRight className="size-4" aria-hidden />}
        </button>
        <NavLink tone="dark" href={href} label={label} icon={icon} />
      </div>

      {open && (
        <div className="ml-4 space-y-1 border-l border-sidebar-border pl-2">
          {items.map((c) => (
            <NavLink key={c.href} tone="dark" href={c.href} label={c.label} icon={c.href.includes("citernes") ? "citernes" : "camions"} />
          ))}
        </div>
      )}
    </div>
  )
}
