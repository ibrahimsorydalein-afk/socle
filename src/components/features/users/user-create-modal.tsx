"use client"

import { useActionState, useEffect, useState } from "react"
import { LoaderCircle } from "lucide-react"
import { Dialog } from "@base-ui/react/dialog"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Alert } from "@/components/ui/alert"
import { createUser } from "@/lib/actions/users.action"
import { ROLE_LABELS, type AppRole } from "@/lib/auth/permissions"

const ROLES: AppRole[] = ["admin", "manager", "operator"]

export function UserCreateModal() {
  const [open, setOpen] = useState(false)
  const [state, formAction, pending] = useActionState(createUser, undefined)

  useEffect(() => {
    if (state?.ok) {
      // Fermer la modal après création réussie.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setOpen(false)
    }
  }, [state])

  return (
    <>
      <Button type="button" variant="primary" className="min-h-11" onClick={() => setOpen(true)}>
        Créer un utilisateur
      </Button>
      {open && (
        <Dialog.Root open={open} onOpenChange={setOpen}>
          <Dialog.Portal>
            <Dialog.Backdrop className="fixed inset-0 z-50 bg-black/20" />
            <Dialog.Popup className="fixed top-1/2 left-1/2 z-50 w-[calc(100vw-2rem)] max-w-2xl -translate-x-1/2 -translate-y-1/2 rounded-lg border border-border bg-card p-6 shadow-xl">
              <Dialog.Title className="text-lg font-semibold">Créer un utilisateur</Dialog.Title>
              <Dialog.Description className="mt-1 text-sm text-muted-foreground">
                Un compte est créé avec un mot de passe initial. Le rôle détermine les accès.
              </Dialog.Description>

              <form action={formAction} className="mt-5 space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <label htmlFor="create-fullName" className="text-sm font-medium">Nom complet</label>
                    <Input id="create-fullName" name="fullName" minLength={2} maxLength={120} required />
                  </div>
                  <div className="space-y-2">
                    <label htmlFor="create-email" className="text-sm font-medium">Adresse e-mail</label>
                    <Input id="create-email" name="email" type="email" maxLength={255} required />
                  </div>
                  <div className="space-y-2">
                    <label htmlFor="create-password" className="text-sm font-medium">Mot de passe initial</label>
                    <Input id="create-password" name="password" type="password" minLength={8} maxLength={128} required />
                  </div>
                  <div className="space-y-2">
                    <label htmlFor="create-role" className="text-sm font-medium">Rôle</label>
                    <select
                      id="create-role"
                      name="role"
                      defaultValue="operator"
                      className="h-11 w-full rounded-md border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      {ROLES.map((role) => (
                        <option key={role} value={role}>{ROLE_LABELS[role]}</option>
                      ))}
                    </select>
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
                    Créer
                  </Button>
                </div>
              </form>
            </Dialog.Popup>
          </Dialog.Portal>
        </Dialog.Root>
      )}
    </>
  )
}
