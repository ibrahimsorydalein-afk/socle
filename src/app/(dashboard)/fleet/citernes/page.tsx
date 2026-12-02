import { requireUser } from "@/lib/auth/session"
import { can } from "@/lib/auth/can"
import { AccessDenied } from "@/components/features/auth/access-denied"
import { createClient } from "@/lib/supabase/server"
import { CiternesBoard, type CiterneRow } from "@/components/features/fleet/citernes-board"

export const metadata = { title: "Citernes — Flotte" }

export default async function CiternesPage() {
  const user = await requireUser()
  if (!(await can(user, "fms.citernes.view"))) return <AccessDenied />

  const supabase = await createClient()
  const { data } = await supabase.from("fms_citernes").select("id, numero, capacite_totale, nombre_compartiments, equipements, conformite, created_at").is("archived_at", null).order("created_at", { ascending: false })

  const rows: CiterneRow[] = (data ?? []).map((c) => ({
    id: c.id, numero: c.numero ?? "", capaciteTotale: c.capacite_totale != null ? String(c.capacite_totale) : "", nombreCompartiments: c.nombre_compartiments != null ? String(c.nombre_compartiments) : "", equipements: c.equipements ?? "", conformite: c.conformite ?? "",
  }))

  const canCreate = await can(user, "fms.citernes.create")
  const canUpdate = await can(user, "fms.citernes.update")
  const canDelete = await can(user, "fms.citernes.delete")

  return (
    <div className="space-y-6">
      <header><h1 className="text-3xl font-semibold tracking-tight">Citernes</h1><p className="mt-1 text-muted-foreground">Gérer les citernes.</p></header>
      <CiternesBoard rows={rows} canCreate={canCreate} canUpdate={canUpdate} canDelete={canDelete} />
    </div>
  )
}
