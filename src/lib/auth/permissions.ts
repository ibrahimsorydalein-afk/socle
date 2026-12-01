export type AppRole = "admin" | "manager" | "operator"

export const APP_ROLES: AppRole[] = ["admin", "manager", "operator"]

export const ROLE_LABELS: Record<AppRole, string> = {
  admin: "Administrateur",
  manager: "Responsable",
  operator: "Opérateur",
}

export const ROLE_DESCRIPTIONS: Record<AppRole, string> = {
  admin: "Accès complet à l’instance : gestion des utilisateurs, modules, paramètres et audit.",
  manager: "Pilotage opérationnel : consultation des utilisateurs et tableau de bord enrichi.",
  operator: "Utilisation terrain : tableau de bord opérationnel.",
}

export const ROLE_RANK: Record<AppRole, number> = {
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

export function canManageUsers(role: AppRole | null | undefined): boolean {
  return role === "admin"
}

export function isAppRole(value: string): value is AppRole {
  return value === "admin" || value === "manager" || value === "operator"
}

// ─────────────────────────────────────────────────────────────
// Catalogue des permissions (catégorisées par domaine fonctionnel)
// ─────────────────────────────────────────────────────────────

export const PERMISSION_KEYS = [
  "dashboard.view",
  "users.view",
  "users.manage",
  "modules.manage",
  "audit.view",
  "settings.manage",
] as const

export type PermissionKey = (typeof PERMISSION_KEYS)[number]

export const PERMISSION_CATEGORIES: PermissionCategory[] = [
  "Pilotage",
  "Utilisateurs",
  "Modules",
  "Sécurité",
  "Paramètres",
]

export type PermissionCategory =
  | "Pilotage"
  | "Utilisateurs"
  | "Modules"
  | "Sécurité"
  | "Paramètres"

export type PermissionDef = {
  key: PermissionKey
  label: string
  description: string
  category: PermissionCategory
}

export const PERMISSIONS: PermissionDef[] = [
  {
    key: "dashboard.view",
    label: "Voir le tableau de bord",
    description: "Accès à l’espace de travail avec indicateurs et modules.",
    category: "Pilotage",
  },
  {
    key: "users.view",
    label: "Consulter les utilisateurs",
    description: "Voir les membres et rôles de l’instance.",
    category: "Utilisateurs",
  },
  {
    key: "users.manage",
    label: "Gérer les utilisateurs et permissions",
    description: "Attribuer ou révoquer des permissions sur un utilisateur ou un rôle.",
    category: "Utilisateurs",
  },
  {
    key: "modules.manage",
    label: "Gérer les modules",
    description: "Activer ou désactiver les modules du catalogue.",
    category: "Modules",
  },
  {
    key: "audit.view",
    label: "Consulter l’audit",
    description: "Voir l’historique des actions sensibles.",
    category: "Sécurité",
  },
  {
    key: "settings.manage",
    label: "Gérer les paramètres",
    description: "Modifier l’identité et la configuration de l’instance.",
    category: "Paramètres",
  },
] 

export function isPermissionKey(value: string): value is PermissionKey {
  return (PERMISSION_KEYS as readonly string[]).includes(value)
}

export function getPermission(key: PermissionKey): PermissionDef | undefined {
  return PERMISSIONS.find((permission) => permission.key === key)
}

// ─────────────────────────────────────────────────────────────
// Défauts de rôle (permissions de base par rôle)
// ─────────────────────────────────────────────────────────────

export const ROLE_BASE_PERMISSIONS: Record<AppRole, PermissionKey[]> = {
  admin: ["dashboard.view", "users.view", "users.manage", "modules.manage", "audit.view", "settings.manage"],
  manager: ["dashboard.view", "users.view"],
  operator: ["dashboard.view"],
}

// ─────────────────────────────────────────────────────────────
// Résolution des permissions effectives
// ─────────────────────────────────────────────────────────────

export type EffectivePermissionSource = {
  role: AppRole | null | undefined
  /** Déterminant une sur-grant explicite (utilisateur). */
  userGranted?: boolean
  /** Déterminant une sur-grant explicite (rôle). */
  roleGranted?: boolean
}

export function hasPermission(
  source: EffectivePermissionSource,
  permissionKey: PermissionKey
): boolean {
  if (!source.role) return false
  if (source.role === "admin") return true
  if (source.userGranted) return true
  if (source.roleGranted) return true
  return ROLE_BASE_PERMISSIONS[source.role].includes(permissionKey)
}

export function getEffectivePermissionKeys(
  source: EffectivePermissionSource
): PermissionKey[] {
  if (!source.role) return []
  const keys: PermissionKey[] = []
  if (source.role === "admin") {
    return [...PERMISSION_KEYS]
  }
  for (const key of PERMISSION_KEYS) {
    if (
      source.userGranted ||
      source.roleGranted ||
      ROLE_BASE_PERMISSIONS[source.role].includes(key)
    ) {
      keys.push(key)
    }
  }
  return keys
}

/**
 * Permission keys (source de vérité DB `permissions`).
 * À combiner avec `can(user, key)` (server-only) / `has_permission`.
 */
export const PERMISSION_KEYS_DB = {
  dashboardView: "dashboard.view",
  usersView: "users.view",
  usersManage: "users.manage",
  usersCreate: "users.create",
  usersUpdate: "users.update",
  rolesRead: "roles.read",
  rolesManage: "roles.manage",
  permissionsRead: "permissions.read",
  modulesManage: "modules.manage",
  auditView: "audit.view",
  settingsManage: "settings.manage",
} as const

export type PermissionKeyDb = (typeof PERMISSION_KEYS_DB)[keyof typeof PERMISSION_KEYS_DB]
