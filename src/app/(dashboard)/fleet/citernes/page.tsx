import { requireUser } from "@/lib/auth/session"
import { can } from "@/lib/auth/can"
import { AccessDenied } from "@/components/features/auth/access-denied"
import { createClient } from "@/lib/supabase/server"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"

export const metadata = { title: "Citernes — Flotte" }

export default async function CiternesPage() {
  const user = await requireUser()
  if (!(await can(user, "fms.camions.view"))) return <AccessDenied />

  const supabase = await createClient()
  const { data } = await supabase
    .from("fms_citernes")
    .select("id, numero, capacite_totale, nombre_compartiments, equipements, conformite, created_at")
    .is("archived_at", null)
    .order("created_at", { ascending: false })

  const rows = data ?? []

  return (
    <div className="space-y-6">
      <header><h1 className="text-3xl font-semibold tracking-tight">Citernes</h1><p className="mt-1 text-muted-foreground">Gérer les citernes.</p></header>
      <div className="overflow-x-auto rounded-lg border border-border bg-card shadow-sm">
        <Table>
          <TableHeader className="bg-muted/50"><TableRow className="hover:bg-transparent"><TableHead>N° citerne</TableHead><TableHead>Capacité totale</TableHead><TableHead>Compartiments</TableHead><TableHead>Équipements</TableHead><TableHead>Conformité</TableHead></TableRow></TableHeader>
          <TableBody>
            {rows.length === 0 ? <TableRow className="hover:bg-transparent"><TableCell colSpan={5} className="h-32 text-center text-muted-foreground">Aucune citerne.</TableCell></TableRow> :
              rows.map((c) => <TableRow key={c.id}><TableCell className="font-medium">{c.numero || "—"}</TableCell><TableCell>{c.capacite_totale != null ? String(c.capacite_totale) : "—"}</TableCell><TableCell>{c.nombre_compartiments ?? "—"}</TableCell><TableCell>{c.equipements || "—"}</TableCell><TableCell><Badge variant={c.conformite ? "success" : "neutral"}>{c.conformite || "—"}</Badge></TableCell></TableRow>)}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
