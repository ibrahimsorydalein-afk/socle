"use client"

import { createColumnHelper } from "@tanstack/react-table"

import { Badge } from "@/components/ui/badge"
import { DataTable, dataTableFeatures } from "@/components/ui/data-table"
import type { RoleInfo } from "@/lib/auth/roles"

const helper = createColumnHelper<typeof dataTableFeatures, RoleInfo>()

const columns = helper.columns([
  helper.accessor("name", { header: "Nom", cell: ({ row }) => <span className="font-medium">{row.original.name}</span> }),
  helper.accessor("key", { header: "Code", cell: ({ row }) => <Badge variant="outline">{row.original.key}</Badge> }),
  helper.accessor("description", { header: "Description", cell: ({ row }) => <span className="text-muted-foreground">{row.original.description || "—"}</span> }),
  helper.accessor("permissionCount", { header: "Permissions", cell: ({ row }) => row.original.permissionCount }),
  helper.accessor("userCount", { header: "Utilisateurs", cell: ({ row }) => row.original.userCount }),
  helper.accessor("isActive", {
    header: "Statut",
    cell: ({ row }) => (
      <Badge variant={row.original.isActive ? "success" : "neutral"}>{row.original.isActive ? "Actif" : "Inactif"}</Badge>
    ),
  }),
])

export function RolesTable({ roles }: { roles: RoleInfo[] }) {
  return (
    <DataTable
      columns={columns}
      data={roles}
      searchPlaceholder="Rechercher un rôle..."
      emptyMessage="Aucun rôle."
      pageSize={10}
    />
  )
}
