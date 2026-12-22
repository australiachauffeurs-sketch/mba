import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

/** Report a member (and optionally one of their messages) to the admins. */
export async function POST(req: Request) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const body = await req.json().catch(() => ({}))
  const reportedId = body.reported_id
  const messageId = body.message_id
  const reason = typeof body.reason === "string" ? body.reason.trim().slice(0, 2000) : ""
  if (typeof reportedId !== "string" || !UUID_RE.test(reportedId) || reportedId === user.id) {
    return NextResponse.json({ error: "Choose who to report" }, { status: 400 })
  }
  if (messageId !== undefined && (typeof messageId !== "string" || !UUID_RE.test(messageId))) {
    return NextResponse.json({ error: "Invalid message" }, { status: 400 })
  }
  if (!reason) return NextResponse.json({ error: "Tell us what happened" }, { status: 400 })

  // At most 10 reports a day per member, to keep the queue useful.
  const dayAgo = new Date(Date.now() - 86_400_000).toISOString()
  const { count } = await supabase.from("reports").select("id", { count: "exact", head: true }).eq("reporter_id", user.id).gte("created_at", dayAgo)
  if ((count ?? 0) >= 10) return NextResponse.json({ error: "You've sent a lot of reports today. Please try again tomorrow." }, { status: 429 })

  const { error } = await supabase.from("reports").insert({ reporter_id: user.id, reported_id: reportedId, message_id: messageId ?? null, reason })
  if (error) {
    console.error("reports POST failed", error)
    const notReady = error.code === "42P01" || error.code === "PGRST205"
    return NextResponse.json({ error: notReady ? "Reporting isn't switched on yet. An admin needs to run the latest database update." : "Couldn't send the report. Please try again." }, { status: notReady ? 503 : 400 })
  }
  return NextResponse.json({ ok: true })
}
