"use client"

import { useState } from "react"
import { ArrowUpDown, ChevronLeft, ChevronRight, Eye, Pencil, Search, Users } from "lucide-react"
import {
  createColumnHelper,
  createSortedRowModel,
  flexRender,
  rowSortingFeature,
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

export type TableFilters = { q: string; role: string; status: string }

type UsersTableProps = {
  users: UserRow[]
  totalCount: number
  pageIndex: number
  pageSize: number
  pageCount: number
  filters: TableFilters
  filtersActive: boolean
  roles?: { key: string; name: string }[]
  pending?: boolean
  onFiltersChange: (filters: TableFilters) => void
  onApplyFilters: () => void
  onClearFilters: () => void
  onPageChange: (pageIndex: number) => void
  onPageSizeChange: (pageSize: number) => void
  onView: (user: UserRow) => void
  onEdit: (user: UserRow) => void
}

const features = tableFeatures({
  rowSortingFeature,
  sortedRowModel: createSortedRowModel(),
})

const helper = createColumnHelper<typeof features, UserRow>()

function RoleBadge({ role }: { role: AppRole }) {
  const variant = role === "admin" ? "primary" : role === "manager" ? "warning" : "success"
  return <Badge variant={variant}>{ROLE_LABELS[role] ?? role}</Badge>
}

function StatusBadge({ status }: { status: UserRow["status"] }) {
  const active = status === "active"
  return (
    <Badge variant={active ? "success" : "neutral"}>
      <span className={`mr-1.5 h-1.5 w-1.5 rounded-full ${active ? "bg-success" : "bg-muted-foreground"}`} />
      {active ? "Actif" : "Désactivé"}
    </Badge>
  )
}

export function UsersTable({
  users,
  totalCount,
  pageIndex,
  pageSize,
  pageCount,
  filters,
  filtersActive,
  roles,
  pending,
  onFiltersChange,
  onApplyFilters,
  onClearFilters,
  onPageChange,
  onPageSizeChange,
  onView,
  onEdit,
}: UsersTableProps) {
  const [sorting, setSorting] = useState<SortingState>([])

  const columns = helper.columns([
    helper.accessor("name", {
      header: ({ column }) => (
        <Button variant="ghost" size="sm" className="-ml-3" onClick={() => column.toggleSorting()}>
          Utilisateur
          <ArrowUpDown className="size-4" aria-hidden />
        </Button>
      ),
      cell: ({ row }) => {
        const user = row.original
        const initials = user.name.split(" ").map((p) => p[0]).join("").slice(0, 2).toUpperCase()
        return (
          <div className="flex items-center gap-3">
            <Avatar><AvatarFallback>{initials || "?"}</AvatarFallback></Avatar>
            <div className="min-w-0">
              <p className="truncate font-medium">{user.name}</p>
              <p className="truncate text-xs text-muted-foreground">{user.jobTitle || "Membre SOCLE"}</p>
            </div>
          </div>
        )
      },
    }),
    helper.accessor("email", { header: "Email", cell: ({ row }) => <span className="text-sm text-muted-foreground">{row.original.email || "—"}</span> }),
    helper.accessor("role", { header: "Rôle", cell: ({ row }) => <RoleBadge role={row.original.role} /> }),
    helper.accessor("status", { header: "Statut", cell: ({ row }) => <StatusBadge status={row.original.status} /> }),
    helper.accessor("createdAt", { header: "Inscription", cell: ({ row }) => <span className="text-sm text-muted-foreground">{row.original.createdAt}</span> }),
    helper.display({
      id: "actions",
      header: () => <div className="text-right">Actions</div>,
      cell: ({ row }) => {
        const user = row.original
        return (
          <div className="flex justify-end gap-1">
            <Button variant="ghost" size="icon" title="Voir les détails" aria-label={`Voir ${user.name}`} onClick={() => onView(user)}>
              <Eye className="size-4" aria-hidden />
            </Button>
            <Button variant="ghost" size="icon" title="Modifier" aria-label={`Modifier ${user.name}`} onClick={() => onEdit(user)}>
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
    state: { sorting },
    onSortingChange: setSorting,
    // Backend : pas de filtrage/pagination client.
    manualSorting: false,
  })

  return (
    <div className="space-y-4">
      {/* Filtres hors capsule, multi-critères, explicites, discreet clear */}
      <div className="flex flex-col gap-3 md:flex-row md:flex-wrap md:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
          <Input
            placeholder="Rechercher un utilisateur..."
            value={filters.q}
            onChange={(event) => onFiltersChange({ ...filters, q: event.target.value })}
            className="pl-10"
            aria-label="Rechercher un utilisateur"
          />
        </div>
        <select
          value={filters.role}
          onChange={(event) => onFiltersChange({ ...filters, role: event.target.value })}
          className="h-11 rounded-md border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          aria-label="Filtrer par rôle"
        >
          <option value="all">Tous les rôles</option>
          {(roles ?? [
            { key: "admin", name: ROLE_LABELS.admin },
            { key: "manager", name: ROLE_LABELS.manager },
            { key: "operator", name: ROLE_LABELS.operator },
          ]).map((r) => (
            <option key={r.key} value={r.key}>{r.name}</option>
          ))}
        </select>
        <select
          value={filters.status}
          onChange={(event) => onFiltersChange({ ...filters, status: event.target.value })}
          className="h-11 rounded-md border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          aria-label="Filtrer par statut"
        >
          <option value="all">Tous les statuts</option>
          <option value="active">Actifs</option>
          <option value="inactive">Désactivés</option>
        </select>
        <Button type="button" variant="secondary" size="sm" className="min-h-11" onClick={onApplyFilters} disabled={pending}>
          Filtrer
        </Button>
        <button
          type="button"
          onClick={onClearFilters}
          className="inline-flex min-h-11 items-center rounded-md px-2 text-xs text-muted-foreground underline-offset-2 transition-colors hover:text-foreground hover:underline disabled:pointer-events-none disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          disabled={!filtersActive && filters.q === "" && filters.role === "all" && filters.status === "all"}
        >
          Réinitialiser
        </button>
      </div>

      {/* Seul le tableau bouge */}
      <div className={`overflow-hidden rounded-lg border border-border bg-card shadow-sm transition-opacity ${pending ? "opacity-60" : "opacity-100"}`}>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader className="bg-muted/50">
              {table.getHeaderGroups().map((headerGroup) => (
                <TableRow key={headerGroup.id} className="hover:bg-transparent">
                  {headerGroup.headers.map((header) => (
                    <TableHead key={header.id}>
                      {header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())}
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
                      <TableCell key={cell.id}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</TableCell>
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
        </div>

        <div className="flex flex-col gap-3 border-t border-border px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-muted-foreground">
            {totalCount === 0
              ? "Aucun utilisateur"
              : `Affichage de ${pageIndex * pageSize + 1} à ${Math.min((pageIndex + 1) * pageSize, totalCount)} sur ${totalCount}`}
          </p>
          <div className="flex items-center gap-2">
            <select
              value={pageSize}
              onChange={(event) => onPageSizeChange(Number(event.target.value))}
              className="h-11 rounded-md border border-input bg-background px-2 text-sm"
              aria-label="Nombre de lignes par page"
            >
              {[5, 10, 20, 50].map((size) => (<option key={size} value={size}>{size} / page</option>))}
            </select>
            <Button variant="outline" size="icon" onClick={() => onPageChange(pageIndex - 1)} disabled={pageIndex <= 0} aria-label="Page précédente">
              <ChevronLeft className="size-4" aria-hidden />
            </Button>
            <span className="text-sm text-muted-foreground">Page {pageIndex + 1} / {pageCount}</span>
            <Button variant="outline" size="icon" onClick={() => onPageChange(pageIndex + 1)} disabled={pageIndex >= pageCount - 1} aria-label="Page suivante">
              <ChevronRight className="size-4" aria-hidden />
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
