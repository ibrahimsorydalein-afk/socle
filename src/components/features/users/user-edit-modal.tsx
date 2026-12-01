"use client"

import { useActionState, useEffect } from "react"
import { LoaderCircle } from "lucide-react"
import { Dialog } from "@base-ui/react/dialog"

import type { UserRow } from "@/components/features/users/users-table"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Alert } from "@/components/ui/alert"
import { updateUserProfile } from "@/lib/actions/users.action"
import { ROLE_LABELS, type AppRole } from "@/lib/auth/permissions"

const ROLES: AppRole[] = ["admin", "manager", "operator"]

export function UserEditModal({
  open,
  onOpenChange,
  user,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  user: UserRow
}) {
  const [state, formAction, pending] = useActionState(updateUserProfile, undefined)

  useEffect(() => {
    if (state?.ok) onOpenChange(false)
  }, [state, onOpenChange])

  const active = user.status === "active"

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-50 bg-black/20" />
        <Dialog.Popup className="fixed top-1/2 left-1/2 z-50 w-[calc(100vw-2rem)] max-w-2xl -translate-x-1/2 -translate-y-1/2 rounded-lg border border-border bg-card p-6 shadow-xl">
          <Dialog.Title className="text-lg font-semibold">Modifier l’utilisateur</Dialog.Title>
          <Dialog.Description className="mt-1 text-sm text-muted-foreground">
            {user.name} — {user.email}
          </Dialog.Description>

          <form action={formAction} className="mt-5 space-y-4">
            <input type="hidden" name="userId" value={user.id} />

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <label htmlFor="edit-fullName" className="text-sm font-medium">Nom complet</label>
                <Input id="edit-fullName" name="fullName" defaultValue={user.name} minLength={2} maxLength={120} required />
              </div>

              <div className="space-y-2">
                <label htmlFor="edit-email" className="text-sm font-medium">Adresse e-mail</label>
                <Input id="edit-email" name="email" type="email" defaultValue={user.email} maxLength={255} />
              </div>

              <div className="space-y-2">
                <label htmlFor="edit-role" className="text-sm font-medium">Rôle</label>
                <select
                  id="edit-role"
                  name="role"
                  defaultValue={user.role}
                  className="h-11 w-full rounded-md border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {ROLES.map((role) => (
                    <option key={role} value={role}>{ROLE_LABELS[role]}</option>
                  ))}
                </select>
              </div>

              <label className="flex min-h-11 items-end gap-2 pb-2 text-sm font-medium">
                <input
                  type="checkbox"
                  name="isActive"
                  value="true"
                  defaultChecked={active}
                  className="size-4 rounded border-input"
                />
                Compte actif
              </label>

              <div className="space-y-2">
                <label className="text-sm font-medium">Date d’inscription</label>
                <Input value={user.createdAt} readOnly disabled />
              </div>

            </div>

            {state && !state.ok && <Alert variant="error">{state.error}</Alert>}
            {state && state.ok && state.message && <Alert variant="success">{state.message}</Alert>}

            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <Dialog.Close
                render={<Button type="button" variant="secondary" size="sm" className="min-h-11" disabled={pending}>Annuler</Button>}
              />
              <Button type="submit" variant="primary" size="sm" className="min-h-11" disabled={pending}>
                {pending && <LoaderCircle className="size-4 animate-spin" aria-hidden />}
                Enregistrer
              </Button>
            </div>
          </form>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
