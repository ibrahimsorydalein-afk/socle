"use client"

import { Eye, Pencil } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import type { RoleInfo } from "@/lib/auth/roles"

export function RolesTable({
  roles,
  onView,
  onEdit,
}: {
  roles: RoleInfo[]
  onView: (role: RoleInfo) => void
  onEdit: (role: RoleInfo) => void
}) {
  return (
    <div className="overflow-x-auto rounded-lg border border-border bg-card shadow-sm">
      <Table>
        <TableHeader className="bg-muted/50">
          <TableRow className="hover:bg-transparent">
            <TableHead>Nom</TableHead>
            <TableHead>Code</TableHead>
            <TableHead>Description</TableHead>
            <TableHead>Permissions</TableHead>
            <TableHead>Utilisateurs</TableHead>
            <TableHead>Statut</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {roles.length === 0 ? (
            <TableRow className="hover:bg-transparent">
              <TableCell colSpan={7} className="h-32 text-center text-muted-foreground">Aucun rôle.</TableCell>
            </TableRow>
          ) : (
            roles.map((role) => (
              <TableRow key={role.id}>
                <TableCell className="font-medium">{role.name}</TableCell>
                <TableCell><Badge variant="outline">{role.key}</Badge></TableCell>
                <TableCell className="text-muted-foreground">{role.description || "—"}</TableCell>
                <TableCell>{role.permissionCount}</TableCell>
                <TableCell>{role.userCount}</TableCell>
                <TableCell><Badge variant={role.isActive ? "success" : "neutral"}>{role.isActive ? "Actif" : "Inactif"}</Badge></TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-1">
                    <Button variant="ghost" size="icon" title="Voir les détails" aria-label={`Voir ${role.name}`} onClick={() => onView(role)}>
                      <Eye className="size-4" aria-hidden />
                    </Button>
                    <Button variant="ghost" size="icon" title="Modifier" aria-label={`Modifier ${role.name}`} onClick={() => onEdit(role)}>
                      <Pencil className="size-4" aria-hidden />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  )
}
