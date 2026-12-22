import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const otherUserId = searchParams.get("with")
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  // ── Thread view ──────────────────────────────────────────────────────────
  if (otherUserId) {
    // The id goes into a filter string, so only accept a real UUID.
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(otherUserId)) {
      return NextResponse.json({ error: "Invalid user id" }, { status: 400 })
    }
    const { data } = await supabase
      .from("messages")
      .select("id, sender_id, recipient_id, content, read, created_at")
      .or(`and(sender_id.eq.${user.id},recipient_id.eq.${otherUserId}),and(sender_id.eq.${otherUserId},recipient_id.eq.${user.id})`)
      .order("created_at", { ascending: true })

    // Mark received messages as read
    await supabase
      .from("messages")
      .update({ read: true })
      .eq("recipient_id", user.id)
      .eq("sender_id", otherUserId)
      .eq("read", false)

    return NextResponse.json(data ?? [])
  }

  // ── Conversation list ─────────────────────────────────────────────────────
  // Fetch all messages involving this user (both sent and received)
  const { data: allMessages } = await supabase
    .from("messages")
    .select("id, sender_id, recipient_id, content, read, created_at, sender:sender_id(id, full_name, role), recipient:recipient_id(id, full_name, role)")
    .or(`sender_id.eq.${user.id},recipient_id.eq.${user.id}`)
    .order("created_at", { ascending: false })

  type Profile = { id: string; full_name: string; role: string }
  type ConvEntry = { partner: Profile; lastMessage: string; lastAt: string; unread: number }

  const map = new Map<string, ConvEntry>()

  for (const m of (allMessages ?? [])) {
    const isSent = m.sender_id === user.id
    const partner = isSent
      ? (Array.isArray(m.recipient) ? m.recipient[0] : m.recipient) as Profile | null
      : (Array.isArray(m.sender) ? m.sender[0] : m.sender) as Profile | null

    if (!partner) continue

    if (!map.has(partner.id)) {
      // First (most recent) message for this partner — set as preview
      map.set(partner.id, {
        partner,
        lastMessage: m.content,
        lastAt: m.created_at,
        unread: !isSent && !m.read ? 1 : 0,
      })
    } else {
      // Older messages — only accumulate unread count
      if (!isSent && !m.read) {
        map.get(partner.id)!.unread++
      }
    }
  }

  const conversations = Array.from(map.values())
    .sort((a, b) => new Date(b.lastAt).getTime() - new Date(a.lastAt).getTime())

  return NextResponse.json(conversations)
}

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
const PER_HOUR = 30
const PER_DAY = 200

/**
 * Whether the two members may message each other: an accepted connection, a mentoring
 * session, or (for organisations) an application, and neither has blocked the other.
 * Uses can_message() from migration 20261222000001; until that runs, checks connections only.
 */
async function mayMessage(supabase: Awaited<ReturnType<typeof createClient>>, sender: string, recipient: string) {
  const rpc = await supabase.rpc("can_message", { sender, recipient })
  if (!rpc.error) return rpc.data === true
  const { data } = await supabase
    .from("connections")
    .select("id")
    .eq("status", "accepted")
    .or(`and(requester_id.eq.${sender},recipient_id.eq.${recipient}),and(requester_id.eq.${recipient},recipient_id.eq.${sender})`)
    .limit(1)
  return (data?.length ?? 0) > 0
}

export async function POST(req: Request) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const { recipient_id, content } = await req.json().catch(() => ({}))
  if (typeof recipient_id !== "string" || !UUID_RE.test(recipient_id) || typeof content !== "string" || !content.trim() || content.length > 5000) {
    return NextResponse.json({ error: "recipient_id and content (up to 5000 characters) are required" }, { status: 400 })
  }
  if (recipient_id === user.id) return NextResponse.json({ error: "You can't message yourself" }, { status: 400 })

  if (!(await mayMessage(supabase, user.id, recipient_id))) {
    return NextResponse.json(
      { error: "You can message people once you're connected. Send a connection request first.", code: "not_connected" },
      { status: 403 },
    )
  }

  // Rate limit: protects members from floods of messages.
  const hourAgo = new Date(Date.now() - 3600_000).toISOString()
  const dayAgo = new Date(Date.now() - 86_400_000).toISOString()
  const [hour, day] = await Promise.all([
    supabase.from("messages").select("id", { count: "exact", head: true }).eq("sender_id", user.id).gte("created_at", hourAgo),
    supabase.from("messages").select("id", { count: "exact", head: true }).eq("sender_id", user.id).gte("created_at", dayAgo),
  ])
  if ((hour.count ?? 0) >= PER_HOUR || (day.count ?? 0) >= PER_DAY) {
    return NextResponse.json({ error: "You're sending messages too quickly. Please wait a while and try again.", code: "rate_limited" }, { status: 429 })
  }

  const { data, error } = await supabase
    .from("messages")
    .insert({ sender_id: user.id, recipient_id, content: content.trim() })
    .select("id, sender_id, recipient_id, content, read, created_at")
    .single()

  if (error) {
    // The database refuses messages to people you can't message (e.g. they blocked you).
    if (error.code === "42501") return NextResponse.json({ error: "You can't message this person.", code: "not_allowed" }, { status: 403 })
    console.error("messages POST failed", error)
    return NextResponse.json({ error: "Couldn't send the message. Please try again." }, { status: 400 })
  }
  return NextResponse.json(data)
}
