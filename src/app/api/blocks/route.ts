import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
const NOT_READY = { error: "Blocking isn't switched on yet. An admin needs to run the latest database update." }

/** The ids of people the signed-in member has blocked. */
export async function GET() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  const { data, error } = await supabase.from("blocks").select("blocked_id").eq("blocker_id", user.id)
  if (error) return NextResponse.json([]) // table not created yet: nobody is blocked
  return NextResponse.json((data ?? []).map((b) => b.blocked_id))
}

/** Block someone: they can no longer message you (and you can't message them). */
export async function POST(req: Request) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  const { user_id } = await req.json().catch(() => ({}))
  if (typeof user_id !== "string" || !UUID_RE.test(user_id) || user_id === user.id) {
    return NextResponse.json({ error: "Choose someone to block" }, { status: 400 })
  }
  const { error } = await supabase.from("blocks").upsert({ blocker_id: user.id, blocked_id: user_id }, { onConflict: "blocker_id,blocked_id", ignoreDuplicates: true })
  if (error) {
    console.error("blocks POST failed", error)
    return NextResponse.json(error.code === "42P01" || error.code === "PGRST205" ? NOT_READY : { error: "Couldn't block. Please try again." }, { status: error.code === "42P01" || error.code === "PGRST205" ? 503 : 400 })
  }
  return NextResponse.json({ ok: true })
}

export async function DELETE(req: Request) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  const id = new URL(req.url).searchParams.get("user_id") ?? ""
  if (!UUID_RE.test(id)) return NextResponse.json({ error: "Choose someone to unblock" }, { status: 400 })
  const { error } = await supabase.from("blocks").delete().eq("blocker_id", user.id).eq("blocked_id", id)
  if (error) return NextResponse.json({ error: "Couldn't unblock. Please try again." }, { status: 400 })
  return NextResponse.json({ ok: true })
}
