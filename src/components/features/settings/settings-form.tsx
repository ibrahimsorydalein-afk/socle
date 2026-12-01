"use client"

import { useActionState } from "react"
import { Save } from "lucide-react"

import { updateSettings } from "@/lib/actions/settings.action"
import { Alert } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

type Props = {
  instanceName: string
  contactEmail: string
  locale: string
}

export function SettingsForm({ instanceName, contactEmail, locale }: Props) {
  const [state, formAction, pending] = useActionState(updateSettings, undefined)

  return (
    <form action={formAction} className="space-y-5">
      <div className="space-y-2">
        <label htmlFor="instanceName" className="text-sm font-medium">
          Nom de l’instance
        </label>
        <Input
          id="instanceName"
          name="instanceName"
          defaultValue={instanceName}
          minLength={2}
          maxLength={80}
          required
        />
      </div>

      <div className="space-y-2">
        <label htmlFor="contactEmail" className="text-sm font-medium">
          Email de contact
        </label>
        <Input
          id="contactEmail"
          name="contactEmail"
          type="email"
          defaultValue={contactEmail}
          placeholder="contact@entreprise.com"
          maxLength={255}
        />
      </div>

      <div className="space-y-2">
        <label htmlFor="locale" className="text-sm font-medium">
          Langue
        </label>
        <select
          id="locale"
          name="locale"
          defaultValue={locale}
          className="h-11 w-full rounded-md border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <option value="fr-GN">Français (Guinée)</option>
          <option value="fr-FR">Français (France)</option>
          <option value="en">English</option>
        </select>
      </div>

      {state && !state.ok && <Alert variant="error">{state.error}</Alert>}
      {state && state.ok && <Alert variant="success">{state.message}</Alert>}

      <Button type="submit" disabled={pending}>
        <Save className="size-4" aria-hidden />
        {pending ? "Enregistrement..." : "Enregistrer"}
      </Button>
    </form>
  )
}
