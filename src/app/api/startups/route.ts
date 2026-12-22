import { createClient } from "@/lib/supabase/server"
import { NextResponse } from "next/server"
import { cleanStartup, FOUNDER_ROLES } from "@/lib/startups"

export async function GET() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  const { data, error } = await supabase
    .from("startups")
    .select("*, founder:founder_id(id, full_name, role)")
    .order("created_at", { ascending: false })
  if (error) {
    console.error("startups GET failed", error)
    return NextResponse.json({ error: "Could not load startups" }, { status: 500 })
  }
  return NextResponse.json(data || [])
}

export async function POST(req: Request) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const { data: me } = await supabase.from("profiles").select("role").eq("id", user.id).single()
  if (!FOUNDER_ROLES.includes(me?.role ?? "")) {
    return NextResponse.json({ error: "Only students and alumni can list a startup" }, { status: 403 })
  }

  const body = await req.json().catch(() => ({}))
  const clean = cleanStartup(body)
  if (!clean.ok) return NextResponse.json({ error: clean.error }, { status: 400 })

  const { data, error } = await supabase
    .from("startups")
    .insert({ ...clean.value, founder_id: user.id })
    .select("*, founder:founder_id(id, full_name, role)")
    .single()
  if (error) return NextResponse.json({ error: error.message }, { status: 400 })
  return NextResponse.json(data)
}
