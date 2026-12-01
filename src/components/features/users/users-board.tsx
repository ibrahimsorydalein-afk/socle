"use client"

import { useState } from "react"

import { UsersTable, type UserRow } from "@/components/features/users/users-table"
import { UserEditModal } from "@/components/features/users/user-edit-modal"
import { UserDetailModal } from "@/components/features/users/user-detail-modal"
import { UserCreateModal } from "@/components/features/users/user-create-modal"

export function UsersBoard({ users }: { users: UserRow[] }) {
  const [viewing, setViewing] = useState<UserRow | null>(null)
  const [editing, setEditing] = useState<UserRow | null>(null)

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <UserCreateModal />
      </div>

      <UsersTable users={users} onView={setViewing} onEdit={setEditing} />

      {viewing && (
        <UserDetailModal
          open={true}
          onOpenChange={(next) => {
            if (!next) setViewing(null)
          }}
          user={viewing}
        />
      )}
      {editing && (
        <UserEditModal
          open={true}
          onOpenChange={(next) => {
            if (!next) setEditing(null)
          }}
          user={editing}
        />
      )}
    </div>
  )
}
