"use client"

import { useActionState, useEffect, useState } from "react"
import { LoaderCircle } from "lucide-react"
import { Dialog } from "@base-ui/react/dialog"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Alert } from "@/components/ui/alert"
import { createRole } from "@/lib/actions/roles.action"
import { MODAL_BACKDROP_CLASS, MODAL_POPUP_CLASS } from "@/components/ui/dialog-styles"
import type { PermissionOption } from "@/components/features/roles/roles-board"

export function RoleCreateModal({
  open,
  onOpenChange,
  permissions,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  permissions: PermissionOption[]
}) {
  const [state, formAction, pending] = useActionState(createRole, undefined)
  const [selected, setSelected] = useState<Set<string>>(new Set())

  useEffect(() => {
    if (state?.ok) onOpenChange(false)
  }, [state, onOpenChange])

  const toggle = (key: string) =>
    setSelected((prev) => {
      const next = new Set(prev)
      if (next.has(key)) next.delete(key)
      else next.add(key)
      return next
    })

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Backdrop className={MODAL_BACKDROP_CLASS} />
        <Dialog.Popup className={MODAL_POPUP_CLASS}>
          <Dialog.Title className="text-lg font-semibold">Nouveau rôle</Dialog.Title>
          <Dialog.Description className="mt-1 text-sm text-muted-foreground">
            Un rôle ne reçoit pas automatiquement toutes les permissions.
          </Dialog.Description>

          <form action={formAction} className="mt-5 space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <label htmlFor="role-name" className="text-sm font-medium">Nom du rôle</label>
                <Input id="role-name" name="name" minLength={2} maxLength={120} required />
              </div>
              <div className="space-y-2">
                <label htmlFor="role-key" className="text-sm font-medium">Code</label>
                <Input id="role-key" name="key" placeholder="ex: dispatcher" maxLength={80} required />
              </div>
              <div className="space-y-2 sm:col-span-2">
                <label htmlFor="role-desc" className="text-sm font-medium">Description</label>
                <Input id="role-desc" name="description" maxLength={500} />
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-sm font-medium">Permissions ({selected.size} sélectionnée{selected.size > 1 ? "s" : ""})</p>
              <div className="max-h-48 space-y-1 overflow-y-auto rounded-md border border-border p-2">
                {permissions.map((p) => (
                  <label key={p.key} className="flex min-h-9 items-center gap-2 text-sm">
                    <input type="checkbox" name="permissionKeys" value={p.key} checked={selected.has(p.key)} onChange={() => toggle(p.key)} className="size-4" />
                    <span className="font-medium">{p.name}</span>
                    <span className="text-xs text-muted-foreground">{p.key}</span>
                  </label>
                ))}
              </div>
            </div>

            {state && !state.ok && <Alert variant="error">{state.error}</Alert>}
            {state && state.ok && state.message && <Alert variant="success">{state.message}</Alert>}

            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <Dialog.Close render={<Button type="button" variant="secondary" size="sm" className="min-h-11" disabled={pending}>Annuler</Button>} />
              <Button type="submit" variant="primary" size="sm" className="min-h-11" disabled={pending}>
                {pending && <LoaderCircle className="size-4 animate-spin" aria-hidden />}
                Créer
              </Button>
            </div>
          </form>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
