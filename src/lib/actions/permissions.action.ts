"use server"

import { revalidatePath } from "next/cache"

import { logAudit } from "@/lib/audit/server"
import { canManageUsers } from "@/lib/auth/permissions"
import { requireUser } from "@/lib/auth/session"
import { createClient } from "@/lib/supabase/server"
import { userPermissionSchema, rolePermissionSchema, permissionScopeSchema, permissionKeySchema } from "@/lib/validation/permissions"
import type { ActionResult } from "@/types/actions"

/**
 * Attribue ou révoque une permission sur un utilisateur ou sur un rôle.
 * Réservé aux administrateurs (gestion des permissions).
 * Chaque changement est tracé via l’audit (allowlist backend).
 */
export async function assignPermission(
  _previous: ActionResult | undefined,
  formData: FormData
): Promise<ActionResult> {
  const actor = await requireUser()
  if (!canManageUsers(actor.role)) return { ok: false, error: "Accès refusé." }

  const scope = formData.get("scope")
  const targetId = formData.get("targetId")
  const permissionKey = formData.get("permissionKey")
  const grantedValue = formData.get("granted")

  const scopeParsed = permissionScopeSchema.safeParse(scope)
  const permissionParsed = permissionKeySchema.safeParse(permissionKey)

  if (!scopeParsed.success) return { ok: false, error: "Demande invalide." }
  if (!permissionParsed.success) return { ok: false, error: "Permission invalide." }
  if (typeof grantedValue !== "string" || (grantedValue !== "true" && grantedValue !== "false")) {
    return { ok: false, error: "Valeur invalide." }
  }
  const granted = grantedValue === "true"

  const supabase = await createClient()

  if (scopeParsed.data === "user") {
    const parsed = userPermissionSchema.safeParse({
      userId: typeof targetId === "string" ? targetId : "",
      permissionKey: permissionParsed.data,
      granted: grantedValue as "true" | "false",
    })

    if (!parsed.success) return { ok: false, error: "Utilisateur invalide." }

    const { data: profile } = await supabase
      .from("profiles")
      .select("id")
      .eq("id", parsed.data.userId)
      .maybeSingle()

    if (!profile) return { ok: false, error: "Utilisateur introuvable." }

    const { error } = await supabase.from("user_permissions").upsert({
      user_id: parsed.data.userId,
      permission_key: parsed.data.permissionKey,
      granted: parsed.data.granted,
      granted_by: actor.id,
      granted_at: new Date().toISOString(),
    }, { onConflict: "user_id,permission_key" })

    if (error) return { ok: false, error: "Enregistrement impossible." }

    await logAudit(
      parsed.data.granted ? "permission_grant" : "permission_revoke",
      "user_permissions",
      parsed.data.userId,
      { permissionKey: parsed.data.permissionKey, granted: parsed.data.granted }
    )
  } else {
    const parsed = rolePermissionSchema.safeParse({
      role: typeof targetId === "string" ? targetId : "admin",
      permissionKey: permissionParsed.data,
      granted: grantedValue as "true" | "false",
    })

    if (!parsed.success) return { ok: false, error: "Rôle invalide." }

    const { error } = await supabase.from("role_permissions").upsert({
      role: parsed.data.role,
      permission_key: parsed.data.permissionKey,
      granted: parsed.data.granted,
      granted_by: actor.id,
      granted_at: new Date().toISOString(),
    }, { onConflict: "role,permission_key" })

    if (error) return { ok: false, error: "Enregistrement impossible." }

    await logAudit(
      parsed.data.granted ? "permission_grant" : "permission_revoke",
      "role_permissions",
      parsed.data.role,
      { permissionKey: parsed.data.permissionKey, granted: parsed.data.granted }
    )
  }

  revalidatePath("/permissions")
  return {
    ok: true,
    message: granted ? "Permission attribuée." : "Permission révoquée.",
  }
}
