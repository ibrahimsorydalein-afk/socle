import Link from "next/link"
import { LayoutDashboard, LogOut, ScrollText, Settings, Users } from "lucide-react"

import { NavLink } from "@/components/layouts/nav-link"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ROLE_LABELS, canViewAudit, canViewUsers } from "@/lib/auth/permissions"
import { signOut } from "@/lib/actions/auth.action"
import type { CurrentUser } from "@/lib/auth/session"

const NAV = [
  { href: "/dashboard", label: "Tableau de bord", icon: LayoutDashboard },
  { href: "/users", label: "Utilisateurs", icon: Users },
  { href: "/settings", label: "Paramètres", icon: Settings },
  { href: "/audit", label: "Audit", icon: ScrollText },
]

export function AppShell({
  user,
  children,
}: {
  user: CurrentUser
  children: React.ReactNode
}) {
  const navigation = NAV.filter(
    (item) =>
      (item.href !== "/users" || canViewUsers(user.role)) &&
      (item.href !== "/audit" || canViewAudit(user.role))
  )

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[16rem_1fr]">
      <aside className="border-b border-border bg-card lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col lg:border-b-0 lg:border-r">
        <div className="flex h-16 items-center gap-2 px-5">
          <div className="flex size-8 items-center justify-center rounded-md bg-primary text-sm font-bold text-primary-foreground">
            S
          </div>
          <div>
            <p className="text-sm font-semibold leading-tight">Socle</p>
            <p className="text-[11px] leading-tight text-muted-foreground">Espace de travail</p>
          </div>
        </div>

        <nav aria-label="Navigation principale" className="flex gap-1 overflow-x-auto px-3 pb-3 lg:mt-4 lg:flex-col lg:overflow-visible lg:px-3">
          {navigation.map((item) => (
            <NavLink key={item.href} {...item} />
          ))}
        </nav>

        <div className="hidden border-t border-border p-4 lg:mt-auto lg:block">
          <div className="mb-3 flex items-center gap-2">
            <div className="flex size-9 items-center justify-center rounded-full bg-accent text-xs font-semibold text-accent-foreground">
              {(user.fullName || user.email).slice(0, 2).toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-medium">{user.fullName || "Utilisateur"}</p>
              <p className="truncate text-xs text-muted-foreground">{user.email}</p>
            </div>
          </div>
          <Badge variant="primary">{ROLE_LABELS[user.role]}</Badge>
          <form action={signOut} className="mt-3">
            <Button type="submit" variant="ghost" size="sm" className="w-full justify-start">
              <LogOut className="size-4" aria-hidden />
              Se déconnecter
            </Button>
          </form>
        </div>
      </aside>

      <div className="flex min-w-0 flex-col">
        <header className="flex h-14 items-center justify-between border-b border-border px-4 lg:hidden">
          <Link href="/dashboard" className="font-semibold">
            Socle
          </Link>
          <form action={signOut}>
            <Button type="submit" variant="ghost" size="sm" aria-label="Se déconnecter">
              <LogOut className="size-4" aria-hidden />
            </Button>
          </form>
        </header>
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          {children}
        </main>
      </div>
    </div>
  )
}
