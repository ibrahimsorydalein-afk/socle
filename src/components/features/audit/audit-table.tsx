"use client"

import { createColumnHelper } from "@tanstack/react-table"

import { Badge } from "@/components/ui/badge"
import { DataTable, dataTableFeatures } from "@/components/ui/data-table"

export type AuditRow = {
  id: number
  action: string
  resourceType: string
  resourceId: string | null
  createdAt: string
}

const helper = createColumnHelper<typeof dataTableFeatures, AuditRow>()

const columns = helper.columns([
  helper.accessor("action", { header: "Action", cell: ({ row }) => <span className="font-medium">{row.original.action}</span> }),
  helper.accessor("resourceType", { header: "Ressource", cell: ({ row }) => <span className="text-muted-foreground">{row.original.resourceType}</span> }),
  helper.accessor("resourceId", { header: "Élément", cell: ({ row }) => <span className="text-muted-foreground">{row.original.resourceId ?? "—"}</span> }),
  helper.accessor("createdAt", {
    header: "Date",
    cell: ({ row }) => <Badge variant="neutral">{row.original.createdAt}</Badge>,
  }),
])

export function AuditTable({ events }: { events: AuditRow[] }) {
  return (
    <DataTable
      columns={columns}
      data={events}
      searchPlaceholder="Rechercher dans l’audit..."
      emptyMessage="Aucun événement enregistré."
      pageSize={10}
    />
  )
}
