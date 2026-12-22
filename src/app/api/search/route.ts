import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  // Characters that have meaning in PostgREST filter strings (",", "(", ")", "*", "%", "\")
  // are removed so the search text can't change the filter itself.
  const q = (searchParams.get("q") ?? "").replace(/[,()*%\\:"]/g, " ").replace(/\s+/g, " ").trim().slice(0, 80)
  if (q.length < 2) return NextResponse.json({ people: [], opportunities: [], startups: [] })

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const [peopleRes, oppsRes, startupsRes] = await Promise.all([
    supabase.from("profiles")
      .select("id, full_name, role, alumni_profiles(company, job_title), faculty_profiles(department, designation), student_profiles(program, specialization), investor_profiles(firm, aum_range)")
      .ilike("full_name", `%${q}%`)
      .neq("id", user.id)
      .limit(8),
    supabase.from("opportunities")
      .select("id, title, company, type, location")
      .or(`title.ilike.%${q}%,company.ilike.%${q}%,description.ilike.%${q}%`)
      .eq("active", true).not("open", "is", false)
      .limit(5),
    supabase.from("startups")
      .select("id, name, tagline, sector, stage")
      .or(`name.ilike.%${q}%,tagline.ilike.%${q}%,sector.ilike.%${q}%`)
      .limit(5),
  ])

  for (const [name, res] of [["people", peopleRes], ["opportunities", oppsRes], ["startups", startupsRes]] as const) {
    if (res.error) console.error(`search: ${name} query failed`, res.error.message)
  }

  return NextResponse.json({
    people: peopleRes.data || [],
    opportunities: oppsRes.data || [],
    startups: startupsRes.data || [],
  })
}
