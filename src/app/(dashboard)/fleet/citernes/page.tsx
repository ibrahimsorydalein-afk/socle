import { requireUser } from "@/lib/auth/session"
import { can } from "@/lib/auth/can"
import { AccessDenied } from "@/components/features/auth/access-denied"
import { createClient } from "@/lib/supabase/server"
import { FMS_CAMION_STATUTS_ACTIFS } from "@/lib/fms/statuts"
import {
  CiternesBoard,
  type AffectationHistoryRow,
  type CamionOption,
} from "@/components/features/fleet/citernes-board"

export const metadata = { title: "Citernes — Flotte" }

export default async function CiternesPage() {
  const user = await requireUser()
  if (!(await can(user, "fms.citernes.view"))) return <AccessDenied />

  const supabase = await createClient()

  // Côté serveur : uniquement les camions ACTIFS, SANS citerne et identifiables.
  const { data: camionsLibresData } = await supabase
    .from("fms_camions")
    .select("id, identifiant_interne, immatriculation")
    .is("archived_at", null)
    .is("fms_citerne_id", null)
    .in("statut", [...FMS_CAMION_STATUTS_ACTIFS])
    .order("immatriculation", { ascending: true })

  const camionsLibres: CamionOption[] = []
  for (const camion of camionsLibresData ?? []) {
    const label = (camion.immatriculation || camion.identifiant_interne || "").trim()
    if (!label) continue
    camionsLibres.push({ id: camion.id, label })
  }

  // Historique des affectations (une ligne par période de montage).
  const { data: affectations } = await supabase
    .from("fms_citerne_affectations")
    .select("id, citerne_id, camion_id, date_debut, date_fin, motif, fms_camions(immatriculation, identifiant_interne)")
    .order("date_debut", { ascending: false })

  const historyByCiterne: Record<string, AffectationHistoryRow[]> = {}
  for (const a of affectations ?? []) {
    const linked = Array.isArray(a.fms_camions) ? a.fms_camions[0] : a.fms_camions
    const row: AffectationHistoryRow = {
      id: a.id,
      camion: linked ? linked.immatriculation || linked.identifiant_interne || "" : "",
      dateDebut: a.date_debut,
      dateFin: a.date_fin,
      motif: a.motif ?? "",
    }
    ;(historyByCiterne[a.citerne_id] ??= []).push(row)
  }

  const [canCreate, canUpdate, canDelete, canAffect] = await Promise.all([
    can(user, "fms.citernes.create"),
    can(user, "fms.citernes.update"),
    can(user, "fms.citernes.delete"),
    can(user, "fms.camions.update"),
  ])

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-3xl font-semibold tracking-tight">Citernes</h1>
        <p className="mt-1 text-muted-foreground">Gérer les citernes, leur statut et leur affectation aux camions.</p>
      </header>
      <CiternesBoard
        camionsLibres={camionsLibres}
        historyByCiterne={historyByCiterne}
        canCreate={canCreate}
        canUpdate={canUpdate}
        canDelete={canDelete}
        canAffect={canAffect}
      />
    </div>
  )
}
