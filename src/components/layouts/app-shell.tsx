import Link from "next/link"
import { Blocks, LogOut } from "lucide-react"

import { NavLink, type NavIcon } from "@/components/layouts/nav-link"
import { UserMenu } from "@/components/layouts/user-menu"
import { Button } from "@/components/ui/button"
import { can } from "@/lib/auth/can"
import { signOut } from "@/lib/actions/auth.action"
import type { CurrentUser } from "@/lib/auth/session"

type NavEntry = {
  href: string
  label: string
  icon: NavIcon
  category: string
  permission: string
  children?: { href: string; label: string }[]
}

const NAV: NavEntry[] = [
  { href: "/dashboard", label: "Tableau de bord", icon: "dashboard", category: "Espace de travail", permission: "dashboard.view" },
  { href: "/fleet", label: "Flotte", icon: "fleet", category: "Gestion métier", permission: "fms.camions.view", children: [
    { href: "/fleet", label: "Camions" },
    { href: "/fleet/citernes", label: "Citernes" },
  ] },
  { href: "/users", label: "Utilisateurs", icon: "users", category: "Administration", permission: "users.manage" },
  { href: "/settings", label: "Paramètres", icon: "settings", category: "Administration", permission: "settings.manage" },
  { href: "/audit", label: "Audit", icon: "audit", category: "Administration", permission: "audit.view" },
  { href: "/permissions", label: "Permissions", icon: "permissions", category: "Configuration", permission: "permissions.read" },
  { href: "/roles", label: "Gestion des rôles", icon: "roles", category: "Configuration", permission: "roles.manage" },
]

const CATEGORY_ORDER = [
  "Espace de travail",
  "Administration",
  "Gestion métier",
  "Configuration",
]

function NavList({ items }: { items: NavEntry[] }) {
  return (
    <nav aria-label="Navigation principale" className="flex gap-1">
      {items.map((item) => (
        <NavLink key={item.href} {...item} />
      ))}
    </nav>
  )
}

export async function AppShell({
  user,
  children,
}: {
  user: CurrentUser
  children: React.ReactNode
}) {
  // Menus visibles selon PERMISSIONS (has_permission), pas une liste frontend.
  const visibleFlags = await Promise.all(
    NAV.map(async (item) => (await can(user, item.permission)) || (item.href === "/dashboard" && !!user))
  )
  const navigation = NAV.filter((_, index) => visibleFlags[index])

  const groupedNavigation = CATEGORY_ORDER.map((category) => ({
    category,
    items: navigation.filter((item) => item.category === category),
  })).filter((group) => group.items.length > 0)

  const visibleNavItems = navigation

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[16rem_1fr]">
      {/* Sidebar — desktop */}
      <aside className="hidden border-b border-sidebar-border bg-sidebar text-sidebar-foreground lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col lg:border-b-0 lg:border-r">
        <div className="hidden h-16 shrink-0 items-center gap-2 px-5 lg:flex">
          <div className="flex size-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <Blocks className="size-5" aria-hidden />
          </div>
          <div>
            <p className="text-sm font-semibold leading-tight">Socle</p>
            <p className="text-[11px] leading-tight text-sidebar-foreground/60">Espace de travail</p>
          </div>
        </div>

        <nav
          aria-label="Navigation principale"
          className="flex flex-1 flex-col gap-4 overflow-y-auto lg:mt-2 lg:px-3"
        >
          {groupedNavigation.map((group) => (
            <div key={group.category} className="space-y-1">
              <p className="px-3 text-[11px] font-semibold uppercase tracking-wider text-sidebar-foreground/60">
                {group.category}
              </p>
              {group.items.map((item) => (
                <div key={item.href} className="space-y-1">
                  <NavLink tone="dark" {...item} />
                  {item.children && item.children.length > 0 && (
                    <div className="ml-4 space-y-1 border-l border-sidebar-border pl-2">
                      {item.children.map((child) => (
                        <NavLink key={child.href} tone="dark" href={child.href} label={child.label} icon={item.icon} />
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          ))}
        </nav>

        <div className="hidden border-t border-sidebar-border p-4 lg:mt-auto lg:block">
          <UserMenu
            userName={user.fullName || "Utilisateur"}
            userEmail={user.email}
            role={user.role}
          />
        </div>
      </aside>

      <div className="flex min-w-0 flex-col">
        {/* Top bar mobile */}
        <header className="sticky top-0 z-10 flex h-14 items-center gap-2 border-b border-border bg-background px-4 lg:hidden">
          <Link href="/dashboard" className="flex min-h-11 shrink-0 items-center gap-2">
            <span className="flex size-8 items-center justify-center rounded-md bg-primary text-sm font-bold text-primary-foreground">
              <Blocks className="size-4" aria-hidden />
            </span>
            <span className="font-semibold">Socle</span>
          </Link>
          <div className="min-w-0 flex-1 overflow-x-auto">
            <NavList items={visibleNavItems} />
          </div>
          <form action={signOut}>
            <Button
              type="submit"
              variant="ghost"
              size="md"
              className="px-3"
              aria-label="Se déconnecter"
            >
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
