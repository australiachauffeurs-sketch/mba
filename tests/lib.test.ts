// Unit tests for pure helpers. Run with `npm test` (Node's built-in runner; Node 22.18+ strips the types).
import { test } from "node:test"
import assert from "node:assert/strict"
import { cleanStartup, STARTUP_STAGES } from "../src/lib/startups.ts"
import { one } from "../src/lib/utils.ts"

test("cleanStartup keeps only allowed fields", () => {
  const r = cleanStartup({ name: "  Acme  ", founder_id: "someone-else", id: "x", stage: "seed", raising: true })
  assert.equal(r.ok, true)
  if (!r.ok) return
  assert.equal(r.value.name, "Acme")
  assert.equal(r.value.stage, "seed")
  assert.equal(r.value.raising, true)
  assert.equal("founder_id" in r.value, false)
  assert.equal("id" in r.value, false)
})

test("cleanStartup requires a name on create, not on partial update", () => {
  assert.equal(cleanStartup({ name: "  " }).ok, false)
  assert.equal(cleanStartup({ tagline: "x" }, true).ok, true)
})

test("cleanStartup defaults the stage and rejects unknown ones", () => {
  const r = cleanStartup({ name: "A" })
  assert.ok(r.ok && r.value.stage === "idea")
  assert.equal(cleanStartup({ name: "A", stage: "unicorn" }).ok, false)
  for (const s of STARTUP_STAGES) assert.equal(cleanStartup({ name: "A", stage: s }).ok, true)
})

test("cleanStartup validates website and numbers", () => {
  assert.equal(cleanStartup({ name: "A", website: "javascript:alert(1)" }).ok, false)
  assert.equal(cleanStartup({ name: "A", website: "https://acme.com" }).ok, true)
  assert.equal(cleanStartup({ name: "A", team_size: -1 }).ok, false)
  assert.equal(cleanStartup({ name: "A", founded_year: 3000 }).ok, false)
  const r = cleanStartup({ name: "A", team_size: "" })
  assert.ok(r.ok && r.value.team_size === null)
})

test("one() accepts an object, a list or nothing", () => {
  assert.deepEqual(one({ a: 1 }), { a: 1 })
  assert.deepEqual(one([{ a: 1 }, { a: 2 }]), { a: 1 })
  assert.equal(one([]), null)
  assert.equal(one(null), null)
  assert.equal(one(undefined), null)
})
