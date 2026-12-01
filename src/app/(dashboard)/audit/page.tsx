import { ScrollText } from "lucide-react"

import { AccessDenied } from "@/components/features/auth/access-denied"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { canViewAudit } from "@/lib/auth/permissions"
import { requireUser } from "@/lib/auth/session"
import { createClient } from "@/lib/supabase/server"

export const metadata = { title: "Audit — Socle" }

export default async function AuditPage() {
  const user = await requireUser()
  if (!canViewAudit(user.role)) return <AccessDenied />

  const supabase = await createClient()
  const { data: events } = await supabase
    .from("audit_events")
    .select("id, action, resource_type, resource_id, metadata, created_at")
    .order("created_at", { ascending: false })
    .limit(100)

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-3xl font-semibold tracking-tight">Journal d’audit</h1>
        <p className="mt-1 text-muted-foreground">
          Dernières actions sensibles enregistrées dans l’instance.
        </p>
      </header>

      <Card>
        <CardHeader>
          <CardTitle>Événements</CardTitle>
          <CardDescription>100 derniers événements, du plus récent au plus ancien.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-2">
          {(events ?? []).length === 0 && (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <ScrollText className="size-4" aria-hidden />
              Aucun événement enregistré.
            </div>
          )}
          {events?.map((event) => (
            <div
              key={event.id}
              className="flex flex-col gap-2 rounded-md border border-border p-3 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0 space-y-1">
                <p className="truncate text-sm font-medium">{event.action}</p>
                <p className="truncate text-xs text-muted-foreground">
                  {event.resource_type}
                  {event.resource_id ? ` · ${event.resource_id}` : ""}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant="neutral">
                  {new Intl.DateTimeFormat("fr-FR", {
                    dateStyle: "short",
                    timeStyle: "short",
                  }).format(new Date(event.created_at))}
                </Badge>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  )
}
