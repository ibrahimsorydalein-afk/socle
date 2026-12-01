"use client"

import { useEffect, useState } from "react"

export type ClientRole = {
  id: string
  key: string
  name: string
  description: string
  isActive: boolean
  isSystem: boolean
}

/** Source unique des rôles : `GET /api/roles`. */
export function useRoles(activeOnly = true): { roles: ClientRole[]; loading: boolean; error: boolean } {
  const [roles, setRoles] = useState<ClientRole[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    fetch(`/api/roles?active=${activeOnly ? "true" : "false"}`)
      .then((res) => {
        if (!res.ok) throw new Error(String(res.status))
        return res.json()
      })
      .then((data) => {
        if (!cancelled) { setRoles(data as ClientRole[]); setError(false) }
      })
      .catch(() => { if (!cancelled) setError(true) })
      .finally(() => { if (!cancelled) setLoading(false) })
    return () => { cancelled = true }
  }, [activeOnly])

  return { roles, loading, error }
}

export const ROLE_LABEL = (roles: ClientRole[], key: string): string =>
  roles.find((r) => r.key === key)?.name ?? key
