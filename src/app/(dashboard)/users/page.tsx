import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { AccessDenied } from "@/components/features/auth/access-denied"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ROLE_LABELS, type AppRole } from "@/lib/auth/permissions"
import { requireUser } from "@/lib/auth/session"
import { updateUserRoleAction } from "@/lib/actions/users.action"
import { createAdminClient } from "@/lib/supabase/admin"
import { createClient } from "@/lib/supabase/server"

export const metadata = { title: "Utilisateurs — Socle" }

const ROLES: AppRole[] = ["admin", "manager", "operator"]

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
          {(profiles ?? []).map((profile) => (
            <div
              key={profile.id}
              className="flex flex-col gap-3 rounded-md border border-border p-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0 space-y-1">
                <p className="truncate font-medium">
                  {profile.full_name || "Sans nom"}
                </p>
                <p className="truncate text-sm text-muted-foreground">
                  {emailById.get(profile.id) ?? "—"}
                </p>
                <Badge variant={profile.is_active ? "success" : "neutral"}>
                  {profile.is_active ? "Actif" : "Désactivé"}
                </Badge>
              </div>

              {profile.id === actor.id ? (
                <Badge variant="primary">Vous</Badge>
              ) : (
                <form action={updateUserRoleAction} className="flex flex-wrap items-center gap-2">
                  <input type="hidden" name="userId" value={profile.id} />
                  <label className="sr-only" htmlFor={`role-${profile.id}`}>
                    Rôle de {profile.full_name}
                  </label>
                  <select
                    id={`role-${profile.id}`}
                    name="role"
                    defaultValue={profile.role}
                    className="h-11 min-w-36 rounded-md border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {ROLES.map((role) => (
                      <option key={role} value={role}>
                        {ROLE_LABELS[role]}
                      </option>
                    ))}
                  </select>
                  <Button type="submit" variant="secondary" size="sm">
                    Enregistrer
                  </Button>
                </form>
              )}
            </div>
          ))}
          {(profiles ?? []).length === 0 && (
            <p className="text-sm text-muted-foreground">Aucun utilisateur.</p>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
