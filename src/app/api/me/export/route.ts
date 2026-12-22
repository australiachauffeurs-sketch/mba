import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { createServiceClient } from "@/lib/supabase/admin"

// Everything UniConnect stores about the signed-in member, as a JSON download.
// Read with the service role (so hidden columns like GPA are included), always
// filtered to this member's own id.
export async function GET() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const db = createServiceClient()
  const id = user.id
  const either = (a: string, b: string) => `${a}.eq.${id},${b}.eq.${id}`

  const queries = {
    profile: db.from("profiles").select("*").eq("id", id).maybeSingle(),
    student_profile: db.from("student_profiles").select("*").eq("profile_id", id).maybeSingle(),
    alumni_profile: db.from("alumni_profiles").select("*").eq("profile_id", id).maybeSingle(),
    faculty_profile: db.from("faculty_profiles").select("*").eq("profile_id", id).maybeSingle(),
    investor_profile: db.from("investor_profiles").select("*").eq("profile_id", id).maybeSingle(),
    organisation_profile: db.from("organisation_profiles").select("*").eq("profile_id", id).maybeSingle(),
    connections: db.from("connections").select("*").or(either("requester_id", "recipient_id")),
    messages: db.from("messages").select("*").or(either("sender_id", "recipient_id")).order("created_at"),
    applications: db.from("applications").select("*").eq("applicant_id", id),
    organisation_applications: db.from("opportunity_applications").select("*").or(either("applicant_id", "organisation_id")),
    opportunities_posted: db.from("opportunities").select("*").eq("posted_by", id),
    events_organised: db.from("events").select("*").or(either("organizer_id", "organiser_id")),
    startups: db.from("startups").select("*").eq("founder_id", id),
    mentor_sessions: db.from("mentor_sessions").select("*").or(either("mentor_id", "mentee_id")),
    notifications: db.from("notifications").select("*").eq("user_id", id),
    career_gps_updates: db.from("career_gps_updates").select("*").eq("student_id", id),
    blocks: db.from("blocks").select("*").eq("blocker_id", id),
    reports_filed: db.from("reports").select("id, reported_id, reason, status, created_at").eq("reporter_id", id),
  }

  const entries = await Promise.all(Object.entries(queries).map(async ([k, q]) => {
    const { data, error } = await q
    // A table that doesn't exist yet (pending migration) is simply left out.
    return [k, error ? null : data] as const
  }))
  const out: Record<string, unknown> = {
    exported_at: new Date().toISOString(),
    account: { id: user.id, email: user.email, created_at: user.created_at, last_sign_in_at: user.last_sign_in_at },
  }
  for (const [k, v] of entries) if (v !== null && !(Array.isArray(v) && v.length === 0)) out[k] = v

  return new NextResponse(JSON.stringify(out, null, 2), {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": `attachment; filename="uniconnect-data-${new Date().toISOString().slice(0, 10)}.json"`,
      "Cache-Control": "no-store",
    },
  })
}
