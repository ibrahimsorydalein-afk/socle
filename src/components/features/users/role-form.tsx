"use client"

import { useActionState } from "react"
import { LoaderCircle } from "lucide-react"

import { updateUserRole } from "@/lib/actions/users.action"
import { ROLE_LABELS, type AppRole } from "@/lib/auth/permissions"
import { Alert } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"

const ROLES: AppRole[] = ["admin", "manager", "operator"]

type RoleFormProps = {
  userId: string
  userName: string
  currentRole: AppRole
}

export function RoleForm({ userId, userName, currentRole }: RoleFormProps) {
  const [state, formAction, pending] = useActionState(updateUserRole, undefined)

  return (
    <form action={formAction} className="flex flex-wrap items-center gap-2">
      <input type="hidden" name="userId" value={userId} />
      <label className="sr-only" htmlFor={`role-${userId}`}>
        Rôle de {userName}
      </label>
      <select
        id={`role-${userId}`}
        name="role"
        defaultValue={currentRole}
        className="h-11 w-full rounded-md border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:w-auto sm:min-w-36"
      >
        {ROLES.map((role) => (
          <option key={role} value={role}>
            {ROLE_LABELS[role]}
          </option>
        ))}
      </select>
      <Button
        type="submit"
        variant="secondary"
        size="sm"
        className="min-h-11 w-full sm:w-auto"
        disabled={pending}
      >
        {pending && <LoaderCircle className="size-4 animate-spin" aria-hidden />}
        Enregistrer
      </Button>
      {state && !state.ok && <Alert variant="error" className="w-full">{state.error}</Alert>}
      {state && state.ok && state.message && (
        <Alert variant="success" className="w-full">{state.message}</Alert>
      )}
    </form>
  )
}
