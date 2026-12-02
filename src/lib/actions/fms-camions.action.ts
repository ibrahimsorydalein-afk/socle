"use server"

import { revalidatePath } from "next/cache"
import { z } from "zod"

import { can } from "@/lib/auth/can"
import { logAudit } from "@/lib/audit/server"
import { requireUser } from "@/lib/auth/session"
import { createClient } from "@/lib/supabase/server"
import type { ActionResult } from "@/types/actions"

export const FMS_CAMION_STATUTS = [
  "disponible",
  "affecte_mission",
  "en_mission",
  "attente_maintenance",
  "en_reparation",
  "immobilise_administratif",
  "immobilise_technique",
  "hors_service",
] as const

const camionSchema = z.object({
  identifiantInterne: z.string().trim().max(80).optional().or(z.literal("")),
  immatriculation: z.string().trim().max(40).optional().or(z.literal("")),
  numeroChassis: z.string().trim().max(60).optional().or(z.literal("")),
  marque: z.string().trim().max(80).optional().or(z.literal("")),
  modele: z.string().trim().max(80).optional().or(z.literal("")),
  anneeFabrication: z.coerce.number().int().min(1900).max(2100).optional(),
  typeVehicule: z.string().trim().max(80).optional().or(z.literal("")),
  typeCarburant: z.string().trim().max(60).optional().or(z.literal("")),
  capaciteReservoir: z.coerce.number().min(0).optional(),
  kilometrageActuel: z.coerce.number().min(0).optional(),
  paysImmatriculation: z.string().trim().max(80).optional().or(z.literal("")),
  statut: z.enum(FMS_CAMION_STATUTS).default("disponible"),
})

export async function createFmsCamion(_prev: ActionResult | undefined, formData: FormData): Promise<ActionResult> {
  const user = await requireUser()
  if (!(await can(user, "fms.camions.create"))) return { ok: false, error: "Accès refusé." }

  const parsed = camionSchema.safeParse({
    identifiantInterne: formData.get("identifiantInterne") ?? "",
    immatriculation: formData.get("immatriculation") ?? "",
    numeroChassis: formData.get("numeroChassis") ?? "",
    marque: formData.get("marque") ?? "",
    modele: formData.get("modele") ?? "",
    anneeFabrication: formData.get("anneeFabrication") || undefined,
    typeVehicule: formData.get("typeVehicule") ?? "",
    typeCarburant: formData.get("typeCarburant") ?? "",
    capaciteReservoir: formData.get("capaciteReservoir") || undefined,
    kilometrageActuel: formData.get("kilometrageActuel") || undefined,
    paysImmatriculation: formData.get("paysImmatriculation") ?? "",
    statut: formData.get("statut") || "disponible",
  })
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message || "Valeurs invalides." }

  const d = parsed.data
  const supabase = await createClient()
  const { data: created, error } = await supabase.from("fms_camions").insert({
    identifiant_interne: d.identifiantInterne || null,
    immatriculation: d.immatriculation || null,
    numero_chassis: d.numeroChassis || null,
    marque: d.marque || null,
    modele: d.modele || null,
    annee_fabrication: d.anneeFabrication ?? null,
    type_vehicule: d.typeVehicule || null,
    type_carburant: d.typeCarburant || null,
    capacite_reservoir: d.capaciteReservoir ?? null,
    kilometrage_actuel: d.kilometrageActuel ?? 0,
    pays_immatriculation: d.paysImmatriculation || null,
    statut: d.statut,
    created_by: user.id,
  }).select("id").single()

  if (error || !created) return { ok: false, error: "Création impossible." }

  await logAudit("fms_camion_create", "fms_camions", created.id, { statut: d.statut })
  revalidatePath("/fleet")
  return { ok: true, message: "Camion créé." }
}
