"use client"

import { useId, useState } from "react"
import { usePathname } from "next/navigation"
import { ChevronDown } from "lucide-react"

import { NavLink, type NavIcon } from "@/components/layouts/nav-link"
import { cn } from "@/lib/utils"

type Child = { href: string; label: string; icon: NavIcon }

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
  const pathname = usePathname()
  const menuId = useId()
  const isChildRoute = pathname.startsWith(`${href}/`)
  // Ouvert par défaut sur une sous-page, puis piloté par l'utilisateur.
  const [manualOpen, setManualOpen] = useState<boolean | null>(null)
  const open = manualOpen ?? isChildRoute
  const toggle = () => setManualOpen(!open)

  return (
    <div>
      <div className="flex items-center gap-1">
        <div className="min-w-0 flex-1">
          <NavLink tone="dark" href={href} label={label} icon={icon} />
        </div>
        <button
          type="button"
          onClick={toggle}
          aria-expanded={open}
          aria-controls={menuId}
          aria-label={open ? `Réduire ${label}` : `Déployer ${label}`}
          className="inline-flex size-9 shrink-0 items-center justify-center rounded-md text-sidebar-foreground/70 transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <ChevronDown
            className={cn("size-4 transition-transform duration-200", !open && "-rotate-90")}
            aria-hidden
          />
        </button>
      </div>

      {open && (
        <div id={menuId} className="mt-1 ml-5 space-y-1 border-l border-sidebar-border pl-3">
          {items.map((child) => (
            <NavLink
              key={child.href}
              tone="dark"
              href={child.href}
              label={child.label}
              icon={child.icon}
            />
          ))}
        </div>
      )}
    </div>
  )
}
