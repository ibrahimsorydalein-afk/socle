"use client"

import Link from "next/link"
import { useState } from "react"
import { ChevronDown } from "lucide-react"

import { signOut } from "@/lib/actions/auth.action"
import { Badge } from "@/components/ui/badge"

type UserMenuProps = {
  userName: string
  userEmail: string
  role: string
}

export function UserMenu({ userName, userEmail, role }: UserMenuProps) {
  const [open, setOpen] = useState(false)

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        className="flex w-full min-h-11 items-center gap-2 rounded-md px-3 py-2 text-left text-sm font-medium transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        aria-haspopup="menu"
        aria-expanded={open}
      >
        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-sidebar-accent text-xs font-semibold text-sidebar-accent-foreground">
          {(userName || userEmail).slice(0, 2).toUpperCase()}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate">{userName || "Utilisateur"}</span>
          <span className="block truncate text-xs text-sidebar-foreground/60">{userEmail}</span>
        </span>
        <ChevronDown className="size-4 shrink-0 text-sidebar-foreground/60" aria-hidden />
      </button>

      {open && (
        <div className="absolute bottom-full left-0 z-20 mb-2 w-full rounded-lg border border-border bg-card p-2 text-foreground shadow-md">
          <div className="mb-2 px-3 py-2">
            <p className="text-sm font-medium">{userName || "Utilisateur"}</p>
            <p className="truncate text-xs text-muted-foreground">{userEmail}</p>
            <Badge variant="primary" className="mt-1">
              {role}
            </Badge>
          </div>
          <div className="h-px bg-border my-2" />
          <Link
            href="/settings"
            onClick={() => setOpen(false)}
            className="flex min-h-11 items-center rounded-md px-3 text-sm hover:bg-accent"
          >
            Paramètres
          </Link>
          <form action={signOut}>
            <button
              type="submit"
              className="flex min-h-11 w-full items-center rounded-md px-3 text-sm hover:bg-accent"
            >
              Se déconnecter
            </button>
          </form>
        </div>
      )}
    </div>
  )
}
