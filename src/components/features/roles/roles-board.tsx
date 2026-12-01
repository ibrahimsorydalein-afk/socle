"use client"

import { useState } from "react"
import { Plus } from "lucide-react"

import { Button } from "@/components/ui/button"
import type { RoleInfo } from "@/lib/auth/roles"
import { RolesTable } from "@/components/features/roles/roles-table"
import { RoleCreateModal } from "@/components/features/roles/role-create-modal"
import { RoleEditModal } from "@/components/features/roles/role-edit-modal"
import { RoleDetailModal } from "@/components/features/roles/role-detail-modal"

export type PermissionOption = {
  key: string
  name: string
  resource: string
  action: string
  description: string
}

export function RolesBoard({
  roles,
  permissions,
}: {
  roles: RoleInfo[]
  permissions: PermissionOption[]
}) {
  const [creating, setCreating] = useState(false)
  const [viewing, setViewing] = useState<RoleInfo | null>(null)
  const [editing, setEditing] = useState<RoleInfo | null>(null)

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button type="button" variant="primary" className="min-h-11" onClick={() => setCreating(true)}>
          <Plus className="size-4" aria-hidden />
          Nouveau rôle
        </Button>
      </div>

      <RolesTable roles={roles} onView={setViewing} onEdit={setEditing} />

      {creating && (
        <RoleCreateModal open={true} onOpenChange={setCreating} permissions={permissions} />
      )}
      {viewing && (
        <RoleDetailModal open={true} onOpenChange={(next) => { if (!next) setViewing(null) }} role={viewing} />
      )}
      {editing && (
        <RoleEditModal
          open={true}
          onOpenChange={(next) => { if (!next) setEditing(null) }}
          role={editing}
          permissions={permissions}
        />
      )}
    </div>
  )
}
