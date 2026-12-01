import "server-only"

import { createClient } from "@/lib/supabase/server"

export type CanUser = { id: string; role?: string | null; isActive?: boolean } | null

/**
 * Autorisation permission-based. Source de vérité backend :
 * `public.has_permission(uid, permission)` (RLS + rôle actif + grant + admin).
 * À utiliser côté serveur uniquement. Le frontend n'est jamais la garantie.
 */
export async function can(user: CanUser, permissionKey: string): Promise<boolean> {
  if (!user || !user.id) return false
  if (user.isActive === false) return false

  const supabase = await createClient()
  const { data, error } = await supabase.rpc("has_permission", {
    p_user: user.id,
    p_permission: permissionKey,
  })

  return !error && data === true
}

/** Exige une permission ; sinon renvoie null. */
export async function requirePermission(
  user: CanUser,
  permissionKey: string
): Promise<boolean> {
  return can(user, permissionKey)
}

// Permission keys (catalogue DB `permissions`). 
export const PERMISSIONS_KEYS = {
  dashboardView: "dashboard.view",
  usersView: "users.view",
  usersManage: "users.manage",
  usersCreate: "users.create",
  usersUpdate: "users.update",
  rolesRead: "roles.read",
  rolesManage: "roles.manage",
  permissionsRead: "permissions.read",
  modulesManage: "modules.manage",
  auditView: "audit.view",
  settingsManage: "settings.manage",
} as const
