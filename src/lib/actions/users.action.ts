"use server"

import { revalidatePath } from "next/cache"

import { logAudit } from "@/lib/audit/server"
import { isAppRole, type AppRole } from "@/lib/auth/permissions"
import { requireUser } from "@/lib/auth/session"
import { createClient } from "@/lib/supabase/server"
import type { ActionResult } from "@/types/actions"

export async function updateUserRole(formData: FormData): Promise<ActionResult> {
  const actor = await requireUser()
  if (actor.role !== "admin") return { ok: false, error: "Accès refusé." }

  const userId = formData.get("userId")
  const role = formData.get("role")

  if (typeof userId !== "string" || !userId.match(/^[0-9a-f-]{36}$/)) {
    return { ok: false, error: "Utilisateur invalide." }
  }
  if (typeof role !== "string" || !isAppRole(role)) {
    return { ok: false, error: "Rôle invalide." }
  }
  if (userId === actor.id) {
    return { ok: false, error: "Vous ne pouvez pas modifier votre propre rôle." }
  }

  const supabase = await createClient()
  const { error } = await supabase
    .from("profiles")
    .update({ role: role as AppRole })
    .eq("id", userId)

  if (error) return { ok: false, error: "Mise à jour impossible." }

  await logAudit("role_change", "profiles", userId, { role })
  revalidatePath("/users")
  return { ok: true, message: "Rôle mis à jour." }
}

/** Form action React (signature formData -> void). */
export async function updateUserRoleAction(formData: FormData) {
  await updateUserRole(formData)
}
