import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { sendEmail, connectionRequestEmail, platformUrl } from "@/lib/email"
import { createServiceClient } from "@/lib/supabase/admin"

const PLATFORM_URL = platformUrl()

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

// GET /api/connections              → all of the user's connections, both directions
// GET /api/connections?incoming=1   → pending requests waiting for the user's answer
export async function GET(req: Request) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const incoming = new URL(req.url).searchParams.get("incoming") === "1"
  let query = supabase
    .from("connections")
    .select("*, requester:requester_id(id, full_name, role, headline), recipient:recipient_id(id, full_name, role, headline)")
    .order("created_at", { ascending: false })
  query = incoming
    ? query.eq("recipient_id", user.id).eq("status", "pending")
    : query.or(`requester_id.eq.${user.id},recipient_id.eq.${user.id}`)

  const { data, error } = await query
  if (error) {
    console.error("connections GET failed", error)
    return NextResponse.json({ error: "Could not load connections" }, { status: 500 })
  }
  return NextResponse.json(data || [])
}

export async function POST(req: Request) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const { recipient_id, message } = await req.json()
  if (typeof recipient_id !== "string" || !UUID_RE.test(recipient_id)) {
    return NextResponse.json({ error: "Invalid recipient" }, { status: 400 })
  }
  if (recipient_id === user.id) {
    return NextResponse.json({ error: "You can't connect with yourself" }, { status: 400 })
  }

  // One connection per pair, whichever side asked first.
  const { data: existing } = await supabase
    .from("connections")
    .select("id, status, requester_id")
    .or(`and(requester_id.eq.${user.id},recipient_id.eq.${recipient_id}),and(requester_id.eq.${recipient_id},recipient_id.eq.${user.id})`)
    .limit(1)
    .maybeSingle()
  if (existing) {
    return NextResponse.json({ error: "A connection with this person already exists", connection: existing }, { status: 409 })
  }

  const { data, error } = await supabase
    .from("connections")
    .insert({ requester_id: user.id, recipient_id, message: typeof message === "string" ? message.slice(0, 1000) : null })
    .select()
    .single()

  if (error) return NextResponse.json({ error: error.message }, { status: 400 })

  // Send email notification (non-blocking)
  const [senderRes, recipientRes] = await Promise.all([
    supabase.from("profiles").select("full_name").eq("id", user.id).single(),
    // Email addresses are private, so look them up with the service client.
    createServiceClient().from("profiles").select("email").eq("id", recipient_id).single(),
  ])
  const senderName = senderRes.data?.full_name ?? "Someone"
  const recipientEmail = recipientRes.data?.email
  if (recipientEmail) {
    const { subject, html } = connectionRequestEmail(senderName, PLATFORM_URL)
    await sendEmail({ to: recipientEmail, subject, html })
  }

  return NextResponse.json(data)
}
