import { AccessDenied } from "@/components/features/auth/access-denied"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { RolesTable } from "@/components/features/roles/roles-table"
import { canManageUsers } from "@/lib/auth/permissions"
import { getRoles } from "@/lib/auth/roles"
import { requireUser } from "@/lib/auth/session"

export const metadata = { title: "Gestion des rôles — Socle" }

export default async function RolesPage() {
  const user = await requireUser()
  if (!canManageUsers(user.role)) return <AccessDenied />

  const roles = await getRoles()

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-3xl font-semibold tracking-tight">Gestion des rôles</h1>
        <p className="mt-1 text-muted-foreground">
          Rôles de l’instance + permissions attribuées. Source unique backend (<code>GET /api/roles</code>).
        </p>
      </header>

      <Card>
        <CardHeader>
          <CardTitle>Rôles</CardTitle>
          <CardDescription>{roles.length} rôle{roles.length > 1 ? "s" : ""}.</CardDescription>
        </CardHeader>
        <CardContent>
          <RolesTable roles={roles} />
        </CardContent>
      </Card>
    </div>
  )
}
