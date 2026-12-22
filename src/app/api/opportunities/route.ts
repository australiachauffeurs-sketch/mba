import { createClient } from "@/lib/supabase/server"
import { NextResponse } from "next/server"

/** Roles that post jobs and internships (faculty post research-assistant roles). */
const POSTER_ROLES = ["alumni", "organisation", "faculty"]
const TYPES = ["internship", "fulltime", "parttime", "contract", "volunteer", "research", "workshop", "other"]
const WORK_MODES = ["on-site", "hybrid", "remote"]

export async function GET() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  const { data, error } = await supabase
    .from("opportunities")
    .select("*, poster:posted_by(full_name, role)")
    .eq("active", true)
    .not("open", "is", false)
    .order("created_at", { ascending: false })
  if (error) {
    console.error("opportunities GET failed", error)
    return NextResponse.json({ error: "Could not load opportunities" }, { status: 500 })
  }
  return NextResponse.json(data || [])
}

const str = (v: unknown, max: number) => (typeof v === "string" && v.trim() ? v.trim().slice(0, max) : null)
const date = (v: unknown) => {
  const s = str(v, 40)
  return s && !Number.isNaN(Date.parse(s)) ? s : null
}

export async function POST(req: Request) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const { data: me } = await supabase.from("profiles").select("role").eq("id", user.id).single()
  if (!POSTER_ROLES.includes(me?.role ?? "")) {
    return NextResponse.json({ error: "Only alumni, faculty and organisations can post opportunities" }, { status: 403 })
  }

  const body = await req.json().catch(() => ({}))
  const title = str(body.title, 200)
  if (!title) return NextResponse.json({ error: "A title is required" }, { status: 400 })
  const type = TYPES.includes(body.type) ? body.type : "other"
  const skills = Array.isArray(body.skills_required)
    ? body.skills_required.filter((s: unknown) => typeof s === "string" && s.trim()).map((s: string) => s.trim().slice(0, 60)).slice(0, 20)
    : []

  // Only these columns can be set by the poster; id, posted_by, created_at and flags are ours.
  const { data, error } = await supabase
    .from("opportunities")
    .insert({
      posted_by: user.id,
      title,
      company: str(body.company, 200),
      type,
      description: str(body.description, 8000),
      location: str(body.location, 200),
      work_mode: WORK_MODES.includes(body.work_mode) ? body.work_mode : null,
      industry: str(body.industry, 100),
      salary_range: str(body.salary_range, 100),
      stipend: str(body.stipend, 100),
      deadline: date(body.deadline),
      start_date: date(body.start_date),
      requirements: str(body.requirements, 4000),
      benefits: str(body.benefits, 4000),
      skills_required: skills,
      active: true,
      open: true,
    })
    .select()
    .single()
  if (error) return NextResponse.json({ error: error.message }, { status: 400 })
  return NextResponse.json(data)
}
