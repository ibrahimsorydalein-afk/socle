import { requireUser } from "@/lib/auth/session"
import { can } from "@/lib/auth/can"
import { AccessDenied } from "@/components/features/auth/access-denied"
import { createClient } from "@/lib/supabase/server"
import { FmsCamionsBoard } from "@/components/features/fleet/fms-camions-board"
import { FMS_CAMION_STATUTS } from "@/lib/actions/fms-camions.action"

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

export default async function FleetPage() {
  const user = await requireUser()
  if (!(await can(user, "fms.camions.view"))) return <AccessDenied />

  const supabase = await createClient()
  const { data } = await supabase
    .from("fms_camions")
    .select("id, identifiant_interne, immatriculation, marque, modele, type_vehicule, type_carburant, capacite_reservoir, kilometrage_actuel, statut, pays_immatriculation, fms_citernes(id, numero)")
    .is("archived_at", null)
    .order("created_at", { ascending: false })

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

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-3xl font-semibold tracking-tight">Flotte — camions-citernes</h1>
        <p className="mt-1 text-muted-foreground">FMS — gestion des véhicules. `has_permission`, RLS, audit. `module_flags` OFF.</p>
      </header>
      <FmsCamionsBoard rows={rows} canCreate={canCreate} statuts={[...FMS_CAMION_STATUTS]} />
    </div>
  )
}
