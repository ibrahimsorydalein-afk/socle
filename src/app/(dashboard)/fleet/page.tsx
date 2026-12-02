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

export default async function FleetPage() {
  const user = await requireUser()
  if (!(await can(user, "fms.camions.view"))) return <AccessDenied />

  const supabase = await createClient()
  const { data: citernes } = await supabase.from("fms_citernes").select("id, numero, statut").is("archived_at", null).order("numero")
  const { data: camions } = await supabase.from("fms_camions").select("fms_citerne_id").is("archived_at", null)

  // Côté serveur : seules les citernes libres et disponibles sont proposées.
  const montees = new Set((camions ?? []).map((c) => c.fms_citerne_id).filter((id): id is string => Boolean(id)))
  const citernesLibres = (citernes ?? [])
    .filter((c) => c.statut === "disponible" && !montees.has(c.id))
    .map((c) => ({ id: c.id, numero: c.numero ?? "" }))

  const canCreate = await can(user, "fms.camions.create")

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Flotte</h1>
          <p className="mt-1 text-muted-foreground">Gérer vos véhicules et leurs citernes.</p>
        </div>
      </header>
      <FmsCamionsBoard canCreate={canCreate} statuts={[...FMS_CAMION_STATUTS]} citernes={citernesLibres} />
    </div>
  )
}
