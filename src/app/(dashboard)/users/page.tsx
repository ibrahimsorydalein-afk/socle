import { AccessDenied } from "@/components/features/auth/access-denied"
import { UsersBoard } from "@/components/features/users/users-board"
import type { UserRow } from "@/components/features/users/users-table"
import { type AppRole } from "@/lib/auth/permissions"
import { requireUser } from "@/lib/auth/session"
import { createAdminClient } from "@/lib/supabase/admin"
import { createClient } from "@/lib/supabase/server"

export const metadata = { title: "Utilisateurs — Socle" }

export default async function UsersPage() {
  const actor = await requireUser()
  if (actor.role !== "admin") return <AccessDenied />

  const supabase = await createClient()
  const admin = createAdminClient()

  const [{ data: profiles }, { data: authUsers }] = await Promise.all([
    supabase
      .from("profiles")
      .select("id, full_name, role, is_active, created_at, phone, job_title, department")
      .order("created_at", { ascending: true }),
    admin.auth.admin.listUsers(),
  ])

  const emailById = new Map(
    (authUsers?.users ?? []).map((item) => [item.id, item.email ?? ""])
  )

  const users: UserRow[] = (profiles ?? []).map((profile) => ({
    id: profile.id,
    name: profile.full_name || "Sans nom",
    email: emailById.get(profile.id) ?? "",
    role: (profile.role ?? "operator") as AppRole,
    status: (profile.is_active ? "active" : "inactive") as UserRow["status"],
    createdAt: new Intl.DateTimeFormat("fr-FR", { dateStyle: "short" }).format(
      new Date(profile.created_at)
    ),
    lastActivity: undefined,
    phone: profile.phone ?? undefined,
    jobTitle: profile.job_title ?? undefined,
    department: profile.department ?? undefined,
  }))

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-3xl font-semibold tracking-tight">Utilisateurs</h1>
        <p className="mt-1 text-muted-foreground">
          Rôles et accès des membres de cette instance. Filtres multi-critères, modifications en modal.
        </p>
      </header>

      <UsersBoard users={users} />
    </div>
  )
}
