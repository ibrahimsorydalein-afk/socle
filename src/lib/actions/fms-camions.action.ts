"use server"

import { revalidatePath } from "next/cache"
import { z } from "zod"

import { can } from "@/lib/auth/can"
import { logAudit } from "@/lib/audit/server"
import { requireUser } from "@/lib/auth/session"
import { createClient } from "@/lib/supabase/server"
import { FMS_CAMION_STATUTS } from "@/lib/fms/statuts"
import type { ActionResult } from "@/types/actions"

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
  const citerneRaw = formData.get("fmsCiterneId")
  const citerneId = typeof citerneRaw === "string" && /^[0-9a-f-]{36}$/.test(citerneRaw) ? citerneRaw : null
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
    fms_citerne_id: citerneId,
    created_by: user.id,
  }).select("id").single()

  if (error || !created) return { ok: false, error: "Création impossible." }

  await logAudit("fms_camion_create", "fms_camions", created.id, { statut: d.statut })
  revalidatePath("/fleet")
  return { ok: true, message: "Camion créé." }
}


const camionUpdateSchema = camionSchema.partial()

export async function updateFmsCamion(id: string, formData: FormData): Promise<ActionResult> {
  const user = await requireUser()
  if (!(await can(user, "fms.camions.update"))) return { ok: false, error: "Accès refusé." }
  if (!/^[0-9a-f-]{36}$/.test(id)) return { ok: false, error: "Camion invalide." }

  const parsed = camionUpdateSchema.safeParse({
    identifiantInterne: formData.get("identifiantInterne") ?? undefined,
    immatriculation: formData.get("immatriculation") ?? undefined,
    marque: formData.get("marque") ?? undefined,
    modele: formData.get("modele") ?? undefined,
    kilometrageActuel: formData.get("kilometrageActuel") || undefined,
    statut: formData.get("statut") || undefined,
  })
  if (!parsed.success) return { ok: false, error: "Valeurs invalides." }

  const d = parsed.data
  const supabase = await createClient()
  const citerneRaw = formData.get("fmsCiterneId")
  const citerneId = typeof citerneRaw === "string" ? (citerneRaw === "" ? null : (/^[0-9a-f-]{36}$/.test(citerneRaw) ? citerneRaw : null)) : undefined
  const { error } = await supabase.from("fms_camions").update({
    ...(d.identifiantInterne !== undefined ? { identifiant_interne: d.identifiantInterne || null } : {}),
    ...(d.immatriculation !== undefined ? { immatriculation: d.immatriculation || null } : {}),
    ...(d.marque !== undefined ? { marque: d.marque || null } : {}),
    ...(d.modele !== undefined ? { modele: d.modele || null } : {}),
    ...(d.kilometrageActuel !== undefined ? { kilometrage_actuel: d.kilometrageActuel } : {}),
    ...(d.statut !== undefined ? { statut: d.statut } : {}),
    ...(citerneId !== undefined ? { fms_citerne_id: citerneId } : {}),
  }).eq("id", id)

  if (error) return { ok: false, error: "Mise à jour impossible." }
  await logAudit("fms_camion_update", "fms_camions", id, { ...d })
  revalidatePath("/fleet")
  return { ok: true, message: "Camion mis à jour." }
}

/** Désactiver (immobiliser) un camion. */
export async function deactivateFmsCamion(id: string): Promise<ActionResult> {
  const user = await requireUser()
  if (!(await can(user, "fms.camions.update"))) return { ok: false, error: "Accès refusé." }
  if (!/^[0-9a-f-]{36}$/.test(id)) return { ok: false, error: "Camion invalide." }
  const supabase = await createClient()
  const { error } = await supabase.from("fms_camions").update({ statut: "hors_service" }).eq("id", id)
  if (error) return { ok: false, error: "Désactivation impossible." }
  await logAudit("fms_camion_update", "fms_camions", id, { statut: "hors_service" })
  revalidatePath("/fleet")
  return { ok: true, message: "Camion désactivé." }
}

/** Archiver (suppression logique). */
export async function archiveFmsCamion(id: string): Promise<ActionResult> {
  const user = await requireUser()
  if (!(await can(user, "fms.camions.update"))) return { ok: false, error: "Accès refusé." }
  if (!/^[0-9a-f-]{36}$/.test(id)) return { ok: false, error: "Camion invalide." }
  const supabase = await createClient()
  const { error } = await supabase.from("fms_camions").update({ archived_at: new Date().toISOString() }).eq("id", id)
  if (error) return { ok: false, error: "Suppression impossible." }
  await logAudit("fms_camion_archive", "fms_camions", id, {})
  revalidatePath("/fleet")
  return { ok: true, message: "Camion supprimé." }
}


/** Suppression dure (protégée). Préférer archiver. */
export async function deleteFmsCamion(id: string): Promise<ActionResult> {
  const user = await requireUser()
  if (!(await can(user, "fms.camions.delete"))) return { ok: false, error: "Accès refusé." }
  if (!/^[0-9a-f-]{36}$/.test(id)) return { ok: false, error: "Camion invalide." }
  const supabase = await createClient()
  const { error } = await supabase.from("fms_camions").delete().eq("id", id)
  if (error) return { ok: false, error: "Suppression impossible." }
  await logAudit("fms_camion_delete", "fms_camions", id, {})
  revalidatePath("/fleet")
  return { ok: true, message: "Camion supprimé." }
}


/** Filtrage + pagination FMS côté serveur (backend). */
export async function getFmsCamionsPage(params: { q: string; statut: string; type: string; page: number; pageSize: number }): Promise<{ rows: { id: string; identifiantInterne: string; immatriculation: string; marque: string; modele: string; typeVehicule: string; typeCarburant: string; capaciteReservoir: string; kilometrageActuel: string; statut: string; paysImmatriculation: string; citerne: string; citerneId: string }[]; total: number }> {
  const user = await requireUser()
  if (!(await can(user, "fms.camions.view"))) return { rows: [], total: 0 }

  const supabase = await createClient()
  const page = Math.max(1, params.page || 1)
  const pageSize = Math.max(1, Math.min(100, params.pageSize || 10))

  let query = supabase.from("fms_camions").select("id, identifiant_interne, immatriculation, marque, modele, type_vehicule, type_carburant, capacite_reservoir, kilometrage_actuel, statut, pays_immatriculation, fms_citerne_id, fms_citernes(id, numero)").is("archived_at", null)

  const safeQ = (params.q ?? "").replace(/[(),*%."'\\]/g, " ").trim()
  if (safeQ) query = query.or(`identifiant_interne.ilike.%${safeQ}%,immatriculation.ilike.%${safeQ}%,marque.ilike.%${safeQ}%,modele.ilike.%${safeQ}%`)
  if (params.statut && params.statut !== "all") query = query.eq("statut", params.statut)
  if (params.type) query = query.ilike("type_vehicule", `%${params.type}%`)

  const { data } = await query.order("created_at", { ascending: false })

  const rows = (data ?? []).map((c) => {
    const citerne = Array.isArray(c.fms_citernes) ? c.fms_citernes[0] : c.fms_citernes
    return { id: c.id, identifiantInterne: c.identifiant_interne ?? "", immatriculation: c.immatriculation ?? "", marque: c.marque ?? "", modele: c.modele ?? "", typeVehicule: c.type_vehicule ?? "", typeCarburant: c.type_carburant ?? "", capaciteReservoir: c.capacite_reservoir != null ? String(c.capacite_reservoir) : "", kilometrageActuel: c.kilometrage_actuel != null ? String(c.kilometrage_actuel) : "0", statut: c.statut ?? "disponible", paysImmatriculation: c.pays_immatriculation ?? "", citerne: citerne?.numero ?? "", citerneId: c.fms_citerne_id ?? "" }
  })

  const total = rows.length
  const start = (page - 1) * pageSize
  return { rows: rows.slice(start, start + pageSize), total }
}


const citerneSchema = z.object({
  numero: z.string().trim().max(80).optional().or(z.literal("")),
  capaciteTotale: z.coerce.number().min(0).optional(),
  nombreCompartiments: z.coerce.number().int().min(0).optional(),
  equipements: z.string().trim().max(500).optional().or(z.literal("")),
  conformite: z.string().trim().max(200).optional().or(z.literal("")),
})

export async function createFmsCiterne(formData: FormData): Promise<ActionResult> {
  const user = await requireUser()
  if (!(await can(user, "fms.citernes.create"))) return { ok: false, error: "Accès refusé." }
  const parsed = citerneSchema.safeParse({
    numero: formData.get("numero") ?? "", capaciteTotale: formData.get("capaciteTotale") || undefined,
    nombreCompartiments: formData.get("nombreCompartiments") || undefined, equipements: formData.get("equipements") ?? "", conformite: formData.get("conformite") ?? "",
  })
  if (!parsed.success) return { ok: false, error: "Valeurs invalides." }
  const d = parsed.data
  const supabase = await createClient()
  const { error } = await supabase.from("fms_citernes").insert({
    numero: d.numero || null, capacite_totale: d.capaciteTotale ?? null, nombre_compartiments: d.nombreCompartiments ?? null, equipements: d.equipements || null, conformite: d.conformite || null, created_by: user.id,
  })
  if (error) return { ok: false, error: "Création impossible." }
  await logAudit("fms_citerne_create", "fms_citernes", undefined, {})
  revalidatePath("/fleet/citernes")
  return { ok: true, message: "Citerne créée." }
}

export async function updateFmsCiterne(id: string, formData: FormData): Promise<ActionResult> {
  const user = await requireUser()
  if (!(await can(user, "fms.citernes.update"))) return { ok: false, error: "Accès refusé." }
  if (!/^[0-9a-f-]{36}$/.test(id)) return { ok: false, error: "Citerne invalide." }
  const parsed = citerneSchema.safeParse({
    numero: formData.get("numero") ?? undefined, capaciteTotale: formData.get("capaciteTotale") || undefined,
    nombreCompartiments: formData.get("nombreCompartiments") || undefined, equipements: formData.get("equipements") ?? undefined, conformite: formData.get("conformite") ?? undefined,
  })
  if (!parsed.success) return { ok: false, error: "Valeurs invalides." }
  const d = parsed.data
  const supabase = await createClient()
  const { error } = await supabase.from("fms_citernes").update({
    ...(d.numero !== undefined ? { numero: d.numero || null } : {}), ...(d.capaciteTotale !== undefined ? { capacite_totale: d.capaciteTotale } : {}),
    ...(d.nombreCompartiments !== undefined ? { nombre_compartiments: d.nombreCompartiments } : {}), ...(d.equipements !== undefined ? { equipements: d.equipements || null } : {}), ...(d.conformite !== undefined ? { conformite: d.conformite || null } : {}),
  }).eq("id", id)
  if (error) return { ok: false, error: "Mise à jour impossible." }
  await logAudit("fms_citerne_update", "fms_citernes", id, {})
  revalidatePath("/fleet/citernes")
  return { ok: true, message: "Citerne mise à jour." }
}


export async function deleteFmsCiterne(id: string): Promise<ActionResult> {
  const user = await requireUser()
  if (!(await can(user, "fms.citernes.delete"))) return { ok: false, error: "Accès refusé." }
  if (!/^[0-9a-f-]{36}$/.test(id)) return { ok: false, error: "Citerne invalide." }
  const supabase = await createClient()
  const { error } = await supabase.from("fms_citernes").delete().eq("id", id)
  if (error) return { ok: false, error: "Suppression impossible." }
  await logAudit("fms_citerne_update", "fms_citernes", id, { deleted: true })
  revalidatePath("/fleet/citernes")
  return { ok: true, message: "Citerne supprimée." }
}
