import { AccessDenied } from "@/components/features/auth/access-denied"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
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
          <div className="overflow-x-auto rounded-lg border border-border">
            <Table>
              <TableHeader className="bg-muted/50">
                <TableRow className="hover:bg-transparent">
                  <TableHead>Nom</TableHead>
                  <TableHead>Code</TableHead>
                  <TableHead>Description</TableHead>
                  <TableHead>Permissions</TableHead>
                  <TableHead>Utilisateurs</TableHead>
                  <TableHead>Statut</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {roles.map((role) => (
                  <TableRow key={role.id}>
                    <TableCell className="font-medium">{role.name}</TableCell>
                    <TableCell><Badge variant="outline">{role.key}</Badge></TableCell>
                    <TableCell className="text-muted-foreground">{role.description || "—"}</TableCell>
                    <TableCell>{role.permissionCount}</TableCell>
                    <TableCell>{role.userCount}</TableCell>
                    <TableCell>
                      <Badge variant={role.isActive ? "success" : "neutral"}>
                        {role.isActive ? "Actif" : "Inactif"}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
