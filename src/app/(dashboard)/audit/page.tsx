import { ScrollText } from "lucide-react"

import { AccessDenied } from "@/components/features/auth/access-denied"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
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
        <CardContent className="space-y-3">
          {(events ?? []).length === 0 ? (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <ScrollText className="size-4" aria-hidden />
              Aucun événement enregistré.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="hover:bg-transparent">
                    <TableHead>Action</TableHead>
                    <TableHead>Ressource</TableHead>
                    <TableHead>Élément</TableHead>
                    <TableHead className="text-right">Date</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {events?.map((event) => (
                    <TableRow key={event.id}>
                      <TableCell className="max-w-[16rem] truncate font-medium">{event.action}</TableCell>
                      <TableCell className="text-muted-foreground">{event.resource_type}</TableCell>
                      <TableCell className="max-w-[12rem] truncate text-muted-foreground">
                        {event.resource_id ?? "—"}
                      </TableCell>
                      <TableCell className="text-right">
                        <Badge variant="neutral">
                          {new Intl.DateTimeFormat("fr-FR", {
                            dateStyle: "short",
                            timeStyle: "short",
                          }).format(new Date(event.created_at))}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
