"use server"

import { revalidatePath } from "next/cache"
import { z } from "zod"

import { logAudit } from "@/lib/audit/server"
import { can } from "@/lib/auth/can"
import { requireUser } from "@/lib/auth/session"
import { createClient } from "@/lib/supabase/server"
import type { ActionResult } from "@/types/actions"

async function requireRolesManager() {
  const user = await requireUser()
  if (!(await can(user, "roles.manage"))) return null // permission-based has_permission(roles.manage)
  return user
}

const roleInputSchema = z.object({
  key: z.string().trim().min(2).max(80).regex(/^[a-z0-9_-]+$/i, "Code invalide"),
  name: z.string().trim().min(2).max(120),
  description: z.string().trim().max(500).default(""),
  isActive: z.boolean().default(true),
  permissionKeys: z.array(z.string().min(1)).max(200).default([]),
})

export async function createRole(_prev: ActionResult | undefined, formData: FormData): Promise<ActionResult> {
  const actor = await requireRolesManager()
  if (!actor) return { ok: false, error: "Accès refusé." }

  const parsed = roleInputSchema.safeParse({
    key: formData.get("key"),
    name: formData.get("name"),
    description: formData.get("description") ?? "",
    isActive: (formData.get("isActive") ?? "true") !== "false",
    permissionKeys: (formData.getAll("permissionKeys") as string[]).filter(Boolean),
  })
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message || "Valeurs invalides." }

  const supabase = await createClient()

  // permissions sélectionnées existent-elles ?
  if (parsed.data.permissionKeys.length > 0) {
    const { data: known } = await supabase.from("permissions").select("key").in("key", parsed.data.permissionKeys)
    const knownSet = new Set((known ?? []).map((k) => k.key))
    if (!parsed.data.permissionKeys.every((k) => knownSet.has(k))) {
      return { ok: false, error: "Permission invalide." }
    }
  }

  const { data: created, error } = await supabase
    .from("roles")
    .insert({
      key: parsed.data.key.toLowerCase(),
      name: parsed.data.name,
      description: parsed.data.description,
      is_active: parsed.data.isActive,
      is_system: false,
    })
    .select("id, key")
    .single()

  if (error || !created) return { ok: false, error: "Création du rôle impossible." }

  // associations (transactionnel au mieux)
  if (parsed.data.permissionKeys.length > 0) {
    const { error: linkError } = await supabase.from("role_permissions").insert(
      parsed.data.permissionKeys.map((permission_key) => ({
        role: created.key,
        permission_key,
        granted: true,
        granted_by: actor.id,
        granted_at: new Date().toISOString(),
      }))
    )
    if (linkError) {
      await supabase.from("roles").delete().eq("id", created.id) // rollback
      return { ok: false, error: "Création du rôle impossible (permissions)." }
    }
  }

  await logAudit("role_create", "roles", created.id, { key: created.key, permissions: parsed.data.permissionKeys })
  revalidatePath("/roles")
  revalidatePath("/permissions")
  return { ok: true, message: "Rôle créé." }
}

export async function setRoleActive(roleKey: string, isActive: boolean): Promise<ActionResult> {
  const actor = await requireRolesManager()
  if (!actor) return { ok: false, error: "Accès refusé." }

  const supabase = await createClient()
  const { data: role } = await supabase.from("roles").select("id, key, is_system").eq("key", roleKey).maybeSingle()
  if (!role) return { ok: false, error: "Rôle introuvable." }
  if (role.is_system && !isActive) return { ok: false, error: "Rôle système non désactivable." }

  const { error } = await supabase.from("roles").update({ is_active: isActive }).eq("key", roleKey)
  if (error) return { ok: false, error: "Mise à jour impossible." }

  await logAudit(isActive ? "role_activate" : "role_deactivate", "roles", role.id, { key: roleKey })
  revalidatePath("/roles")
  return { ok: true, message: isActive ? "Rôle activé." : "Rôle désactivé." }
}


export async function updateRole(roleKey: string, fields: { name?: string; description?: string }): Promise<ActionResult> {
  const actor = await requireRolesManager()
  if (!actor) return { ok: false, error: "Accès refusé." }

  const name = fields.name?.trim()
  const description = fields.description?.trim()
  if (name !== undefined && name.length < 2) return { ok: false, error: "Nom trop court." }

  const supabase = await createClient()
  const update: Record<string, string> = {}
  if (name !== undefined) update.name = name
  if (description !== undefined) update.description = description

  const { error } = await supabase.from("roles").update(update).eq("key", roleKey)
  if (error) return { ok: false, error: "Mise à jour impossible." }

  await logAudit("role_update", "roles", roleKey, update)
  revalidatePath("/roles")
  return { ok: true, message: "Rôle mis à jour." }
}

/** Sync transactionnelle des permissions d'un rôle (add/remove/keep) via RPC. */
export async function setRolePermissions(roleKey: string, permissionKeys: string[]): Promise<ActionResult> {
  const actor = await requireRolesManager()
  if (!actor) return { ok: false, error: "Accès refusé." }

  // anti-escalade : ne peut attribuer que des permissions qu'on possède
  // (admin possède tout ; garde backend has_permission + RLS + trigger en sus)
  const supabase = await createClient()
  const { error } = await supabase.rpc("set_role_permissions", {
    p_role_key: roleKey,
    p_permission_keys: permissionKeys,
  })
  if (error) return { ok: false, error: error.message || "Enregistrement des permissions impossible." }

  await logAudit("role_permission_add", "role_permissions", roleKey, { permissionKeys })
  revalidatePath("/roles")
  revalidatePath("/permissions")
  return { ok: true, message: "Permissions mises à jour." }
}

/** Suppression bloquée si rôle utilisé. */
export async function deleteRole(roleKey: string): Promise<ActionResult> {
  const actor = await requireRolesManager()
  if (!actor) return { ok: false, error: "Accès refusé." }

  const supabase = await createClient()
  const { data: role } = await supabase.from("roles").select("id, is_system").eq("key", roleKey).maybeSingle()
  if (!role) return { ok: false, error: "Rôle introuvable." }
  if (role.is_system) return { ok: false, error: "Rôle système non supprimable." }

  const { count } = await supabase.from("profiles").select("id", { count: "exact", head: true }).eq("role", roleKey)
  if ((count ?? 0) > 0) {
    return { ok: false, error: `Rôle utilisé par ${count} utilisateur(s). Désactivez ou réaffectez d'abord.` }
  }

  const { error } = await supabase.from("roles").delete().eq("key", roleKey)
  if (error) return { ok: false, error: "Suppression impossible." }

  revalidatePath("/roles")
  return { ok: true, message: "Rôle supprimé." }
}
