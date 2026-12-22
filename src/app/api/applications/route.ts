import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
const APPLICATION_STATUSES = ["applied", "reviewed", "shortlisted", "rejected", "offered"]

export async function GET(req: Request) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const { searchParams } = new URL(req.url)
  const opportunityId = searchParams.get("opportunity_id")

  if (opportunityId) {
    if (!UUID.test(opportunityId)) return NextResponse.json({ error: "Invalid opportunity_id" }, { status: 400 })
    // Poster viewing applicants for their opportunity (row-level security limits this to the poster)
    const { data, error } = await supabase
      .from("applications")
      .select(`
        *,
        applicant:applicant_id(
          id, full_name, role,
          student_profiles(program, specialization, career_goal, skills, gpa)
        )
      `)
      .eq("opportunity_id", opportunityId)
      .order("created_at", { ascending: false })
    if (error) return NextResponse.json({ error: error.message }, { status: 400 })
    return NextResponse.json(data || [])
  }

  // Student viewing their own applications
  const { data, error } = await supabase
    .from("applications")
    .select(`
      *,
      opportunity:opportunity_id(id, title, company, type, location)
    `)
    .eq("applicant_id", user.id)
    .order("created_at", { ascending: false })
  if (error) return NextResponse.json({ error: error.message }, { status: 400 })
  return NextResponse.json(data || [])
}

export async function POST(req: Request) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const body = await req.json().catch(() => ({}))
  const opportunityId = body.opportunity_id
  const coverNote = typeof body.cover_note === "string" ? body.cover_note.slice(0, 5000) : null
  if (typeof opportunityId !== "string" || !UUID.test(opportunityId)) {
    return NextResponse.json({ error: "opportunity_id is required" }, { status: 400 })
  }

  const { data: opp } = await supabase
    .from("opportunities")
    .select("posted_by, active, open, poster:posted_by(role)")
    .eq("id", opportunityId)
    .maybeSingle()
  if (!opp) return NextResponse.json({ error: "Opportunity not found" }, { status: 404 })
  // `active` and `open` are both "still accepting applications" (older screens set one, newer the other).
  if (opp.active === false || opp.open === false) {
    return NextResponse.json({ error: "This opportunity is no longer accepting applications" }, { status: 409 })
  }

  const { data, error } = await supabase
    .from("applications")
    .insert({ opportunity_id: opportunityId, cover_note: coverNote, applicant_id: user.id, status: "applied" })
    .select()
    .single()
  if (error) {
    if (error.code === "23505") return NextResponse.json({ error: "You've already applied" }, { status: 409 })
    return NextResponse.json({ error: error.message }, { status: 400 })
  }

  // Organisations review applications in opportunity_applications; copy it there
  // when the opportunity was posted by an organisation.
  const poster = (Array.isArray(opp?.poster) ? opp?.poster[0] : opp?.poster) as { role?: string } | null
  if (poster?.role === "organisation") {
    const { error: orgError } = await supabase
      .from("opportunity_applications")
      .insert({ opportunity_id: opportunityId, applicant_id: user.id, cover_letter: coverNote })
    if (orgError && orgError.code !== "23505") {
      console.error("applications: copy to opportunity_applications failed", orgError)
    }
  }

  return NextResponse.json(data)
}

export async function PATCH(req: Request) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const { id, status } = await req.json().catch(() => ({}))
  if (typeof id !== "string" || !UUID.test(id) || !APPLICATION_STATUSES.includes(status)) {
    return NextResponse.json({ error: "Valid id and status are required" }, { status: 400 })
  }
  // Row-level security only lets the opportunity's poster update its applications.
  const { data, error } = await supabase
    .from("applications")
    .update({ status })
    .eq("id", id)
    .select()
    .single()
  if (error) return NextResponse.json({ error: error.message }, { status: 400 })
  return NextResponse.json(data)
}
