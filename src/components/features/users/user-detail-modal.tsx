"use client"

import { useState } from "react"
import { Eye } from "lucide-react"
import { Dialog } from "@base-ui/react/dialog"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ROLE_LABELS } from "@/lib/auth/permissions"
import type { UserRow } from "@/components/features/users/users-table"

export function UserDetailButton({ user }: { user: UserRow }) {
  const [open, setOpen] = useState(false)

  return (
    <>
      <button
        type="button"
        aria-label={`Voir ${user.name}`}
        title="Voir les détails"
        onClick={() => setOpen(true)}
        className="inline-flex h-11 w-11 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <Eye className="size-4" aria-hidden />
      </button>
      {open && <UserDetailModal open={open} onOpenChange={setOpen} user={user} />}
    </>
  )
}

function UserDetailModal({
  open,
  onOpenChange,
  user,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  user: UserRow
}) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-50 bg-black/20" />
        <Dialog.Popup className="fixed top-1/2 left-1/2 z-50 w-[calc(100vw-2rem)] max-w-2xl -translate-x-1/2 -translate-y-1/2 rounded-lg border border-border bg-card p-6 shadow-xl">
          <Dialog.Title className="text-lg font-semibold">Fiche utilisateur</Dialog.Title>
          <Dialog.Description className="mt-1 text-sm text-muted-foreground">
            Toutes les informations du compte.
          </Dialog.Description>

          <dl className="mt-5 grid gap-3 sm:grid-cols-2">
            <Field label="Nom" value={user.name} />
            <Field label="Email" value={user.email || "—"} />
            <Field label="Rôle">
              <Badge variant={user.role === "admin" ? "primary" : user.role === "manager" ? "warning" : "success"}>
                {ROLE_LABELS[user.role]}
              </Badge>
            </Field>
            <Field label="État">
              <Badge variant={user.status === "active" ? "success" : "neutral"}>
                {user.status === "active" ? "Actif" : "Désactivé"}
              </Badge>
            </Field>
            <Field label="Date d’inscription" value={user.createdAt} />
            <Field label="Dernière activité" value={user.lastActivity || "Non disponible"} />
          </dl>

          <div className="mt-5 flex justify-end">
            <Dialog.Close
              render={<Button type="button" variant="secondary" size="sm" className="min-h-11">Fermer</Button>}
            />
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  )
}

function Field({ label, value, children }: { label: string; value?: string; children?: React.ReactNode }) {
  return (
    <div className="space-y-1 rounded-md border border-border px-3 py-2">
      <dt className="text-xs font-medium text-muted-foreground">{label}</dt>
      <dd className="truncate text-sm">{children ?? value}</dd>
    </div>
  )
}
