import { AccessDenied } from "@/components/features/auth/access-denied"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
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
          {permissions.length === 0 ? (
            <p className="text-sm text-muted-foreground">Aucune permission.</p>
          ) : (
            <div className="overflow-x-auto rounded-lg border border-border">
              <Table>
                <TableHeader className="bg-muted/50">
                  <TableRow className="hover:bg-transparent">
                    <TableHead>Permission</TableHead>
                    <TableHead>Code</TableHead>
                    <TableHead>Ressource</TableHead>
                    <TableHead>Action</TableHead>
                    <TableHead>Description</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {permissions.map((p) => (
                    <TableRow key={p.id}>
                      <TableCell className="font-medium">{p.name}</TableCell>
                      <TableCell><Badge variant="outline">{p.key}</Badge></TableCell>
                      <TableCell className="text-muted-foreground">{p.resource}</TableCell>
                      <TableCell><Badge variant="neutral">{p.action}</Badge></TableCell>
                      <TableCell className="text-muted-foreground">{p.description}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
