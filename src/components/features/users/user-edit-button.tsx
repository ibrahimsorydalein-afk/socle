"use client"

import { useState } from "react"
import { Pencil } from "lucide-react"

import { Button } from "@/components/ui/button"
import type { UserRow } from "@/components/features/users/users-table"
import { UserEditModal } from "@/components/features/users/user-edit-modal"

export function UserEditButton({ user }: { user: UserRow }) {
  const [open, setOpen] = useState(false)

  return (
    <>
      <Button
        variant="ghost"
        size="icon"
        title="Modifier"
        aria-label={`Modifier ${user.name}`}
        onClick={() => setOpen(true)}
      >
        <Pencil className="size-4" aria-hidden />
      </Button>
      {open && (
        <UserEditModal open={open} onOpenChange={(next) => setOpen(next)} user={user} />
      )}
    </>
  )
}
