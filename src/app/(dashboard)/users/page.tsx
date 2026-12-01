import Link from "next/link"
import { ChevronLeft, ChevronRight, Search } from "lucide-react"

import { AccessDenied } from "@/components/features/auth/access-denied"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { UserEditButton } from "@/components/features/users/user-edit-button"
import { UserDetailButton } from "@/components/features/users/user-detail-modal"
import { UserCreateModal } from "@/components/features/users/user-create-modal"
import type { UserRow } from "@/components/features/users/users-table"
import { ROLE_LABELS, type AppRole } from "@/lib/auth/permissions"
import { requireUser } from "@/lib/auth/session"
import { createAdminClient } from "@/lib/supabase/admin"
import { createClient } from "@/lib/supabase/server"

export const metadata = { title: "Utilisateurs — Socle" }

type SearchParams = {
  q?: string
  role?: string
  status?: string
  page?: string
}

type PageProps = { searchParams: Promise<SearchParams> }

const PAGE_SIZE = 10

export default async function UsersPage({ searchParams }: PageProps) {
  const actor = await requireUser()
  if (actor.role !== "admin") return <AccessDenied />

  const sp = await searchParams
  const page = Math.max(1, parseInt(sp.page ?? "1", 10) || 1)
  const search = (sp.q ?? "").trim().toLowerCase()
  const roleFilter = sp.role ?? "all"
  const statusFilter = sp.status ?? "all"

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

  const allRows: UserRow[] = (profiles ?? []).map((profile) => ({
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

  // Filtrage côté serveur (backend) — scalable pour la perf.
  const filtered = allRows.filter((row) => {
    const matchesSearch =
      search === "" || `${row.name} ${row.email}`.toLowerCase().includes(search)
    const matchesRole = roleFilter === "all" || row.role === roleFilter
    const matchesStatus =
      statusFilter === "all" ||
      (statusFilter === "active" ? row.status === "active" : row.status === "inactive")
    return matchesSearch && matchesRole && matchesStatus
  })

  const total = filtered.length
  const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE))
  const safePage = Math.min(page, pageCount)
  const paged = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE)

  const baseQuery = new URLSearchParams()
  if (search) baseQuery.set("q", search)
  if (roleFilter !== "all") baseQuery.set("role", roleFilter)
  if (statusFilter !== "all") baseQuery.set("status", statusFilter)

  const pageLink = (n: number) => {
    const q = new URLSearchParams(baseQuery)
    q.set("page", String(n))
    return `/users?${q.toString()}`
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Utilisateurs</h1>
          <p className="mt-1 text-muted-foreground">
            Rôles et accès des membres de cette instance.
          </p>
        </div>
        <UserCreateModal />
      </header>

      {/* Filtres côté serveur */}
      <form method="get" className="flex flex-col gap-3 rounded-lg border border-border bg-card p-4 md:flex-row md:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
          <Input
            name="q"
            placeholder="Rechercher un utilisateur..."
            defaultValue={search}
            className="pl-10"
            aria-label="Rechercher un utilisateur"
          />
        </div>
        <select
          name="role"
          defaultValue={roleFilter}
          className="h-11 rounded-md border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          aria-label="Filtrer par rôle"
        >
          <option value="all">Tous les rôles</option>
          <option value="admin">{ROLE_LABELS.admin}</option>
          <option value="manager">{ROLE_LABELS.manager}</option>
          <option value="operator">{ROLE_LABELS.operator}</option>
        </select>
        <select
          name="status"
          defaultValue={statusFilter}
          className="h-11 rounded-md border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          aria-label="Filtrer par statut"
        >
          <option value="all">Tous les statuts</option>
          <option value="active">Actifs</option>
          <option value="inactive">Désactivés</option>
        </select>
        <Button type="submit" variant="secondary" className="min-h-11">Filtrer</Button>
      </form>

      <div className="overflow-hidden rounded-lg border border-border bg-card shadow-sm">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader className="bg-muted/50">
              <TableRow className="hover:bg-transparent">
                <TableHead>Utilisateur</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Rôle</TableHead>
                <TableHead>État</TableHead>
                <TableHead>Date d’inscription</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {paged.length ? (
                paged.map((user) => (
                  <TableRow key={user.id}>
                    <TableCell className="font-medium">{user.name}</TableCell>
                    <TableCell className="text-muted-foreground">{user.email || "—"}</TableCell>
                    <TableCell>
                      <Badge
                        variant={user.role === "admin" ? "primary" : user.role === "manager" ? "warning" : "success"}
                      >
                        {ROLE_LABELS[user.role]}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant={user.status === "active" ? "success" : "neutral"}>
                        {user.status === "active" ? "Actif" : "Désactivé"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-muted-foreground">{user.createdAt}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-1">
                        <UserDetailButton user={user} />
                        <UserEditButton user={user} />
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow className="hover:bg-transparent">
                  <TableCell colSpan={6} className="h-32 text-center text-muted-foreground">
                    Aucun utilisateur trouvé. Modifiez votre recherche ou vos filtres.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>

        {/* Pagination côté serveur */}
        <div className="flex flex-col gap-3 border-t border-border px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-muted-foreground">
            {total === 0
              ? "Aucun utilisateur"
              : `Affichage de ${(safePage - 1) * PAGE_SIZE + 1} à ${Math.min(safePage * PAGE_SIZE, total)} sur ${total}`}
          </p>
          <div className="flex items-center gap-2">
            {safePage <= 1 ? (
              <button
                type="button"
                disabled
                aria-label="Page précédente"
                className="inline-flex h-11 w-11 items-center justify-center rounded-md border border-border bg-transparent opacity-50"
              >
                <ChevronLeft className="size-4" aria-hidden />
              </button>
            ) : (
              <Link
                href={pageLink(safePage - 1)}
                aria-label="Page précédente"
                className="inline-flex h-11 w-11 items-center justify-center rounded-md border border-border bg-transparent hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <ChevronLeft className="size-4" aria-hidden />
              </Link>
            )}
            <span className="text-sm text-muted-foreground">Page {safePage} / {pageCount}</span>
            {safePage >= pageCount ? (
              <button
                type="button"
                disabled
                aria-label="Page suivante"
                className="inline-flex h-11 w-11 items-center justify-center rounded-md border border-border bg-transparent opacity-50"
              >
                <ChevronRight className="size-4" aria-hidden />
              </button>
            ) : (
              <Link
                href={pageLink(safePage + 1)}
                aria-label="Page suivante"
                className="inline-flex h-11 w-11 items-center justify-center rounded-md border border-border bg-transparent hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <ChevronRight className="size-4" aria-hidden />
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
