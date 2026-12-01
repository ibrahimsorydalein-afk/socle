import { CircleCheck, LockKeyhole } from "lucide-react"

import { SettingsForm } from "@/components/features/settings/settings-form"
import { Alert } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { toggleModuleAction } from "@/lib/actions/settings.action"
import { requireUser } from "@/lib/auth/session"
import { createClient } from "@/lib/supabase/server"

export const metadata = { title: "Paramètres — Socle" }

export default async function SettingsPage() {
  const user = await requireUser()
  const supabase = await createClient()

  const [{ data: settings }, { data: flags }] = await Promise.all([
    supabase
      .from("instance_settings")
      .select("instance_name, contact_email, locale")
      .eq("id", 1)
      .maybeSingle(),
    supabase.from("module_flags").select("key, enabled").order("key"),
  ])

  const canEdit = user.role === "admin"

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-3xl font-semibold tracking-tight">Paramètres</h1>
        <p className="mt-1 text-muted-foreground">
          Identité et modules de cette instance.
        </p>
      </header>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Instance</CardTitle>
            <CardDescription>
              Informations affichées dans l’espace de travail.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {canEdit ? (
              <SettingsForm
                instanceName={settings?.instance_name ?? "Socle"}
                contactEmail={settings?.contact_email ?? ""}
                locale={settings?.locale ?? "fr-GN"}
              />
            ) : (
              <Alert variant="info">
                <LockKeyhole className="size-4" aria-hidden />
                Seul un administrateur peut modifier ces paramètres.
              </Alert>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Modules</CardTitle>
            <CardDescription>
              Un module reste désactivé tant que son cas réel n’est pas validé.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {(flags ?? []).map((flag) => (
              <div
                key={flag.key}
                className="flex items-center justify-between gap-3 rounded-md border border-border px-3 py-2"
              >
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium">{flag.key}</span>
                  <Badge variant={flag.enabled ? "success" : "neutral"}>
                    {flag.enabled ? "Actif" : "Inactif"}
                  </Badge>
                </div>
                {canEdit && (
                  <form action={toggleModuleAction}>
                    <input type="hidden" name="key" value={flag.key} />
                    <input type="hidden" name="enabled" value={flag.enabled ? "false" : "true"} />
                    <Button type="submit" variant="secondary" size="sm">
                      {flag.enabled ? "Désactiver" : "Activer"}
                    </Button>
                  </form>
                )}
              </div>
            ))}
            {(flags ?? []).length === 0 && (
              <p className="text-sm text-muted-foreground">Aucun module configuré.</p>
            )}
            <Alert variant="warning">
              <CircleCheck className="size-4" aria-hidden />
              Aucun cas réel validé : ne pas activer de module pour la production.
            </Alert>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
