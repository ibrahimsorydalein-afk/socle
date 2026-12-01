import assert from "node:assert/strict"
import test from "node:test"

import {
  canManageSettings,
  canViewAudit,
  canViewUsers,
  hasAtLeastRole,
  isAppRole,
} from "../src/lib/auth/permissions.ts"

test("hiérarchie des rôles", () => {
  assert.equal(hasAtLeastRole("admin", "operator"), true)
  assert.equal(hasAtLeastRole("manager", "manager"), true)
  assert.equal(hasAtLeastRole("operator", "manager"), false)
  assert.equal(hasAtLeastRole(null, "operator"), false)
})

test("permissions par section", () => {
  assert.equal(canManageSettings("admin"), true)
  assert.equal(canManageSettings("manager"), false)
  assert.equal(canViewUsers("manager"), true)
  assert.equal(canViewUsers("operator"), false)
  assert.equal(canViewAudit("admin"), true)
  assert.equal(canViewAudit("manager"), false)
})

test("validation des rôles", () => {
  assert.equal(isAppRole("admin"), true)
  assert.equal(isAppRole("superadmin"), false)
})

// ─────────────────────────────────────────────────────────────
// Catalogue de permissions catégorisées + résolution effective
// ─────────────────────────────────────────────────────────────

import {
  PERMISSIONS,
  PERMISSION_CATEGORIES,
  PERMISSION_KEYS,
  ROLE_BASE_PERMISSIONS,
  canManageUsers,
  getEffectivePermissionKeys,
  hasPermission,
  isPermissionKey,
  type AppRole,
  type PermissionKey,
} from "../src/lib/auth/permissions.ts"

test("catalogue : chaque permission est catégorisée et bien formée", () => {
  const keys = new Set<string>()
  for (const permission of PERMISSIONS) {
    assert.ok(permission.label.trim().length > 0, `label manquant pour ${permission.key}`)
    assert.ok(permission.description.trim().length > 0, `description manquante pour ${permission.key}`)
    assert.ok(
      (PERMISSION_CATEGORIES as readonly string[]).includes(permission.category),
      `catégorie inconnue pour ${permission.key}`
    )
    keys.add(permission.key)
  }
  assert.equal(keys.size, PERMISSIONS.length, "clés de permission uniques")
  assert.equal(keys.size, PERMISSION_KEYS.length, "catalogue complet")
})

test("catégories : toutes non vides", () => {
  for (const category of PERMISSION_CATEGORIES) {
    assert.ok(
      PERMISSIONS.some((permission) => permission.category === category),
      `catégorie ${category} sans permission`
    )
  }
})

test("isPermissionKey : accepte les clés valides, rejette le reste", () => {
  assert.equal(isPermissionKey("dashboard.view"), true)
  assert.equal(isPermissionKey("users.manage"), true)
  assert.equal(isPermissionKey("unknown.permission"), false)
  assert.equal(isPermissionKey(""), false)
  assert.equal(isPermissionKey("users"), false)
})

test("défauts de rôle : admin complet, manager vue users, operator vue dashboard", () => {
  const admin = ROLE_BASE_PERMISSIONS.admin
  assert.equal(admin.length, PERMISSION_KEYS.length, "admin a toutes les permissions")
  assert.deepEqual(ROLE_BASE_PERMISSIONS.manager, ["dashboard.view", "users.view"])
  assert.deepEqual(ROLE_BASE_PERMISSIONS.operator, ["dashboard.view"])
})

test("hasPermission : résolution effective", () => {
  // Admin : tout accordé.
  for (const key of PERMISSION_KEYS) {
    assert.equal(hasPermission({ role: "admin" }, key), true, `admin ${key}`)
  }
  // Non authentifié : rien.
  assert.equal(hasPermission({ role: null }, "dashboard.view"), false)
  assert.equal(hasPermission({ role: undefined }, "dashboard.view"), false)

  // Manager : baseline + sur-grant explicite (user ou rôle).
  assert.equal(hasPermission({ role: "manager" }, "dashboard.view"), true)
  assert.equal(hasPermission({ role: "manager" }, "users.view"), true)
  assert.equal(hasPermission({ role: "manager" }, "modules.manage"), false)
  assert.equal(
    hasPermission({ role: "manager", roleGranted: true }, "modules.manage"),
    true
  )
  assert.equal(
    hasPermission({ role: "manager", userGranted: true }, "modules.manage"),
    true
  )

  // Opérateur : dashboard uniquement + grants.
  assert.equal(hasPermission({ role: "operator" }, "dashboard.view"), true)
  assert.equal(hasPermission({ role: "operator" }, "users.view"), false)
  assert.equal(
    hasPermission({ role: "operator", userGranted: true }, "users.view"),
    true
  )
})

test("getEffectivePermissionKeys", () => {
  assert.deepEqual(getEffectivePermissionKeys({ role: null }), [])
  const operatorKeys = getEffectivePermissionKeys({ role: "operator" as AppRole })
  assert.deepEqual(operatorKeys, ["dashboard.view"])
  const adminKeys = getEffectivePermissionKeys({ role: "admin" as AppRole })
  assert.equal(adminKeys.length, PERMISSION_KEYS.length)
})

test("canManageUsers : administration réservée à l'admin", () => {
  assert.equal(canManageUsers("admin"), true)
  assert.equal(canManageUsers("manager"), false)
  assert.equal(canManageUsers("operator"), false)
  assert.equal(canManageUsers(null), false)
})


// Éviter une fausse positive : s'assurer que les clés sont bien typées.
const _typecheckKey: PermissionKey = PERMISSION_KEYS[0]
void _typecheckKey
