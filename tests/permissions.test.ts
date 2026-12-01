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
