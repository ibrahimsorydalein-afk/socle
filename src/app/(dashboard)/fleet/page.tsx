import { requireUser } from "@/lib/auth/session"
import { can } from "@/lib/auth/can"
import { AccessDenied } from "@/components/features/auth/access-denied"
import { createClient } from "@/lib/supabase/server"
import { FmsCamionsBoard } from "@/components/features/fleet/fms-camions-board"
import { FMS_CAMION_STATUTS } from "@/lib/fms/statuts"

export const metadata = { title: "Flotte — FMS" }

export type FmsCamionRow = {
  id: string
  identifiantInterne: string
  immatriculation: string
  marque: string
  modele: string
  typeVehicule: string
  typeCarburant: string
  capaciteReservoir: string
  kilometrageActuel: string
  statut: string
  paysImmatriculation: string
  citerne: string
}

export default async function FleetPage({ searchParams }: { searchParams: Promise<{ q?: string; statut?: string; pays?: string; type?: string }> }) {
  const user = await requireUser()
  if (!(await can(user, "fms.camions.view"))) return <AccessDenied />

  const sp = await searchParams
  const supabase = await createClient()
  let query = supabase
    .from("fms_camions")
    .select("id, identifiant_interne, immatriculation, marque, modele, type_vehicule, type_carburant, capacite_reservoir, kilometrage_actuel, statut, pays_immatriculation, fms_citernes(id, numero)")
    .is("archived_at", null)

  // Filtres côté serveur (backend) — sanitize pour éviter injection filtre PostgREST.
  const safeQ = (sp.q ?? "").replace(/[(),*%."'\\]/g, " ").trim()
  if (safeQ) query = query.or(`identifiant_interne.ilike.%${safeQ}%,immatriculation.ilike.%${safeQ}%,marque.ilike.%${safeQ}%,modele.ilike.%${safeQ}%`)
  if (sp.statut && sp.statut !== "all") query = query.eq("statut", sp.statut)
  if (sp.pays) query = query.ilike("pays_immatriculation", `%${sp.pays}%`)
  if (sp.type) query = query.ilike("type_vehicule", `%${sp.type}%`)

  const { data } = await query.order("created_at", { ascending: false })

  const rows: FmsCamionRow[] = (data ?? []).map((c) => {
    const citerne = Array.isArray(c.fms_citernes) ? c.fms_citernes[0] : c.fms_citernes
    return {
      id: c.id,
      identifiantInterne: c.identifiant_interne ?? "",
      immatriculation: c.immatriculation ?? "",
      marque: c.marque ?? "",
      modele: c.modele ?? "",
      typeVehicule: c.type_vehicule ?? "",
      typeCarburant: c.type_carburant ?? "",
      capaciteReservoir: c.capacite_reservoir != null ? String(c.capacite_reservoir) : "",
      kilometrageActuel: c.kilometrage_actuel != null ? String(c.kilometrage_actuel) : "0",
      statut: c.statut ?? "disponible",
      paysImmatriculation: c.pays_immatriculation ?? "",
      citerne: citerne?.numero ?? "",
    }
  })

  const canCreate = await can(user, "fms.camions.create")
  const filters = { q: sp.q ?? "", statut: sp.statut ?? "all", pays: sp.pays ?? "", type: sp.type ?? "" }

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Flotte</h1>
          <p className="mt-1 text-muted-foreground">Gérer vos véhicules et leurs citernes.</p>
        </div>
      </header>
      <FmsCamionsBoard rows={rows} canCreate={canCreate} statuts={[...FMS_CAMION_STATUTS]} filters={filters} />
    </div>
  )
}
