import assert from "node:assert/strict"
import test from "node:test"

import { loginSchema } from "../src/lib/validation/auth.ts"
import { moduleFlagSchema, settingsSchema } from "../src/lib/validation/settings.ts"

test("connexion : email et mot de passe valides", () => {
  const result = loginSchema.safeParse({
    email: " admin@example.com ",
    password: "motdepasse123",
  })
  assert.equal(result.success, true)
  if (result.success) assert.equal(result.data.email, "admin@example.com")
})

test("connexion : entrées invalides refusées", () => {
  assert.equal(loginSchema.safeParse({ email: "nope", password: "12345678" }).success, false)
  assert.equal(loginSchema.safeParse({ email: "a@b.com", password: "court" }).success, false)
})

test("paramètres : nom, email et locale", () => {
  assert.equal(
    settingsSchema.safeParse({
      instanceName: "Socle",
      contactEmail: "",
      locale: "fr-GN",
    }).success,
    true
  )
  assert.equal(
    settingsSchema.safeParse({
      instanceName: "S",
      contactEmail: "bad",
      locale: "xx",
    }).success,
    false
  )
})

test("modules : clé au format A-001", () => {
  assert.equal(moduleFlagSchema.safeParse({ key: "A-001", enabled: false }).success, true)
  assert.equal(moduleFlagSchema.safeParse({ key: "admin", enabled: true }).success, false)
})
