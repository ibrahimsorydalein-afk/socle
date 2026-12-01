"use client"

import { useActionState, useEffect } from "react"
import { LoaderCircle } from "lucide-react"
import { Dialog } from "@base-ui/react/dialog"

import { assignPermission } from "@/lib/actions/permissions.action"
import { getPermission, type PermissionKey } from "@/lib/auth/permissions"
import { Alert } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"

type PermissionModalProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  scope: "user" | "role"
  targetId: string
  targetLabel: string
  permissionKey: PermissionKey
  granted: boolean
}

export function PermissionModal({
  open,
  onOpenChange,
  scope,
  targetId,
  targetLabel,
  permissionKey,
  granted,
}: PermissionModalProps) {
  const [state, formAction, pending] = useActionState(assignPermission, undefined)
  const permission = getPermission(permissionKey)

  useEffect(() => {
    if (state?.ok) onOpenChange(false)
  }, [state, onOpenChange])

  if (!permission) return null

  const isGranted = granted

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-50 bg-black/20" />
        <Dialog.Popup className="fixed top-1/2 left-1/2 z-50 w-[calc(100vw-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-lg border border-border bg-card p-6 shadow-xl">
          <Dialog.Title className="text-lg font-semibold">{permission.label}</Dialog.Title>
          <Dialog.Description className="mt-1 text-sm text-muted-foreground">
            {permission.description}
          </Dialog.Description>

          <div className="mt-4 rounded-md border border-border bg-muted/40 px-3 py-3 text-sm">
            <p>
              <span className="font-medium">{scope === "user" ? "Utilisateur" : "Rôle"}</span>{" "}
              : {targetLabel}
            </p>
            <p className="mt-1 text-muted-foreground">
              {isGranted
                ? `Statut actuel : ${scope === "user" ? "autorisé" : "inclus"}`
                : `Statut actuel : ${scope === "user" ? "non autorisé" : "exclu"}`}
            </p>
          </div>

          <form action={formAction} className="mt-5 space-y-4">
            <input type="hidden" name="scope" value={scope} />
            <input type="hidden" name="targetId" value={targetId} />
            <input type="hidden" name="permissionKey" value={permission.key} />
            <input type="hidden" name="granted" value={isGranted ? "false" : "true"} />

            {state && !state.ok && <Alert variant="error">{state.error}</Alert>}
            {state && state.ok && state.message && (
              <Alert variant="success">{state.message}</Alert>
            )}

            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <Dialog.Close
                render={
                  <Button type="button" variant="secondary" size="sm" className="min-h-11" disabled={pending}>
                    Annuler
                  </Button>
                }
              />
              <Button type="submit" variant={isGranted ? "destructive" : "primary"} size="sm" className="min-h-11" disabled={pending}>
                {pending && <LoaderCircle className="size-4 animate-spin" aria-hidden />}
                {isGranted ? "Révoquer" : "Attribuer"}
              </Button>
            </div>
          </form>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
