import { AccessDenied } from "@/components/features/auth/access-denied"
import { UsersBoard } from "@/components/features/users/users-board"
import { UserCreateModal } from "@/components/features/users/user-create-modal"
import { can } from "@/lib/auth/can"
import { requireUser } from "@/lib/auth/session"

export const metadata = { title: "Utilisateurs — Socle" }

export default async function UsersPage() {
  const actor = await requireUser()
  if (!(await can(actor, "users.manage"))) return <AccessDenied />

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Utilisateurs</h1>
          <p className="mt-1 text-muted-foreground">
            Rôles et accès. Filtrage + pagination backend, modifications en modal.
          </p>
        </div>
        <UserCreateModal />
      </header>

      <UsersBoard />
    </div>
  )
}
