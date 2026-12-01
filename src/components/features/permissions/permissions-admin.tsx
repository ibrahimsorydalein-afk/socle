"use client"

import { useState } from "react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Alert } from "@/components/ui/alert"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { PermissionModal } from "@/components/features/permissions/permission-modal"
import {
  APP_ROLES,
  PERMISSIONS,
  ROLE_BASE_PERMISSIONS,
  ROLE_LABELS,
  type AppRole,
  type PermissionKey,
} from "@/lib/auth/permissions"

export type PermissionsAdminUser = {
  id: string
  fullName: string
  email: string
  role: AppRole
  isActive: boolean
}

export type PermissionsAdminData = {
  users: PermissionsAdminUser[]
  /** role -> permissionKey -> granted explicite */
  roleGrants: Record<string, Record<string, boolean>>
  /** userId -> permissionKey -> granted explicite */
  userGrants: Record<string, Record<string, boolean>>
}

type PermissionModalState = {
  scope: "user" | "role"
  targetId: string
  targetLabel: string
  permissionKey: PermissionKey
  granted: boolean
} | null

function GrantedBadge({ granted }: { granted: boolean }) {
  return (
    <Badge variant={granted ? "success" : "neutral"}>
      {granted ? "Actif" : "Non attribué"}
    </Badge>
  )
}

export function PermissionsAdmin({
  users,
  roleGrants,
  userGrants,
}: PermissionsAdminData) {
  const [modal, setModal] = useState<PermissionModalState>(null)

  const grantedForRole = (role: AppRole, key: PermissionKey): boolean => {
    if (role === "admin") return true
    const explicit = roleGrants[role]?.[key]
    if (typeof explicit === "boolean") return explicit
    return ROLE_BASE_PERMISSIONS[role].includes(key)
  }

  const grantedForUser = (user: PermissionsAdminUser, key: PermissionKey): boolean => {
    if (user.role === "admin") return true
    const explicit = userGrants[user.id]?.[key]
    if (typeof explicit === "boolean") return explicit
    return ROLE_BASE_PERMISSIONS[user.role].includes(key)
  }

  const roleRows = APP_ROLES.filter((role) => role !== "admin").flatMap((role) =>
    PERMISSIONS.map((permission) => ({
      key: `${role}-${permission.key}`,
      scope: "role" as const,
      targetId: role,
      targetLabel: ROLE_LABELS[role],
      role: ROLE_LABELS[role],
      permission,
      granted: grantedForRole(role, permission.key),
      permissionKey: permission.key,
    }))
  )

  const userRows = users.flatMap((user) =>
    PERMISSIONS.map((permission) => ({
      key: `${user.id}-${permission.key}`,
      scope: "user" as const,
      targetId: user.id,
      targetLabel: user.fullName || "Utilisateur",
      user,
      permission,
      granted: grantedForUser(user, permission.key),
      permissionKey: permission.key,
    }))
  )

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Rôles et permissions</CardTitle>
          <CardDescription>
            Attribuez ou révoquez des permissions par rôle. Les administrateurs conservent
            l’accès complet.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <Alert variant="info">L’administrateur dispose de toutes les permissions.</Alert>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead>Rôle</TableHead>
                  <TableHead>Permission</TableHead>
                  <TableHead>Catégorie</TableHead>
                  <TableHead>État</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {roleRows.map((row) => (
                  <TableRow key={row.key}>
                    <TableCell className="font-medium">{row.role}</TableCell>
                    <TableCell>{row.permission.label}</TableCell>
                    <TableCell>
                      <Badge variant="neutral">{row.permission.category}</Badge>
                    </TableCell>
                    <TableCell>
                      <GrantedBadge granted={row.granted} />
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="secondary"
                        size="sm"
                        className="min-h-11"
                        onClick={() =>
                          setModal({
                            scope: row.scope,
                            targetId: row.targetId,
                            targetLabel: row.targetLabel,
                            permissionKey: row.permissionKey,
                            granted: row.granted,
                          })
                        }
                      >
                        {row.granted ? "Révoquer" : "Attribuer"}
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Utilisateurs et permissions</CardTitle>
          <CardDescription>
            Attribuez ou révoquez des permissions sur un utilisateur précis.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {users.length === 0 ? (
            <p className="text-sm text-muted-foreground">Aucun utilisateur.</p>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="hover:bg-transparent">
                    <TableHead>Utilisateur</TableHead>
                    <TableHead>Rôle</TableHead>
                    <TableHead>Permission</TableHead>
                    <TableHead>Catégorie</TableHead>
                    <TableHead>État</TableHead>
                    <TableHead className="text-right">Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {userRows.map((row) => (
                    <TableRow key={row.key}>
                      <TableCell className="max-w-[12rem] truncate font-medium">
                        {row.targetLabel}
                      </TableCell>
                      <TableCell>
                        <Badge variant="primary">{ROLE_LABELS[row.user.role]}</Badge>
                      </TableCell>
                      <TableCell>{row.permission.label}</TableCell>
                      <TableCell>
                        <Badge variant="neutral">{row.permission.category}</Badge>
                      </TableCell>
                      <TableCell>
                        <GrantedBadge granted={row.granted} />
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          variant="secondary"
                          size="sm"
                          className="min-h-11"
                          onClick={() =>
                            setModal({
                              scope: row.scope,
                              targetId: row.targetId,
                              targetLabel: row.targetLabel,
                              permissionKey: row.permissionKey,
                              granted: row.granted,
                            })
                          }
                        >
                          {row.granted ? "Révoquer" : "Attribuer"}
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {modal && (
        <PermissionModal
          open={true}
          onOpenChange={(next) => {
            if (!next) setModal(null)
          }}
          scope={modal.scope}
          targetId={modal.targetId}
          targetLabel={modal.targetLabel}
          permissionKey={modal.permissionKey}
          granted={modal.granted}
        />
      )}
    </div>
  )
}
