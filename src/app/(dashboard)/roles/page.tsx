import { AccessDenied } from "@/components/features/auth/access-denied"
import { RolesBoard, type PermissionOption } from "@/components/features/roles/roles-board"
import { canManageUsers } from "@/lib/auth/permissions"
import { getPermissions, getRoles } from "@/lib/auth/roles"
import { requireUser } from "@/lib/auth/session"

export const metadata = { title: "Gestion des rôles — Socle" }

export default async function RolesPage() {
  const user = await requireUser()
  if (!canManageUsers(user.role)) return <AccessDenied />

  const [roles, permissions] = await Promise.all([getRoles(), getPermissions()])

  const permissionOptions: PermissionOption[] = permissions.map((p) => ({
    key: p.key,
    name: p.name,
    resource: p.resource,
    action: p.action,
    description: p.description,
  }))

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-3xl font-semibold tracking-tight">Gestion des rôles</h1>
        <p className="mt-1 text-muted-foreground">Créez des rôles et choisissez ce que chacun peut faire.</p>
      </header>

      <RolesBoard roles={roles} permissions={permissionOptions} />
    </div>
  )
}
