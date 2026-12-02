"use client"

import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"

export type PermissionCatalogRow = {
  id: string
  key: string
  name: string
  resource: string
  action: string
  description: string
  createdAt: string
}

export function PermissionsTable({ rows }: { rows: PermissionCatalogRow[] }) {
  return (
    <div className="overflow-x-auto rounded-lg border border-border bg-card shadow-sm">
      <Table>
        <TableHeader className="bg-muted/50">
          <TableRow className="hover:bg-transparent">
            <TableHead>Permission</TableHead>
            <TableHead>Code</TableHead>
            <TableHead>Ressource</TableHead>
            <TableHead>Action</TableHead>
            <TableHead>Description</TableHead>
            <TableHead>Créé le</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.length === 0 ? (
            <TableRow className="hover:bg-transparent">
              <TableCell colSpan={6} className="h-32 text-center text-muted-foreground">Aucune permission.</TableCell>
            </TableRow>
          ) : (
            rows.map((p) => (
              <TableRow key={p.id}>
                <TableCell className="font-medium">{p.name}</TableCell>
                <TableCell><Badge variant="outline">{p.key}</Badge></TableCell>
                <TableCell className="text-muted-foreground">{p.resource}</TableCell>
                <TableCell><Badge variant="neutral">{p.action}</Badge></TableCell>
                <TableCell className="text-muted-foreground">{p.description}</TableCell>
                <TableCell className="text-muted-foreground">{p.createdAt}</TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  )
}
