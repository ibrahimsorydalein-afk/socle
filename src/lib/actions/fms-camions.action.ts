"use server"

import { revalidatePath } from "next/cache"
import { z } from "zod"

import { can } from "@/lib/auth/can"
import { logAudit } from "@/lib/audit/server"
import { requireUser } from "@/lib/auth/session"
import { createClient } from "@/lib/supabase/server"
import { FMS_CAMION_STATUTS, FMS_CITERNE_CONFORMITES, FMS_CITERNE_STATUTS, isFmsCamionActif } from "@/lib/fms/statuts"
import type { ActionResult } from "@/types/actions"

const UUID_RE = /^[0-9a-f-]{36}$/
const isUuid = (value: string) => UUID_RE.test(value)

/** Un camion affectable doit être identifiable (immatriculation ou identifiant interne). */
function camionEstIdentifie(immatriculation?: string | null, identifiantInterne?: string | null) {
  return Boolean((immatriculation ?? "").trim() || (identifiantInterne ?? "").trim())
}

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
  const citerneId = typeof citerneRaw === "string" && isUuid(citerneRaw) ? citerneRaw : null

  if (citerneId) {
    if (!isFmsCamionActif(d.statut) || !camionEstIdentifie(d.immatriculation, d.identifiantInterne)) {
      return { ok: false, error: "Une citerne ne peut être associée qu'à un camion actif et identifié." }
    }

    const { data: citerne } = await supabase
      .from("fms_citernes")
      .select("id, statut")
      .eq("id", citerneId)
      .is("archived_at", null)
      .maybeSingle()
    if (!citerne || citerne.statut !== "disponible") {
      return { ok: false, error: "Cette citerne n'est pas disponible." }
    }

    const { data: dejaMontee } = await supabase
      .from("fms_camions")
      .select("id")
      .eq("fms_citerne_id", citerneId)
      .is("archived_at", null)
      .maybeSingle()
    if (dejaMontee) return { ok: false, error: "Cette citerne est déjà montée sur un autre camion." }
  }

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
  const citerneId = typeof citerneRaw === "string" ? (citerneRaw === "" ? null : (isUuid(citerneRaw) ? citerneRaw : null)) : undefined

  const { data: current } = await supabase
    .from("fms_camions")
    .select("statut, immatriculation, identifiant_interne, fms_citerne_id")
    .eq("id", id)
    .is("archived_at", null)
    .maybeSingle()
  if (!current) return { ok: false, error: "Camion introuvable." }

  // Contrôle serveur : on ne peut associer une citerne qu'à un camion actif et identifié.
  if (citerneId && citerneId !== current.fms_citerne_id) {
    const nextStatut = d.statut ?? current.statut
    const nextImmatriculation = d.immatriculation !== undefined ? d.immatriculation : current.immatriculation
    const nextIdentifiant = d.identifiantInterne !== undefined ? d.identifiantInterne : current.identifiant_interne
    if (!isFmsCamionActif(nextStatut) || !camionEstIdentifie(nextImmatriculation, nextIdentifiant)) {
      return { ok: false, error: "Une citerne ne peut être associée qu'à un camion actif et identifié." }
    }

    const { data: citerne } = await supabase
      .from("fms_citernes")
      .select("id, statut")
      .eq("id", citerneId)
      .is("archived_at", null)
      .maybeSingle()
    if (!citerne || citerne.statut !== "disponible") {
      return { ok: false, error: "Cette citerne n'est pas disponible." }
    }

    const { data: dejaMontee } = await supabase
      .from("fms_camions")
      .select("id")
      .eq("fms_citerne_id", citerneId)
      .neq("id", id)
      .is("archived_at", null)
      .maybeSingle()
    if (dejaMontee) return { ok: false, error: "Cette citerne est déjà montée sur un autre camion." }
  }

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
  const { error } = await supabase.from("fms_camions").update({ archived_at: new Date().toISOString(), fms_citerne_id: null }).eq("id", id)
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
export async function getFmsCamionsPage(params: { q: string; statut: string; type: string; page: number; pageSize: number }): Promise<{ rows: { id: string; identifiantInterne: string; immatriculation: string; marque: string; modele: string; typeVehicule: string; typeCarburant: string; capaciteReservoir: string; kilometrageActuel: string; statut: string; paysImmatriculation: string; citerne: string; citerneId: string; capaciteCiterne: string; compartimentsCiterne: string }[]; total: number }> {
  const user = await requireUser()
  if (!(await can(user, "fms.camions.view"))) return { rows: [], total: 0 }

  const supabase = await createClient()
  const page = Math.max(1, params.page || 1)
  const pageSize = Math.max(1, Math.min(100, params.pageSize || 10))

  let query = supabase.from("fms_camions").select("id, identifiant_interne, immatriculation, marque, modele, type_vehicule, type_carburant, capacite_reservoir, kilometrage_actuel, statut, pays_immatriculation, fms_citerne_id, fms_citernes(id, numero, capacite_totale, nombre_compartiments)").is("archived_at", null)

  const safeQ = (params.q ?? "").replace(/[(),*%."'\\]/g, " ").trim()
  if (safeQ) query = query.or(`identifiant_interne.ilike.%${safeQ}%,immatriculation.ilike.%${safeQ}%,marque.ilike.%${safeQ}%,modele.ilike.%${safeQ}%`)
  if (params.statut && params.statut !== "all") query = query.eq("statut", params.statut)
  if (params.type) query = query.ilike("type_vehicule", `%${params.type}%`)

  const { data } = await query.order("created_at", { ascending: false })

  const rows = (data ?? []).map((c) => {
    const citerne = Array.isArray(c.fms_citernes) ? c.fms_citernes[0] : c.fms_citernes
    return { id: c.id, identifiantInterne: c.identifiant_interne ?? "", immatriculation: c.immatriculation ?? "", marque: c.marque ?? "", modele: c.modele ?? "", typeVehicule: c.type_vehicule ?? "", typeCarburant: c.type_carburant ?? "", capaciteReservoir: c.capacite_reservoir != null ? String(c.capacite_reservoir) : "", kilometrageActuel: c.kilometrage_actuel != null ? String(c.kilometrage_actuel) : "0", statut: c.statut ?? "disponible", paysImmatriculation: c.pays_immatriculation ?? "", citerne: citerne?.numero ?? "", citerneId: c.fms_citerne_id ?? "", capaciteCiterne: citerne?.capacite_totale != null ? String(citerne.capacite_totale) : "", compartimentsCiterne: citerne?.nombre_compartiments != null ? String(citerne.nombre_compartiments) : "" }
  })

  const total = rows.length
  const start = (page - 1) * pageSize
  return { rows: rows.slice(start, start + pageSize), total }
}


/** Filtrage + pagination des citernes côté serveur (backend). */
export async function getFmsCiternesPage(params: { q: string; statut: string; page: number; pageSize: number }): Promise<{ rows: { id: string; numero: string; numeroSerie: string; statut: string; capaciteTotale: string; nombreCompartiments: string; equipements: string; conformite: string; paysImmatriculation: string; dateMiseEnService: string; camion: string; camionId: string }[]; total: number }> {
  const user = await requireUser()
  if (!(await can(user, "fms.citernes.view"))) return { rows: [], total: 0 }

  const supabase = await createClient()
  const page = Math.max(1, params.page || 1)
  const pageSize = Math.max(1, Math.min(100, params.pageSize || 10))

  let query = supabase
    .from("fms_citernes")
    .select("id, numero, numero_serie, statut, capacite_totale, nombre_compartiments, equipements, conformite, pays_immatriculation, date_mise_en_service, created_at", { count: "exact" })
    .is("archived_at", null)

  const safeQ = (params.q ?? "").replace(/[(),*%."'\\]/g, " ").trim()
  if (safeQ) query = query.or(`numero.ilike.%${safeQ}%,numero_serie.ilike.%${safeQ}%`)
  if (params.statut && params.statut !== "all") query = query.eq("statut", params.statut)

  const from = (page - 1) * pageSize
  const { data, error, count } = await query.order("created_at", { ascending: false }).range(from, from + pageSize - 1)
  if (error) return { rows: [], total: 0 }

  const { data: camions } = await supabase
    .from("fms_camions")
    .select("id, identifiant_interne, immatriculation, fms_citerne_id")
    .is("archived_at", null)

  const camionByCiterne = new Map<string, { id: string; label: string }>()
  for (const camion of camions ?? []) {
    if (camion.fms_citerne_id) {
      camionByCiterne.set(camion.fms_citerne_id, {
        id: camion.id,
        label: camion.immatriculation || camion.identifiant_interne || "",
      })
    }
  }

  const rows = (data ?? []).map((c) => {
    const camion = camionByCiterne.get(c.id)
    return {
      id: c.id,
      numero: c.numero ?? "",
      numeroSerie: c.numero_serie ?? "",
      statut: c.statut ?? "disponible",
      capaciteTotale: c.capacite_totale != null ? String(c.capacite_totale) : "",
      nombreCompartiments: c.nombre_compartiments != null ? String(c.nombre_compartiments) : "",
      equipements: c.equipements ?? "",
      conformite: c.conformite ?? "",
      paysImmatriculation: c.pays_immatriculation ?? "",
      dateMiseEnService: c.date_mise_en_service ?? "",
      camion: camion?.label ?? "",
      camionId: camion?.id ?? "",
    }
  })

  return { rows, total: count ?? 0 }
}

const citerneSchema = z.object({
  numero: z.string().trim().max(80).optional().or(z.literal("")),
  numeroSerie: z.string().trim().max(80).optional().or(z.literal("")),
  capaciteTotale: z.coerce.number().min(0).optional(),
  nombreCompartiments: z.coerce.number().int().min(0).optional(),
  equipements: z.array(z.string().trim().min(1).max(60)).max(30).optional(),
  conformite: z.enum(FMS_CITERNE_CONFORMITES).optional().or(z.literal("")),
  paysImmatriculation: z.string().trim().max(80).optional().or(z.literal("")),
  dateMiseEnService: z.string().trim().max(20).optional().or(z.literal("")),
  statut: z.enum(FMS_CITERNE_STATUTS).optional(),
})

function normalizeEquipements(value?: string[]) {
  return Array.from(new Set((value ?? []).map((v) => v.trim()).filter(Boolean))).join(", ")
}

export async function createFmsCiterne(formData: FormData): Promise<ActionResult> {
  const user = await requireUser()
  if (!(await can(user, "fms.citernes.create"))) return { ok: false, error: "Accès refusé." }
  const parsed = citerneSchema.safeParse({
    numero: formData.get("numero") ?? "",
    numeroSerie: formData.get("numeroSerie") ?? "",
    capaciteTotale: formData.get("capaciteTotale") || undefined,
    nombreCompartiments: formData.get("nombreCompartiments") || undefined,
    equipements: formData.getAll("equipements").map(String),
    conformite: formData.get("conformite") ?? "",
    paysImmatriculation: formData.get("paysImmatriculation") ?? "",
    dateMiseEnService: formData.get("dateMiseEnService") ?? "",
    statut: formData.get("statut") || "disponible",
  })
  if (!parsed.success) return { ok: false, error: "Valeurs invalides." }
  const d = parsed.data
  const supabase = await createClient()
  const { data: created, error } = await supabase.from("fms_citernes").insert({
    numero: d.numero || null,
    numero_serie: d.numeroSerie || null,
    capacite_totale: d.capaciteTotale ?? null,
    nombre_compartiments: d.nombreCompartiments ?? null,
    equipements: normalizeEquipements(d.equipements) || null,
    conformite: d.conformite || null,
    pays_immatriculation: d.paysImmatriculation || null,
    date_mise_en_service: d.dateMiseEnService || null,
    statut: d.statut || "disponible",
    created_by: user.id,
  }).select("id").single()
  if (error || !created) return { ok: false, error: "Création impossible." }
  await logAudit("fms_citerne_create", "fms_citernes", created.id, { statut: d.statut || "disponible" })
  revalidatePath("/fleet/citernes")
  return { ok: true, message: "Citerne créée." }
}

export async function updateFmsCiterne(id: string, formData: FormData): Promise<ActionResult> {
  const user = await requireUser()
  if (!(await can(user, "fms.citernes.update"))) return { ok: false, error: "Accès refusé." }
  if (!isUuid(id)) return { ok: false, error: "Citerne invalide." }
  const parsed = citerneSchema.safeParse({
    numero: formData.get("numero") ?? undefined,
    numeroSerie: formData.get("numeroSerie") ?? undefined,
    capaciteTotale: formData.get("capaciteTotale") || undefined,
    nombreCompartiments: formData.get("nombreCompartiments") || undefined,
    equipements: formData.getAll("equipements").map(String),
    conformite: formData.get("conformite") ?? undefined,
    paysImmatriculation: formData.get("paysImmatriculation") ?? undefined,
    dateMiseEnService: formData.get("dateMiseEnService") ?? undefined,
    statut: formData.get("statut") || undefined,
  })
  if (!parsed.success) return { ok: false, error: "Valeurs invalides." }
  const d = parsed.data
  const supabase = await createClient()
  const { error } = await supabase.from("fms_citernes").update({
    ...(d.numero !== undefined ? { numero: d.numero || null } : {}),
    ...(d.numeroSerie !== undefined ? { numero_serie: d.numeroSerie || null } : {}),
    ...(d.capaciteTotale !== undefined ? { capacite_totale: d.capaciteTotale } : {}),
    ...(d.nombreCompartiments !== undefined ? { nombre_compartiments: d.nombreCompartiments } : {}),
    ...(d.equipements !== undefined ? { equipements: normalizeEquipements(d.equipements) || null } : {}),
    ...(d.conformite !== undefined ? { conformite: d.conformite || null } : {}),
    ...(d.paysImmatriculation !== undefined ? { pays_immatriculation: d.paysImmatriculation || null } : {}),
    ...(d.dateMiseEnService !== undefined ? { date_mise_en_service: d.dateMiseEnService || null } : {}),
    ...(d.statut !== undefined ? { statut: d.statut } : {}),
  }).eq("id", id)
  if (error) return { ok: false, error: "Mise à jour impossible." }
  await logAudit("fms_citerne_update", "fms_citernes", id, { statut: d.statut })
  revalidatePath("/fleet/citernes")
  return { ok: true, message: "Citerne mise à jour." }
}

const affectationSchema = z.object({
  camionId: z.string().refine(isUuid, "Camion invalide"),
  citerneId: z.string().refine(isUuid, "Citerne invalide").nullable(),
  motif: z.string().trim().max(200).optional().or(z.literal("")),
})

/** Affecte (ou détache si `citerneId` est null) une citerne à un camion. */
export async function affecterFmsCiterne(input: {
  camionId: string
  citerneId: string | null
  motif?: string
}): Promise<ActionResult> {
  const user = await requireUser()
  if (!(await can(user, "fms.camions.update"))) return { ok: false, error: "Accès refusé." }
  const parsed = affectationSchema.safeParse(input)
  if (!parsed.success) return { ok: false, error: "Valeurs invalides." }

  const supabase = await createClient()
  const { error } = await supabase.rpc("fms_affecter_citerne", {
    p_camion_id: parsed.data.camionId,
    // null est accepté par la fonction SQL (détachement).
    p_citerne_id: parsed.data.citerneId as string,
    p_motif: parsed.data.motif || undefined,
  })
  if (error) {
    if (error.message.includes("Accès refusé")) return { ok: false, error: "Accès refusé." }
    if (error.message.includes("Camion non actif")) return { ok: false, error: "Ce camion doit être actif et identifié pour recevoir une citerne." }
    if (error.message.includes("déjà une citerne")) return { ok: false, error: "Ce camion a déjà une citerne." }
    if (error.message.includes("introuvable")) return { ok: false, error: "Camion ou citerne introuvable." }
    return { ok: false, error: "Affectation impossible." }
  }
  revalidatePath("/fleet")
  revalidatePath("/fleet/citernes")
  return { ok: true, message: parsed.data.citerneId ? "Citerne affectée." : "Citerne détachée." }
}

export async function deleteFmsCiterne(id: string): Promise<ActionResult> {
  const user = await requireUser()
  if (!(await can(user, "fms.citernes.delete"))) return { ok: false, error: "Accès refusé." }
  if (!isUuid(id)) return { ok: false, error: "Citerne invalide." }
  const supabase = await createClient()
  // Archivage logique : l'historique des affectations est conservé (RG12).
  const { error } = await supabase.rpc("fms_archiver_citerne", { p_citerne_id: id })
  if (error) {
    if (error.message.includes("Accès refusé")) return { ok: false, error: "Accès refusé." }
    return { ok: false, error: "Suppression impossible." }
  }
  revalidatePath("/fleet")
  revalidatePath("/fleet/citernes")
  return { ok: true, message: "Citerne archivée." }
}
