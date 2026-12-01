export type AppRole = "admin" | "manager" | "operator"

export const ROLE_LABELS: Record<AppRole, string> = {
  admin: "Administrateur",
  manager: "Responsable",
  operator: "Opérateur",
}

const ROLE_RANK: Record<AppRole, number> = {
  admin: 3,
  manager: 2,
  operator: 1,
}

export function hasAtLeastRole(
  role: AppRole | null | undefined,
  required: AppRole
): boolean {
  if (!role) return false
  return ROLE_RANK[role] >= ROLE_RANK[required]
}

export function canManageSettings(role: AppRole | null | undefined): boolean {
  return role === "admin"
}

export function canViewUsers(role: AppRole | null | undefined): boolean {
  return hasAtLeastRole(role, "manager")
}

export function canViewAudit(role: AppRole | null | undefined): boolean {
  return role === "admin"
}

export function isAppRole(value: string): value is AppRole {
  return value === "admin" || value === "manager" || value === "operator"
}
