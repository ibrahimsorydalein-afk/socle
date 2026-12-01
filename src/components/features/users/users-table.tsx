"use client"

import { useState } from "react"
import {
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Eye,
  Pencil,
  Search,
  Users,
} from "lucide-react"
import {
  columnFilteringFeature,
  createColumnHelper,
  createFilteredRowModel,
  createPaginatedRowModel,
  createSortedRowModel,
  flexRender,
  globalFilteringFeature,
  rowPaginationFeature,
  rowSortingFeature,
  filterFn_equalsString,
  tableFeatures,
  useTable,
  type SortingState,
} from "@tanstack/react-table"

import { Avatar, AvatarFallback } from "@/components/ui/avatar"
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
import { ROLE_LABELS, type AppRole } from "@/lib/auth/permissions"

export type UserRow = {
  id: string
  name: string
  email: string
  role: AppRole
  status: "active" | "inactive"
  createdAt: string
  lastActivity?: string
  phone?: string
  jobTitle?: string
  department?: string
}

type UsersTableProps = {
  users: UserRow[]
  onView: (user: UserRow) => void
  onEdit: (user: UserRow) => void
}

const features = tableFeatures({
  rowSortingFeature,
  globalFilteringFeature,
  columnFilteringFeature,
  rowPaginationFeature,
  sortedRowModel: createSortedRowModel(),
  filteredRowModel: createFilteredRowModel(),
  paginatedRowModel: createPaginatedRowModel(),
  filterFns: { equalsString: filterFn_equalsString },
})

const helper = createColumnHelper<typeof features, UserRow>()

function RoleBadge({ role }: { role: AppRole }) {
  const variant =
    role === "admin" ? "primary" : role === "manager" ? "warning" : "success"
  return <Badge variant={variant}>{ROLE_LABELS[role]}</Badge>
}

function StatusBadge({ status }: { status: UserRow["status"] }) {
  const active = status === "active"
  return (
    <Badge variant={active ? "success" : "neutral"}>
      <span
        className={`mr-1.5 h-1.5 w-1.5 rounded-full ${active ? "bg-success" : "bg-muted-foreground"}`}
      />
      {active ? "Actif" : "Désactivé"}
    </Badge>
  )
}

function SortHeader({ label, onToggle }: { label: string; onToggle: () => void }) {
  return (
    <Button variant="ghost" size="sm" className="-ml-3" onClick={onToggle}>
      {label}
      <ArrowUpDown className="size-4" aria-hidden />
    </Button>
  )
}

export function UsersTable({ users, onView, onEdit }: UsersTableProps) {
  const [sorting, setSorting] = useState<SortingState>([])

  // Filtres : saisie brouillon + appliqués explicitement (bouton Filtrer / Nettoyer).
  const [draft, setDraft] = useState({ q: "", role: "all", status: "all" })
  const [applied, setApplied] = useState({ q: "", role: "all", status: "all" })

  const applyFilters = () => setApplied({ ...draft })
  const clearFilters = () => {
    const empty = { q: "", role: "all", status: "all" }
    setDraft(empty)
    setApplied(empty)
  }
  const filtersActive =
    applied.q !== "" || applied.role !== "all" || applied.status !== "all"

  const columns = helper.columns([
    helper.accessor("name", {
      header: ({ column }) => (
        <SortHeader label="Utilisateur" onToggle={() => column.toggleSorting()} />
      ),
      cell: ({ row }) => {
        const user = row.original
        const initials = user.name
          .split(" ")
          .map((part) => part[0])
          .join("")
          .slice(0, 2)
          .toUpperCase()
        return (
          <div className="flex items-center gap-3">
            <Avatar>
              <AvatarFallback>{initials || "?"}</AvatarFallback>
            </Avatar>
            <div className="min-w-0">
              <p className="truncate font-medium">{user.name}</p>
              <p className="truncate text-xs text-muted-foreground">Membre SOCLE</p>
            </div>
          </div>
        )
      },
    }),
    helper.accessor("email", {
      header: "Adresse e-mail",
      cell: ({ row }) => <span className="text-sm text-muted-foreground">{row.original.email}</span>,
    }),
    helper.accessor("role", {
      header: "Rôle",
      filterFn: "equalsString",
      cell: ({ row }) => <RoleBadge role={row.original.role} />,
    }),
    helper.accessor("status", {
      header: "Statut",
      filterFn: "equalsString",
      cell: ({ row }) => <StatusBadge status={row.original.status} />,
    }),
    helper.accessor("createdAt", {
      header: ({ column }) => (
        <SortHeader label="Date d’inscription" onToggle={() => column.toggleSorting()} />
      ),
      cell: ({ row }) => <span className="text-sm text-muted-foreground">{row.original.createdAt}</span>,
    }),
    helper.accessor("lastActivity", {
      header: "Dernière activité",
      cell: ({ row }) => (
        <span className="text-sm text-muted-foreground">{row.original.lastActivity || "Non disponible"}</span>
      ),
    }),
    helper.display({
      id: "actions",
      header: () => <div className="text-right">Actions</div>,
      cell: ({ row }) => {
        const user = row.original
        return (
          <div className="flex justify-end gap-1">
            <Button
              variant="ghost"
              size="icon"
              title="Voir les détails"
              aria-label={`Voir ${user.name}`}
              onClick={() => onView(user)}
            >
              <Eye className="size-4" aria-hidden />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              title="Modifier"
              aria-label={`Modifier ${user.name}`}
              onClick={() => onEdit(user)}
            >
              <Pencil className="size-4" aria-hidden />
            </Button>

          </div>
        )
      },
    }),
  ])

  const table = useTable({
    features,
    columns,
    data: users,
    state: {
      sorting,
      globalFilter: applied.q,
      columnFilters: [
        ...(applied.role !== "all" ? [{ id: "role", value: applied.role }] : []),
        ...(applied.status !== "all" ? [{ id: "status", value: applied.status }] : []),
      ],
    },
    onSortingChange: setSorting,
    globalFilterFn: (row, _columnId, filterValue) => {
      const user = row.original
      const search = String(filterValue).toLowerCase()
      return [user.name, user.email, ROLE_LABELS[user.role], user.email]
        .some((value) => value.toLowerCase().includes(search))
    },
    initialState: { pagination: { pageIndex: 0, pageSize: 5 } },
  })

  const filteredCount = table.getFilteredRowModel().rows.length
  const pageIndex = table.state.pagination.pageIndex
  const pageSize = table.state.pagination.pageSize

  return (
    <div className="space-y-4">
      {/* Filtres hors du tableau, multi-critères + nettoyage */}
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:flex-wrap">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
          <Input
            placeholder="Rechercher un utilisateur..."
            value={draft.q}
            onChange={(event) => setDraft((d) => ({ ...d, q: event.target.value }))}
            className="pl-10"
            aria-label="Rechercher un utilisateur"
          />
        </div>
        <select
          value={draft.role}
          onChange={(event) => setDraft((d) => ({ ...d, role: event.target.value }))}
          className="h-11 rounded-md border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          aria-label="Filtrer par rôle"
        >
          <option value="all">Tous les rôles</option>
          <option value="admin">{ROLE_LABELS.admin}</option>
          <option value="manager">{ROLE_LABELS.manager}</option>
          <option value="operator">{ROLE_LABELS.operator}</option>
        </select>
        <select
          value={draft.status}
          onChange={(event) => setDraft((d) => ({ ...d, status: event.target.value }))}
          className="h-11 rounded-md border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          aria-label="Filtrer par statut"
        >
          <option value="all">Tous les statuts</option>
          <option value="active">Actifs</option>
          <option value="inactive">Désactivés</option>
        </select>
        <Button type="button" variant="secondary" size="sm" className="min-h-11" onClick={applyFilters}>
          Filtrer
        </Button>
        <button
          type="button"
          onClick={clearFilters}
          className="inline-flex min-h-11 items-center rounded-md px-2 text-xs text-muted-foreground underline-offset-2 transition-colors hover:text-foreground hover:underline disabled:pointer-events-none disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          disabled={!filtersActive && draft.q === "" && draft.role === "all" && draft.status === "all"}
        >
          Réinitialiser
        </button>
      </div>

      <div className="overflow-hidden rounded-lg border border-border bg-card shadow-sm">
          <Table>
            <TableHeader className="bg-muted/50">
              {table.getHeaderGroups().map((headerGroup) => (
                <TableRow key={headerGroup.id} className="hover:bg-transparent">
                  {headerGroup.headers.map((header) => (
                    <TableHead key={header.id}>
                      {header.isPlaceholder
                        ? null
                        : flexRender(header.column.columnDef.header, header.getContext())}
                    </TableHead>
                  ))}
                </TableRow>
              ))}
            </TableHeader>
            <TableBody>
              {table.getRowModel().rows.length ? (
                table.getRowModel().rows.map((row) => (
                  <TableRow key={row.id}>
                    {row.getAllCells().map((cell) => (
                      <TableCell key={cell.id}>
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </TableCell>
                    ))}
                  </TableRow>
                ))
              ) : (
                <TableRow className="hover:bg-transparent">
                  <TableCell colSpan={columns.length} className="h-40 text-center">
                    <div className="flex flex-col items-center gap-2 text-muted-foreground">
                      <Users className="size-8" aria-hidden />
                      <p className="font-medium">Aucun utilisateur trouvé</p>
                      <p className="text-xs">Modifiez votre recherche ou vos filtres.</p>
                    </div>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>

        <div className="flex flex-col gap-3 border-t border-border px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-muted-foreground">
            {filteredCount === 0
              ? "Aucun utilisateur"
              : `Affichage de ${pageIndex * pageSize + 1} à ${Math.min(
                  (pageIndex + 1) * pageSize,
                  filteredCount
                )} sur ${filteredCount} utilisateurs`}
          </p>
          <div className="flex items-center gap-2">
            <select
              value={pageSize}
              onChange={(event) => table.setPageSize(Number(event.target.value))}
              className="h-11 rounded-md border border-input bg-background px-2 text-sm"
              aria-label="Nombre de lignes par page"
            >
              {[5, 10, 20, 50].map((size) => (
                <option key={size} value={size}>
                  {size} / page
                </option>
              ))}
            </select>
            <Button
              variant="outline"
              size="icon"
              onClick={() => table.previousPage()}
              disabled={!table.getCanPreviousPage()}
              aria-label="Page précédente"
            >
              <ChevronLeft className="size-4" aria-hidden />
            </Button>
            <Button
              variant="outline"
              size="icon"
              onClick={() => table.nextPage()}
              disabled={!table.getCanNextPage()}
              aria-label="Page suivante"
            >
              <ChevronRight className="size-4" aria-hidden />
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
