import { AccessDenied } from "@/components/features/auth/access-denied"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { PermissionsTable } from "@/components/features/permissions/permissions-table"
import { canManageUsers } from "@/lib/auth/permissions"
import { getPermissions } from "@/lib/auth/roles"
import { requireUser } from "@/lib/auth/session"

export const metadata = { title: "Permissions — Socle" }

export default async function PermissionsPage() {
  const user = await requireUser()
  if (!canManageUsers(user.role)) return <AccessDenied />

  const permissions = await getPermissions()

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-3xl font-semibold tracking-tight">Permissions</h1>
        <p className="mt-1 text-muted-foreground">
          Catalogue des permissions enregistrées en base. <strong>Lecture seule.</strong> Les
          permissions sont créées et maintenues directement en base par l’administrateur principal.
        </p>
      </header>

      <Card>
        <CardHeader>
          <CardTitle>Catalogue</CardTitle>
          <CardDescription>
            {permissions.length} permission{permissions.length > 1 ? "s" : ""}. Aucune création /
            modification / suppression depuis l’interface.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <PermissionsTable
            rows={permissions.map((p) => ({
              id: p.id,
              key: p.key,
              name: p.name,
              resource: p.resource,
              action: p.action,
              description: p.description,
              createdAt: p.createdAt ? new Intl.DateTimeFormat("fr-FR", { dateStyle: "short" }).format(new Date(p.createdAt)) : "—",
            }))}
          />
        </CardContent>
      </Card>
    </div>
  )
}
