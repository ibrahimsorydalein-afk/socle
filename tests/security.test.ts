import assert from "node:assert/strict"
import test from "node:test"

import { isSafeRedirectPath } from "../src/lib/security.ts"

test("accepte un chemin interne simple", () => {
  assert.equal(isSafeRedirectPath("/dashboard"), true)
  assert.equal(isSafeRedirectPath("/settings?tab=1"), true)
})

test("refuse les redirections externes", () => {
  assert.equal(isSafeRedirectPath("https://example.com"), false)
  assert.equal(isSafeRedirectPath("//example.com"), false)
  assert.equal(isSafeRedirectPath("/\\example.com"), false)
  assert.equal(isSafeRedirectPath("javascript:alert(1)"), false)
})

test("refuse les valeurs vides ou trop longues", () => {
  assert.equal(isSafeRedirectPath(null), false)
  assert.equal(isSafeRedirectPath(""), false)
  assert.equal(isSafeRedirectPath("/" + "a".repeat(3000)), false)
})
