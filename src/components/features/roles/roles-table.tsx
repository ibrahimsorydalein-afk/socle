"use client"

import { useMemo } from "react"
import { Eye, Pencil } from "lucide-react"
import { createColumnHelper } from "@tanstack/react-table"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { DataTable, dataTableFeatures } from "@/components/ui/data-table"
import type { RoleInfo } from "@/lib/auth/roles"

const helper = createColumnHelper<typeof dataTableFeatures, RoleInfo>()

export function RolesTable({
  roles,
  onView,
  onEdit,
}: {
  roles: RoleInfo[]
  onView: (role: RoleInfo) => void
  onEdit: (role: RoleInfo) => void
}) {
  const columns = useMemo(
    () =>
      helper.columns([
        helper.accessor("name", { header: "Nom", cell: ({ row }) => <span className="font-medium">{row.original.name}</span> }),
        helper.accessor("key", { header: "Code", cell: ({ row }) => <Badge variant="outline">{row.original.key}</Badge> }),
        helper.accessor("description", { header: "Description", cell: ({ row }) => <span className="text-muted-foreground">{row.original.description || "—"}</span> }),
        helper.accessor("permissionCount", { header: "Permissions", cell: ({ row }) => row.original.permissionCount }),
        helper.accessor("userCount", { header: "Utilisateurs", cell: ({ row }) => row.original.userCount }),
        helper.accessor("isActive", {
          header: "Statut",
          cell: ({ row }) => <Badge variant={row.original.isActive ? "success" : "neutral"}>{row.original.isActive ? "Actif" : "Inactif"}</Badge>,
        }),
        helper.display({
          id: "actions",
          header: () => <div className="text-right">Actions</div>,
          cell: ({ row }) => {
            const role = row.original
            return (
              <div className="flex justify-end gap-1">
                <Button variant="ghost" size="icon" title="Voir les détails" aria-label={`Voir ${role.name}`} onClick={() => onView(role)}>
                  <Eye className="size-4" aria-hidden />
                </Button>
                <Button variant="ghost" size="icon" title="Modifier" aria-label={`Modifier ${role.name}`} onClick={() => onEdit(role)}>
                  <Pencil className="size-4" aria-hidden />
                </Button>
              </div>
            )
          },
        }),
      ]),
    [onView, onEdit]
  )

  return <DataTable columns={columns} data={roles} searchPlaceholder="Rechercher un rôle..." emptyMessage="Aucun rôle." pageSize={10} />
}
