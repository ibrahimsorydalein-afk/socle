"use client"

import { createColumnHelper } from "@tanstack/react-table"

import { Badge } from "@/components/ui/badge"
import { DataTable, dataTableFeatures } from "@/components/ui/data-table"

export type PermissionCatalogRow = {
  id: string
  key: string
  name: string
  resource: string
  action: string
  description: string
  createdAt: string
}

const helper = createColumnHelper<typeof dataTableFeatures, PermissionCatalogRow>()

const columns = helper.columns([
  helper.accessor("name", { header: "Permission", cell: ({ row }) => <span className="font-medium">{row.original.name}</span> }),
  helper.accessor("key", { header: "Code", cell: ({ row }) => <Badge variant="outline">{row.original.key}</Badge> }),
  helper.accessor("resource", { header: "Ressource", cell: ({ row }) => <span className="text-muted-foreground">{row.original.resource}</span> }),
  helper.accessor("action", { header: "Action", cell: ({ row }) => <Badge variant="neutral">{row.original.action}</Badge> }),
  helper.accessor("description", { header: "Description", cell: ({ row }) => <span className="text-muted-foreground">{row.original.description}</span> }),
  helper.accessor("createdAt", { header: "Créé le", cell: ({ row }) => <span className="text-muted-foreground">{row.original.createdAt}</span> }),
])

export function PermissionsTable({ rows }: { rows: PermissionCatalogRow[] }) {
  return (
    <DataTable
      columns={columns}
      data={rows}
      searchPlaceholder="Rechercher une permission..."
      emptyMessage="Aucune permission."
      pageSize={10}
    />
  )
}
