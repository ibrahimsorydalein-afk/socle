"use client"

import { Dialog } from "@base-ui/react/dialog"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import type { RoleInfo } from "@/lib/auth/roles"
import { MODAL_BACKDROP_CLASS, MODAL_POPUP_CLASS } from "@/components/ui/dialog-styles"

export function RoleDetailModal({
  open,
  onOpenChange,
  role,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  role: RoleInfo
}) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Backdrop className={MODAL_BACKDROP_CLASS} />
        <Dialog.Popup className={MODAL_POPUP_CLASS}>
          <Dialog.Title className="text-lg font-semibold">{role.name}</Dialog.Title>
          <Dialog.Description className="mt-1 text-sm text-muted-foreground">
            <Badge variant="outline">{role.key}</Badge> · {role.isActive ? "Actif" : "Inactif"}
          </Dialog.Description>

          <div className="mt-4 space-y-4">
            <section className="space-y-2">
              <h3 className="text-sm font-semibold">Informations générales</h3>
              <div className="rounded-md border border-border px-3 py-2 text-sm">
                <p>{role.description || "—"}</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {role.permissionCount} permission(s) · {role.userCount} utilisateur(s)
                </p>
              </div>
            </section>

            <section className="space-y-2">
              <h3 className="text-sm font-semibold">Permissions attribuées ({role.permissionKeys.length})</h3>
              {role.permissionKeys.length === 0 ? (
                <p className="text-sm text-muted-foreground">Aucune permission attribuée.</p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {role.permissionKeys.map((key) => (
                    <Badge key={key} variant="neutral">{key}</Badge>
                  ))}
                </div>
              )}
            </section>

            <section className="space-y-2">
              <h3 className="text-sm font-semibold">Utilisateurs associés</h3>
              <p className="text-sm text-muted-foreground">
                {role.userCount} utilisateur(s) possède(nt) ce rôle.
              </p>
            </section>
          </div>

          <div className="mt-5 flex justify-end">
            <Dialog.Close render={<Button type="button" variant="secondary" size="sm" className="min-h-11">Fermer</Button>} />
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
