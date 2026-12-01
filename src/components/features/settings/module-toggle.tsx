"use client"

import { useActionState } from "react"
import { LoaderCircle } from "lucide-react"

import { toggleModule } from "@/lib/actions/settings.action"
import { Alert } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"

export function ModuleToggle({ flagKey, enabled }: { flagKey: string; enabled: boolean }) {
  const [state, formAction, pending] = useActionState(toggleModule, undefined)

  return (
    <form action={formAction} className="flex flex-col gap-2 sm:items-end">
      <input type="hidden" name="key" value={flagKey} />
      <input type="hidden" name="enabled" value={enabled ? "false" : "true"} />
      <Button type="submit" variant="secondary" size="sm" className="min-h-11" disabled={pending}>
        {pending && <LoaderCircle className="size-4 animate-spin" aria-hidden />}
        {enabled ? "Désactiver" : "Activer"}
      </Button>
      {state && !state.ok && <Alert variant="error">{state.error}</Alert>}
      {state && state.ok && state.message && (
        <Alert variant="success">{state.message}</Alert>
      )}
    </form>
  )
}
