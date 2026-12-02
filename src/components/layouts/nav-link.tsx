"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { KeyRound, LayoutDashboard, Route, ScrollText, Settings, ShieldUser, Trailer, Truck, Users } from "lucide-react"
import type { LucideIcon } from "lucide-react"

import { cn } from "@/lib/utils"

export type NavIcon = "dashboard" | "users" | "settings" | "audit" | "permissions" | "roles" | "fleet" | "camions" | "citernes"
export type NavTone = "light" | "dark"

const ICONS: Record<NavIcon, LucideIcon> = {
  dashboard: LayoutDashboard,
  users: Users,
  settings: Settings,
  audit: ScrollText,
  permissions: KeyRound,
  roles: ShieldUser,
  fleet: Route,
  camions: Truck,
  citernes: Trailer,
}

type NavLinkProps = {
  href: string
  label: string
  icon: NavIcon
  tone?: NavTone
}

export function NavLink({ href, label, icon, tone = "light" }: NavLinkProps) {
  const pathname = usePathname()
  const active = pathname === href
  const Icon = ICONS[icon]

  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={cn(
        "flex min-h-11 shrink-0 items-center gap-3 rounded-md px-3 text-sm font-medium transition-colors",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        tone === "dark"
          ? active
            ? "bg-primary text-primary-foreground"
            : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
          : active
            ? "bg-primary/10 text-primary"
            : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
      )}
    >
      <Icon className="size-[18px] shrink-0" strokeWidth={1.75} aria-hidden />
      <span className="whitespace-nowrap">{label}</span>
    </Link>
  )
}
