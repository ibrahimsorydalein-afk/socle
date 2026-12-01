import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { AccessDenied } from "@/components/features/auth/access-denied"
import { type AppRole } from "@/lib/auth/permissions"
import { requireUser } from "@/lib/auth/session"
import { createAdminClient } from "@/lib/supabase/admin"
import { createClient } from "@/lib/supabase/server"
import { RoleForm } from "@/components/features/users/role-form"

export const metadata = { title: "Utilisateurs — Socle" }

export default async function UsersPage() {
  const actor = await requireUser()
  if (actor.role !== "admin") return <AccessDenied />

  const supabase = await createClient()
  const admin = createAdminClient()

  const [{ data: profiles }, { data: authUsers }] = await Promise.all([
    supabase
      .from("profiles")
      .select("id, full_name, role, is_active, created_at")
      .order("created_at", { ascending: true }),
    admin.auth.admin.listUsers(),
  ])

  const emailById = new Map(
    (authUsers?.users ?? []).map((item) => [item.id, item.email ?? ""])
  )

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-3xl font-semibold tracking-tight">Utilisateurs</h1>
        <p className="mt-1 text-muted-foreground">
          Rôles et accès des membres de cette instance.
        </p>
      </header>

      <Card>
        <CardHeader>
          <CardTitle>Membres</CardTitle>
          <CardDescription>
            Le rôle détermine les sections accessibles et les actions autorisées.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {(profiles ?? []).length === 0 ? (
            <p className="text-sm text-muted-foreground">Aucun utilisateur.</p>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="hover:bg-transparent">
                    <TableHead>Utilisateur</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>État</TableHead>
                    <TableHead className="text-right">Rôle / action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {(profiles ?? []).map((profile) => (
                    <TableRow key={profile.id}>
                      <TableCell className="max-w-[14rem] truncate font-medium">
                        {profile.full_name || "Sans nom"}
                      </TableCell>
                      <TableCell className="max-w-[16rem] truncate text-muted-foreground">
                        {emailById.get(profile.id) ?? "—"}
                      </TableCell>
                      <TableCell>
                        <Badge variant={profile.is_active ? "success" : "neutral"}>
                          {profile.is_active ? "Actif" : "Désactivé"}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        {profile.id === actor.id ? (
                          <Badge variant="primary">Vous</Badge>
                        ) : (
                          <div className="flex flex-col items-end gap-2">
                            <RoleForm
                              userId={profile.id}
                              userName={profile.full_name || "Utilisateur"}
                              currentRole={profile.role as AppRole}
                            />
                          </div>
                        )}
                      </TableCell>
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
