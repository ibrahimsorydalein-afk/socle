import { ScrollText } from "lucide-react"

import { AccessDenied } from "@/components/features/auth/access-denied"
import { AuditTable, type AuditRow } from "@/components/features/audit/audit-table"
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

  const rows: AuditRow[] = (events ?? []).map((event) => ({
    id: event.id,
    action: event.action,
    resourceType: event.resource_type,
    resourceId: event.resource_id ?? null,
    createdAt: new Intl.DateTimeFormat("fr-FR", {
      dateStyle: "short",
      timeStyle: "short",
    }).format(new Date(event.created_at)),
  }))

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-3xl font-semibold tracking-tight">Journal d’audit</h1>
        <p className="mt-1 text-muted-foreground">
          Dernières actions sensibles enregistrées dans l’instance. 100 derniers événements.
        </p>
      </header>

      {rows.length === 0 ? (
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <ScrollText className="size-4" aria-hidden />
          Aucun événement enregistré.
        </div>
      ) : (
        <AuditTable events={rows} />
      )}
    </div>
  )
}
