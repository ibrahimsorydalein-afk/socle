import "server-only"

import { createClient } from "@/lib/supabase/server"
import type { AppRole } from "@/lib/auth/permissions"

export type RoleInfo = {
  id: string
  key: string
  name: string
  description: string
  isActive: boolean
  isSystem: boolean
  createdAt: string
  permissionCount: number
  userCount: number
  permissionKeys: string[]
}

/** Source unique des rôles (backend). */
export async function getRoles(opts?: { activeOnly?: boolean }): Promise<RoleInfo[]> {
  const supabase = await createClient()

  let query = supabase
    .from("roles")
    .select("id, key, name, description, is_active, is_system, created_at")
    .order("name", { ascending: true })

  if (opts?.activeOnly) query = query.eq("is_active", true)

  const { data: roles } = await query

  const { data: rolePerms } = await supabase.from("role_permissions").select("role, permission_key, granted")
  const { data: profiles } = await supabase.from("profiles").select("role")

  const permCount = new Map<string, number>()
  for (const rp of rolePerms ?? []) {
    if (rp.granted) permCount.set(rp.role, (permCount.get(rp.role) ?? 0) + 1)
  }

  const userCount = new Map<string, number>()
  for (const p of profiles ?? []) {
    const key = p.role ?? ""
    userCount.set(key, (userCount.get(key) ?? 0) + 1)
  }

  return (roles ?? []).map((role) => ({
    id: role.id,
    key: role.key,
    name: role.name,
    description: role.description ?? "",
    isActive: role.is_active ?? true,
    isSystem: role.is_system ?? false,
    createdAt: role.created_at,
    permissionCount: permCount.get(role.key) ?? (role.key === "admin" ? 1 : 0),
    userCount: userCount.get(role.key) ?? 0,
    permissionKeys:
      (rolePerms ?? [])
        .filter((rp) => rp.role === role.key && rp.granted)
        .map((rp) => rp.permission_key) ?? [],
  }))
}

/** Permissions catalogue (lecture seule). */
export async function getPermissions(): Promise<{
  id: string
  key: string
  name: string
  resource: string
  action: string
  description: string
  createdAt: string
}[]> {
  const supabase = await createClient()
  const { data } = await supabase
    .from("permissions")
    .select("id, key, name, resource, action, description, created_at")
    .order("resource", { ascending: true })
    .order("key", { ascending: true })

  return (data ?? []).map((p) => ({
    id: p.id,
    key: p.key,
    name: p.name,
    resource: p.resource,
    action: p.action,
    description: p.description,
    createdAt: p.created_at,
  }))
}

export type { AppRole }
