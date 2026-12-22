import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { EVENT_TYPES, eventCategory } from "@/lib/event-types"

export async function GET() {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from("events")
    .select("*, organizer:organizer_id(full_name, role)")
    .eq("active", true)
    .order("event_date", { ascending: true })
  if (error) {
    console.error("events GET failed", error)
    return NextResponse.json({ error: "Could not load events" }, { status: 500 })
  }
  // Older rows keep their category in `type`, newer ones in `event_type`: resolve once here.
  return NextResponse.json((data || []).map((e) => ({ ...e, category: eventCategory(e) })))
}

const str = (v: unknown, max: number) => (typeof v === "string" && v.trim() ? v.trim().slice(0, max) : null)

// Only organisations post events (the organisation dashboard writes to the table directly;
// this endpoint exists for API clients and follows the same rule).
export async function POST(req: Request) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const { data: me } = await supabase.from("profiles").select("role").eq("id", user.id).single()
  if (me?.role !== "organisation") {
    return NextResponse.json({ error: "Only organisations can post events" }, { status: 403 })
  }

  const body = await req.json().catch(() => ({}))
  const title = str(body.title, 200)
  const date = str(body.date ?? body.event_date, 40)
  if (!title || !date || Number.isNaN(Date.parse(date))) {
    return NextResponse.json({ error: "title and a valid date are required" }, { status: 400 })
  }
  const type = EVENT_TYPES.some((t) => t.value === body.event_type) ? body.event_type : "other"

  const { data, error } = await supabase
    .from("events")
    .insert({
      organiser_id: user.id,
      title,
      description: str(body.description, 5000),
      event_type: type,
      date: new Date(date).toISOString(),
      location: str(body.location, 300),
      is_virtual: body.is_virtual === true,
      virtual_link: str(body.virtual_link, 500),
    })
    .select()
    .single()
  if (error) return NextResponse.json({ error: error.message }, { status: 400 })
  return NextResponse.json(data)
}
