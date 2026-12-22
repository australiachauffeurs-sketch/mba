import { createClient } from "@/lib/supabase/server"
import { NextResponse } from "next/server"
import { cleanStartup } from "@/lib/startups"

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

// Founders edit or remove their own startups. The founder_id filter matches the
// database policy, so someone else's startup is reported as not found.
export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  if (!UUID_RE.test(id)) return NextResponse.json({ error: "Not found" }, { status: 404 })
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const clean = cleanStartup(await req.json().catch(() => ({})), true)
  if (!clean.ok) return NextResponse.json({ error: clean.error }, { status: 400 })
  if (!Object.keys(clean.value).length) return NextResponse.json({ error: "Nothing to update" }, { status: 400 })

  const { data, error } = await supabase
    .from("startups")
    .update(clean.value)
    .eq("id", id)
    .eq("founder_id", user.id)
    .select("*, founder:founder_id(id, full_name, role)")
    .maybeSingle()
  if (error) return NextResponse.json({ error: error.message }, { status: 400 })
  if (!data) return NextResponse.json({ error: "Not found" }, { status: 404 })
  return NextResponse.json(data)
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  if (!UUID_RE.test(id)) return NextResponse.json({ error: "Not found" }, { status: 404 })
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const { data, error } = await supabase.from("startups").delete().eq("id", id).eq("founder_id", user.id).select("id")
  if (error) return NextResponse.json({ error: error.message }, { status: 400 })
  if (!data?.length) return NextResponse.json({ error: "Not found" }, { status: 404 })
  return NextResponse.json({ ok: true })
}
