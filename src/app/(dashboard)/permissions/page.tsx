import { AccessDenied } from "@/components/features/auth/access-denied"
import { PermissionsAdmin, type PermissionsAdminData } from "@/components/features/permissions/permissions-admin"
import { canManageUsers, type AppRole } from "@/lib/auth/permissions"
import { requireUser } from "@/lib/auth/session"
import { createClient } from "@/lib/supabase/server"
import { createAdminClient } from "@/lib/supabase/admin"

export const metadata = { title: "Permissions — Socle" }

type PermissionGrantRow = {
  user_id: string | null
  permission_key: string
  granted: boolean
}

type RoleGrantRow = {
  role: string
  permission_key: string
  granted: boolean
}

export default async function PermissionsPage() {
  const user = await requireUser()
  if (!canManageUsers(user.role)) return <AccessDenied />

  const supabase = await createClient()
  const admin = createAdminClient()

  const [{ data: profiles }, { data: authUsers }, { data: roleGrants }] = await Promise.all([
    supabase
      .from("profiles")
      .select("id, full_name, role, is_active, created_at")
      .order("created_at", { ascending: true }),
    admin.auth.admin.listUsers(),
    supabase.from("role_permissions").select("role, permission_key, granted"),
  ])

  const emailById = new Map(
    (authUsers?.users ?? []).map((item) => [item.id, item.email ?? ""])
  )

  const users: PermissionsAdminData["users"] = (profiles ?? []).map((profile) => ({
    id: profile.id,
    fullName: profile.full_name ?? "",
    email: emailById.get(profile.id) ?? "",
    role: (profile.role ?? "operator") as AppRole,
    isActive: profile.is_active ?? true,
  }))

  const userIds = (profiles ?? []).map((profile) => profile.id)
  const userGrants: PermissionGrantRow[] = []
  if (userIds.length > 0) {
    const { data: rows } = await supabase
      .from("user_permissions")
      .select("user_id, permission_key, granted")
      .in("user_id", userIds)
    userGrants.push(...((rows ?? []) as PermissionGrantRow[]))
  }

  const userGrantsMap: Record<string, Record<string, boolean>> = {}
  for (const row of userGrants) {
    if (!row.user_id) continue
    const entries = userGrantsMap[row.user_id] ?? {}
    entries[row.permission_key] = row.granted
    userGrantsMap[row.user_id] = entries
  }

  const roleGrantsMap: Record<string, Record<string, boolean>> = {}
  for (const row of (roleGrants ?? []) as RoleGrantRow[]) {
    const entries = roleGrantsMap[row.role] ?? {}
    entries[row.permission_key] = row.granted
    roleGrantsMap[row.role] = entries
  }

  const data: PermissionsAdminData = {
    users,
    roleGrants: roleGrantsMap,
    userGrants: userGrantsMap,
  }

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-3xl font-semibold tracking-tight">Permissions</h1>
        <p className="mt-1 text-muted-foreground">
          Attribuez des permissions aux utilisateurs et aux rôles de cette instance.
        </p>
      </header>

      <PermissionsAdmin {...data} />
    </div>
  )
}
