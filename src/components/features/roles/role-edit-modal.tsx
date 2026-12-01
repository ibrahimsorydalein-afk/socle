"use client"

import { useState } from "react"
import { LoaderCircle } from "lucide-react"
import { Dialog } from "@base-ui/react/dialog"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Alert } from "@/components/ui/alert"
import { updateRole, setRolePermissions } from "@/lib/actions/roles.action"
import type { RoleInfo } from "@/lib/auth/roles"
import type { PermissionOption } from "@/components/features/roles/roles-board"
import { MODAL_BACKDROP_CLASS, MODAL_POPUP_CLASS } from "@/components/ui/dialog-styles"

export function RoleEditModal({
  open,
  onOpenChange,
  role,
  permissions,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  role: RoleInfo
  permissions: PermissionOption[]
}) {
  const [selected, setSelected] = useState<Set<string>>(new Set(role.permissionKeys))
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [name, setName] = useState(role.name)
  const [description, setDescription] = useState(role.description)

  const toggle = (key: string) =>
    setSelected((prev) => {
      const next = new Set(prev)
      if (next.has(key)) next.delete(key)
      else next.add(key)
      return next
    })

  const save = async () => {
    if (name.trim().length < 2) { setError("Nom trop court."); return }
    setPending(true)
    setError(null)
    try {
      // confirmation explicite : impact sur tous les utilisateurs du rôle
      const ok = window.confirm(
        `Modifier le rôle « ${role.name} » change immédiatement les accès des ${role.userCount} utilisateur(s) qui l’ont. Continuer ?`
      )
      if (!ok) { setPending(false); return }

      const r1 = await updateRole(role.key, { name, description })
      if (!r1.ok) { setError(r1.error); setPending(false); return }
      const r2 = await setRolePermissions(role.key, Array.from(selected))
      if (!r2.ok) { setError(r2.error); setPending(false); return }
      onOpenChange(false)
    } catch {
      setError("Enregistrement impossible.")
      setPending(false)
    }
  }

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Backdrop className={MODAL_BACKDROP_CLASS} />
        <Dialog.Popup className={MODAL_POPUP_CLASS}>
          <Dialog.Title className="text-lg font-semibold">Modifier le rôle</Dialog.Title>
          <Dialog.Description className="mt-1 text-sm text-muted-foreground">
            <span className="font-medium">{role.key}</span> · ajouter/retirer des permissions sans perdre les autres.
          </Dialog.Description>

          <div className="mt-5 space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <label htmlFor="edit-name" className="text-sm font-medium">Nom</label>
                <Input id="edit-name" value={name} onChange={(e) => setName(e.target.value)} minLength={2} maxLength={120} />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Code</label>
                <Input value={role.key} readOnly disabled />
              </div>
              <div className="space-y-2 sm:col-span-2">
                <label htmlFor="edit-desc" className="text-sm font-medium">Description</label>
                <Input id="edit-desc" value={description} onChange={(e) => setDescription(e.target.value)} maxLength={500} />
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-sm font-medium">Permissions ({selected.size} sélectionnée{selected.size > 1 ? "s" : ""})</p>
              <div className="max-h-48 space-y-1 overflow-y-auto rounded-md border border-border p-2">
                {permissions.map((p) => (
                  <label key={p.key} className="flex min-h-9 items-center gap-2 text-sm">
                    <input type="checkbox" checked={selected.has(p.key)} onChange={() => toggle(p.key)} className="size-4" />
                    <span className="font-medium">{p.name}</span>
                    <span className="text-xs text-muted-foreground">{p.key}</span>
                  </label>
                ))}
              </div>
            </div>

            <Alert variant="warning">Modifier un rôle modifie immédiatement les accès de tous les utilisateurs qui le possèdent.</Alert>
            {error && <Alert variant="error">{error}</Alert>}

            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <Dialog.Close render={<Button type="button" variant="secondary" size="sm" className="min-h-11" disabled={pending}>Annuler</Button>} />
              <Button type="button" variant="primary" size="sm" className="min-h-11" disabled={pending} onClick={save}>
                {pending && <LoaderCircle className="size-4 animate-spin" aria-hidden />}
                Enregistrer
              </Button>
            </div>
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
