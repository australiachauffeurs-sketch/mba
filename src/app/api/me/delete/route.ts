import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { createServiceClient } from "@/lib/supabase/admin"

/**
 * Permanently deletes the signed-in member's account. Deleting the auth user
 * cascades to their profile, role row, connections, messages, applications,
 * startups, posts and notifications. Requires { confirm: "DELETE" }.
 */
export async function POST(req: Request) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const { confirm } = await req.json().catch(() => ({}))
  if (confirm !== "DELETE") return NextResponse.json({ error: 'Type DELETE to confirm' }, { status: 400 })

  const { data: me } = await supabase.from("profiles").select("role").eq("id", user.id).maybeSingle()
  if (me?.role === "admin") return NextResponse.json({ error: "Admin accounts can't be deleted here" }, { status: 403 })

  const { error } = await createServiceClient().auth.admin.deleteUser(user.id)
  if (error) {
    console.error("account delete failed", error)
    return NextResponse.json({ error: "We couldn't delete your account. Please try again or contact us." }, { status: 500 })
  }
  await supabase.auth.signOut().catch(() => {})
  return NextResponse.json({ ok: true })
}
