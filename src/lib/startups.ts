// Validation shared by the startup endpoints. Only these columns can be written by members.

export const STARTUP_STAGES = ["idea", "pre-seed", "seed", "series-a", "series-b", "growth", "acquired"] as const

export const STAGE_LABELS: Record<string, string> = {
  idea: "Idea", "pre-seed": "Pre-seed", seed: "Seed", "series-a": "Series A", "series-b": "Series B", growth: "Growth", acquired: "Acquired",
}

/** Roles that can list a startup they are founding. */
export const FOUNDER_ROLES = ["student", "alumni"]

type Clean = { ok: true; value: Record<string, unknown> } | { ok: false; error: string }

const str = (v: unknown, max: number) => (typeof v === "string" && v.trim() ? v.trim().slice(0, max) : null)

export function cleanStartup(body: Record<string, unknown>, partial = false): Clean {
  const out: Record<string, unknown> = {}
  const has = (k: string) => Object.prototype.hasOwnProperty.call(body, k)

  if (!partial || has("name")) {
    const name = str(body.name, 120)
    if (!name) return { ok: false, error: "Give your startup or idea a name" }
    out.name = name
  }
  if (has("tagline")) out.tagline = str(body.tagline, 200)
  if (has("description")) out.description = str(body.description, 4000)
  if (has("sector")) out.sector = str(body.sector, 80)
  if (has("funding_target")) out.funding_target = str(body.funding_target, 80)
  if (has("stage") || !partial) {
    const stage = str(body.stage, 20) ?? "idea"
    if (!(STARTUP_STAGES as readonly string[]).includes(stage)) return { ok: false, error: "Unknown stage" }
    out.stage = stage
  }
  if (has("website")) {
    const w = str(body.website, 300)
    if (w && !/^https?:\/\/[^\s]+$/i.test(w)) return { ok: false, error: "Website must start with http:// or https://" }
    out.website = w
  }
  if (has("raising")) out.raising = body.raising === true
  if (has("hiring")) out.hiring = body.hiring === true
  for (const k of ["team_size", "founded_year"] as const) {
    if (!has(k)) continue
    const n = body[k] === null || body[k] === "" ? null : Number(body[k])
    if (n !== null && (!Number.isInteger(n) || n < 0 || n > (k === "team_size" ? 100000 : 2100))) return { ok: false, error: `Invalid ${k.replace("_", " ")}` }
    out[k] = n
  }
  return { ok: true, value: out }
}
