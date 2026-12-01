"use client"

import { useCallback, useEffect, useState, useTransition } from "react"

import { UsersTable, type TableFilters, type UserRow } from "@/components/features/users/users-table"
import { UserEditModal } from "@/components/features/users/user-edit-modal"
import { UserDetailModal } from "@/components/features/users/user-detail-modal"
import { getUsersPage } from "@/lib/actions/users.action"
import { useRoles } from "@/lib/auth/use-roles"

const EMPTY_FILTERS: TableFilters = { q: "", role: "all", status: "all" }

export function UsersBoard() {
  const [viewing, setViewing] = useState<UserRow | null>(null)
  const [editing, setEditing] = useState<UserRow | null>(null)

  // Filtres appliqués côté backend (serveur).
  const [filters, setFilters] = useState<TableFilters>(EMPTY_FILTERS)
  const [applied, setApplied] = useState<TableFilters>(EMPTY_FILTERS)
  const [pageIndex, setPageIndex] = useState(0)
  const [pageSize, setPageSize] = useState(10)
  const [data, setData] = useState<{ rows: UserRow[]; total: number }>({ rows: [], total: 0 })
  const [pending, startTransition] = useTransition()
  const { roles } = useRoles(true)

  const load = useCallback((params: { applied: TableFilters; page: number; size: number }) => {
    startTransition(async () => {
      const result = await getUsersPage({
        q: params.applied.q,
        role: params.applied.role,
        status: params.applied.status,
        page: params.page + 1,
        pageSize: params.size,
      })
      setData({ rows: result.rows as UserRow[], total: result.total })
    })
  }, [])

  useEffect(() => {
    load({ applied, page: pageIndex, size: pageSize })
  }, [applied, pageIndex, pageSize, load])

  const applyFilters = () => {
    setApplied({ ...filters })
    setPageIndex(0)
  }

  const clearFilters = () => {
    setFilters(EMPTY_FILTERS)
    setApplied(EMPTY_FILTERS)
    setPageIndex(0)
  }

  const filtersActive =
    applied.q !== "" || applied.role !== "all" || applied.status !== "all"

  const pageCount = Math.max(1, Math.ceil(data.total / pageSize))

  return (
    <>
      <UsersTable
        users={data.rows}
        totalCount={data.total}
        pageIndex={pageIndex}
        pageSize={pageSize}
        pageCount={pageCount}
        filters={filters}
        roles={roles}
        filtersActive={filtersActive}
        pending={pending}
        onFiltersChange={setFilters}
        onApplyFilters={applyFilters}
        onClearFilters={clearFilters}
        onPageChange={(next) => setPageIndex(Math.max(0, Math.min(pageCount - 1, next)))}
        onPageSizeChange={(size) => { setPageSize(size); setPageIndex(0) }}
        onView={setViewing}
        onEdit={setEditing}
      />

      {viewing && (
        <UserDetailModal open={true} onOpenChange={(next) => { if (!next) setViewing(null) }} user={viewing} />
      )}
      {editing && (
        <UserEditModal open={true} onOpenChange={(next) => { if (!next) setEditing(null) }} user={editing} />
      )}
    </>
  )
}
