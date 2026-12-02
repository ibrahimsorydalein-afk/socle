"use server"

import { revalidatePath } from "next/cache"

import { logAudit } from "@/lib/audit/server"

import { requireUser } from "@/lib/auth/session"
import { createAdminClient } from "@/lib/supabase/admin"
import { can } from "@/lib/auth/can"
import { createClient } from "@/lib/supabase/server"
import { z } from "zod"
import type { ActionResult } from "@/types/actions"

export async function updateUserRole(
  _previous: ActionResult | undefined,
  formData: FormData
): Promise<ActionResult> {
  const actor = await requireUser()
  if (!(await can(actor, "users.manage"))) return { ok: false, error: "Accès refusé." }

  const userId = formData.get("userId")
  const role = formData.get("role")

  if (typeof userId !== "string" || !userId.match(/^[0-9a-f-]{36}$/)) {
    return { ok: false, error: "Utilisateur invalide." }
  }
  if (typeof role !== "string" || role.trim().length === 0) {
    return { ok: false, error: "Rôle invalide." }
  }
  if (userId === actor.id) {
    return { ok: false, error: "Vous ne pouvez pas modifier votre propre rôle." }
  }

  const supabase = await createClient()

  // Le rôle doit exister et être actif (source de vérité : table roles).
  const { data: roleRow } = await supabase
    .from("roles")
    .select("key, is_active")
    .eq("key", role)
    .eq("is_active", true)
    .maybeSingle()
  if (!roleRow) return { ok: false, error: "Rôle invalide ou inactif." }

  const { error } = await supabase
    .from("profiles")
    .update({ role })
    .eq("id", userId)

  if (error) return { ok: false, error: "Mise à jour impossible." }

  await logAudit("role_change", "profiles", userId, { role })
  revalidatePath("/users")
  return { ok: true, message: "Rôle mis à jour." }
}



export async function updateUserProfile(
  _previous: ActionResult | undefined,
  formData: FormData
): Promise<ActionResult> {
  const actor = await requireUser()
  if (!(await can(actor, "users.manage"))) return { ok: false, error: "Accès refusé." }

  const isActiveRaw = formData.get("isActive")
  const isActive = isActiveRaw === "true" || isActiveRaw === "on" || isActiveRaw === "1"

  // Validation Zod stricte de toutes les entrées.
  const parsed = updateUserProfileSchema.safeParse({
    userId: formData.get("userId"),
    fullName: formData.get("fullName"),
    role: formData.get("role"),
    email: formData.get("email") ?? "",
    phone: formData.get("phone") ?? "",
    jobTitle: formData.get("jobTitle") ?? "",
    department: formData.get("department") ?? "",
    isActive,
  })

  if (!parsed.success) {
    const first = parsed.error.issues[0]?.message
    return { ok: false, error: first || "Valeurs invalides." }
  }

  const { userId, fullName, role, email, phone, jobTitle, department } = parsed.data

  // Anti-élévation : protéger l’administration et l’auto-désactivation.
  if (userId === actor.id && role !== "admin") {
    return { ok: false, error: "Vous ne pouvez pas vous retirer le rôle administrateur." }
  }
  if (userId === actor.id && !parsed.data.isActive) {
    return { ok: false, error: "Vous ne pouvez pas vous désactiver vous-même." }
  }

  const supabase = await createClient()

  // Anti-prise de contrôle : un rôle délégué avec `users.manage` ne doit pas
  // pouvoir modifier un compte administrateur ni changer l'email d'un autre
  // utilisateur (vecteur de réinitialisation de mot de passe → takeover).
  const targetIsSelf = userId === actor.id
  if (!targetIsSelf) {
    const { data: target } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", userId)
      .maybeSingle()

    if (target?.role === "admin" && actor.role !== "admin") {
      return { ok: false, error: "Seul un administrateur peut modifier un compte administrateur." }
    }
    if (email && email.trim() && actor.role !== "admin") {
      return { ok: false, error: "Seul un administrateur peut modifier l’email d’un autre utilisateur." }
    }
  }

  // Email (auth) + profil (nom/rôle/état). Modification concerne tout.
  if (email && email.trim()) {
    const adminClient = createAdminClient()
    const { error: emailError } = await adminClient.auth.admin.updateUserById(userId, {
      email: email.trim(),
    })
    if (emailError) return { ok: false, error: "Mise à jour de l’email impossible." }
  }

  // Le rôle doit exister et être actif (source de vérité : table roles).
  const { data: roleRow } = await supabase
    .from("roles")
    .select("key, is_active")
    .eq("key", role)
    .eq("is_active", true)
    .maybeSingle()
  if (!roleRow) return { ok: false, error: "Rôle invalide ou inactif." }

  const { error } = await supabase
    .from("profiles")
    .update({
      full_name: fullName.trim(),
      role,
      is_active: parsed.data.isActive,
      phone: phone ? phone.trim() : null,
      job_title: jobTitle ? jobTitle.trim() : null,
      department: department ? department.trim() : null,
    })
    .eq("id", userId)

  if (error) return { ok: false, error: "Mise à jour impossible." }

  await logAudit("update", "profiles", userId, { role, is_active: parsed.data.isActive })
  revalidatePath("/users")
  revalidatePath(`/users/${userId}`)
  return { ok: true, message: "Utilisateur mis à jour." }
}


const updateUserProfileSchema = z.object({
  userId: z.string().uuid("Utilisateur invalide"),
  fullName: z.string().trim().min(2, "Nom trop court").max(120),
  role: z.string().trim().min(1, "Rôle invalide").max(80),
  email: z.string().trim().email("Email invalide").max(255).optional().or(z.literal("")),
  phone: z.string().trim().max(40).optional().or(z.literal("")),
  jobTitle: z.string().trim().max(120).optional().or(z.literal("")),
  department: z.string().trim().max(120).optional().or(z.literal("")),
  isActive: z.boolean(),
})

const createUserSchema = z.object({
  email: z.string().trim().email("Email invalide").max(255),
  password: z.string().min(8, "Mot de passe trop court").max(128),
  fullName: z.string().trim().min(2, "Nom trop court").max(120),
  role: z.string().trim().min(1).max(80),
  phone: z.string().trim().max(40).optional(),
  jobTitle: z.string().trim().max(120).optional(),
  department: z.string().trim().max(120).optional(),
})

export async function createUser(
  _previous: ActionResult | undefined,
  formData: FormData
): Promise<ActionResult> {
  const actor = await requireUser()
  if (!(await can(actor, "users.manage"))) return { ok: false, error: "Accès refusé." }

  const parsed = createUserSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
    fullName: formData.get("fullName"),
    role: formData.get("role"),
    phone: (formData.get("phone") as string) || undefined,
    jobTitle: (formData.get("jobTitle") as string) || undefined,
    department: (formData.get("department") as string) || undefined,
  })

  if (!parsed.success) {
    const first = parsed.error.issues[0]?.message
    return { ok: false, error: first || "Valeurs invalides." }
  }

  const adminClient = createAdminClient()
  const { data: created, error: createError } = await adminClient.auth.admin.createUser({
    email: parsed.data.email,
    password: parsed.data.password,
    email_confirm: true,
    user_metadata: { full_name: parsed.data.fullName },
  })

  if (createError || !created.user) {
    return { ok: false, error: "Création impossible." }
  }

  // Le trigger handle_new_user crée le profil (operator par défaut) ;
  // on définit nom + rôle via le client authentifié admin (passe le trigger).
  const supabase = await createClient()

  // Rôle valide + actif (source de vérité : table roles).
  const { data: roleRow } = await supabase
    .from("roles")
    .select("key, is_active")
    .eq("key", parsed.data.role)
    .eq("is_active", true)
    .maybeSingle()
  if (!roleRow) {
    await adminClient.auth.admin.deleteUser(created.user.id).catch(() => undefined)
    return { ok: false, error: "Rôle invalide ou inactif." }
  }

  const { error: profileError } = await supabase
    .from("profiles")
    .update({
      full_name: parsed.data.fullName,
      role: parsed.data.role,
      phone: parsed.data.phone ?? null,
      job_title: parsed.data.jobTitle ?? null,
      department: parsed.data.department ?? null,
    })
    .eq("id", created.user.id)

  if (profileError) {
    // Rollback : pas d'utilisateur authentifié sans profil cohérent.
    await adminClient.auth.admin.deleteUser(created.user.id).catch(() => undefined)
    return { ok: false, error: "Création impossible." }
  }

  await logAudit("update", "profiles", created.user.id, { role: parsed.data.role, created: true })
  revalidatePath("/users")
  return { ok: true, message: "Utilisateur créé." }
}


export type UsersPageFilters = {
  q: string
  role: string
  status: string
  page: number
  pageSize: number
}

export type UsersPageResult = {
  rows: {
    id: string
    name: string
    email: string
    role: string
    status: string
    createdAt: string
    phone?: string
    jobTitle?: string
    department?: string
  }[]
  total: number
}

/**
 * Filtrage + pagination CÔTÉ BACKEND (serveur).
 * Le tableau visuel reçoit une page prête à rendre.
 */
export async function getUsersPage(filters: UsersPageFilters): Promise<UsersPageResult> {
  const actor = await requireUser()
  if (!(await can(actor, "users.view"))) return { rows: [], total: 0 }

  const supabase = await createClient()
  const adminClient = createAdminClient()

  const page = Math.max(1, filters.page || 1)
  const pageSize = Math.max(1, Math.min(100, filters.pageSize || 10))

  // Filtrage Supabase (rôle / état) côté base.
  let query = supabase
    .from("profiles")
    .select("id, full_name, role, is_active, created_at, phone, job_title, department")

  if (filters.role && filters.role !== "all") query = query.eq("role", filters.role)
  if (filters.status === "active") query = query.eq("is_active", true)
  else if (filters.status === "inactive") query = query.eq("is_active", false)

  const { data: profiles } = await query.order("created_at", { ascending: true })
  const { data: authUsers } = await adminClient.auth.admin.listUsers()

  const emailById = new Map(
    (authUsers?.users ?? []).map((item) => [item.id, item.email ?? ""])
  )

  let rows = (profiles ?? []).map((profile) => ({
    id: profile.id,
    name: profile.full_name || "Sans nom",
    email: emailById.get(profile.id) ?? "",
    role: profile.role ?? "operator",
    status: profile.is_active ? "active" : "inactive",
    createdAt: new Intl.DateTimeFormat("fr-FR", { dateStyle: "short" }).format(
      new Date(profile.created_at)
    ),
    phone: profile.phone ?? undefined,
    jobTitle: profile.job_title ?? undefined,
    department: profile.department ?? undefined,
  }))

  // Recherche texte (nom + email) côté serveur.
  const search = (filters.q ?? "").trim().toLowerCase()
  if (search) {
    rows = rows.filter((row) => `${row.name} ${row.email}`.toLowerCase().includes(search))
  }

  const total = rows.length
  const start = (page - 1) * pageSize
  return { rows: rows.slice(start, start + pageSize), total }
}
