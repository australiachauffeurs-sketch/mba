import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import OpenAI from "openai"
import { checkAiQuota } from "@/lib/ai-quota"
import { aiConfigured } from "@/lib/advisor"

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

type ProfileRow = {
  full_name: string | null
  role: string | null
  headline: string | null
  bio: string | null
  alumni_profiles: { company?: string | null; job_title?: string | null; industry?: string | null; expertise_areas?: string[] | null } | null
  student_profiles: { program?: string | null; career_goal?: string | null; skills?: string[] | null } | null
  faculty_profiles: { department?: string | null; research_areas?: string[] | null } | null
  investor_profiles: { firm?: string | null; industries?: string[] | null } | null
}

// Public profile fields only.
const PROFILE_SELECT =
  "full_name, role, headline, bio, alumni_profiles(company, job_title, industry, expertise_areas), student_profiles(program, career_goal, skills), faculty_profiles(department, research_areas), investor_profiles(firm, industries)"

const one = <T,>(v: T | T[] | null | undefined): T | null => (Array.isArray(v) ? v[0] ?? null : v ?? null)

function describe(p: ProfileRow): string {
  const parts: string[] = [`${p.full_name ?? "Unknown"} (${p.role ?? "member"})`]
  const a = one(p.alumni_profiles), s = one(p.student_profiles), f = one(p.faculty_profiles), i = one(p.investor_profiles)
  if (p.headline) parts.push(p.headline)
  if (a) parts.push([a.job_title, a.company].filter(Boolean).join(" at "), a.industry ?? "", a.expertise_areas?.length ? `expertise: ${a.expertise_areas.join(", ")}` : "")
  if (s) parts.push(s.program ?? "", s.career_goal ? `career goal: ${s.career_goal.replace(/_/g, " ")}` : "", s.skills?.length ? `skills: ${s.skills.join(", ")}` : "")
  if (f) parts.push(f.department ? `${f.department} faculty` : "", f.research_areas?.length ? `researches: ${f.research_areas.join(", ")}` : "")
  if (i) parts.push(i.firm ? `investor at ${i.firm}` : "investor", i.industries?.length ? `invests in: ${i.industries.join(", ")}` : "")
  if (p.bio) parts.push(`bio: ${p.bio.slice(0, 300)}`)
  return parts.filter(Boolean).join("; ")
}

/**
 * Drafts an introduction with AI.
 * - `{ target_id, context? }`: a short first message from the signed-in member to someone
 *   they want to connect with (used by the Connect dialog).
 * - `{ person_a_id, person_b_id, context? }`: an email introducing two other members.
 */
export async function POST(req: Request) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const body = await req.json().catch(() => ({}))
  const context = typeof body.context === "string" ? body.context.slice(0, 1000) : ""
  const direct = typeof body.target_id === "string"
  const ids: string[] = direct ? [user.id, body.target_id] : [body.person_a_id, body.person_b_id]
  if (!ids.every((id) => typeof id === "string" && UUID_RE.test(id)) || ids[0] === ids[1]) {
    return NextResponse.json({ error: "Choose a valid member" }, { status: 400 })
  }

  const [aRes, bRes, meRes] = await Promise.all([
    supabase.from("profiles").select(PROFILE_SELECT).eq("id", ids[0]).maybeSingle(),
    supabase.from("profiles").select(PROFILE_SELECT).eq("id", ids[1]).maybeSingle(),
    supabase.from("profiles").select("full_name").eq("id", user.id).maybeSingle(),
  ])
  const a = aRes.data as ProfileRow | null
  const b = bRes.data as ProfileRow | null
  if (!a || !b) return NextResponse.json({ error: "Member not found" }, { status: 404 })

  const apiKey = aiConfigured()
  if (!apiKey) {
    console.error("introduce: OPENAI_API_KEY is not configured")
    return NextResponse.json({ error: "AI drafting isn't available right now. You can still write your own message." }, { status: 503 })
  }
  if (!(await checkAiQuota(user.id, "introduce"))) {
    return NextResponse.json({ error: "You've reached today's limit for AI drafts. Try again tomorrow." }, { status: 429 })
  }

  const system = direct
    ? "You write short, warm, specific connection requests for a university network. Write in the first person as the sender, to the recipient. 60 to 110 words, plain text, no subject line, no placeholders in brackets. Mention one or two concrete things the sender and recipient have in common or why the recipient's experience is relevant, using only facts given. End with a small, specific ask (for example a 20-minute chat). Sign off with the sender's first name."
    : "You write warm, specific introduction emails for a university network. Under 150 words, three short paragraphs: who each person is, why they should talk, and a suggested next step. Use only facts given; no placeholders in brackets. Sign off as the introducer."
  const user_msg = direct
    ? `Sender: ${describe(a)}\nRecipient: ${describe(b)}\nWhat the sender wants: ${context || "to connect and learn from the recipient"}`
    : `Person A: ${describe(a)}\nPerson B: ${describe(b)}\nIntroduced by: ${meRes.data?.full_name ?? "a mutual connection"}\nContext: ${context || "general networking"}`

  try {
    const openai = new OpenAI({ apiKey })
    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      temperature: 0.6,
      max_tokens: 350,
      messages: [{ role: "system", content: system }, { role: "user", content: user_msg }],
    })
    const draft = (completion.choices[0]?.message?.content || "").trim()
    if (!draft) throw new Error("empty draft")
    return NextResponse.json({ draft, isAIGenerated: true })
  } catch (err) {
    console.error("introduce failed:", err)
    return NextResponse.json({ error: "We couldn't draft a message just now. Try again, or write your own." }, { status: 503 })
  }
}
