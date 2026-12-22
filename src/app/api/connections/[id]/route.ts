import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { sendEmail, connectionAcceptedEmail, platformUrl } from "@/lib/email"
import { createServiceClient } from "@/lib/supabase/admin"

const PLATFORM_URL = platformUrl()

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const { id } = await params
  const { status } = await req.json()

  if (!["accepted", "declined"].includes(status)) {
    return NextResponse.json({ error: "Invalid status" }, { status: 400 })
  }

  // Only the recipient can answer, and only while the request is still pending.
  const { data: existing } = await supabase
    .from("connections")
    .select("requester_id, status")
    .eq("id", id)
    .eq("recipient_id", user.id)
    .maybeSingle()
  if (!existing) return NextResponse.json({ error: "Request not found" }, { status: 404 })
  if (existing.status !== "pending") {
    return NextResponse.json({ error: `This request was already ${existing.status}` }, { status: 409 })
  }

  const { data, error } = await supabase
    .from("connections")
    .update({ status })
    .eq("id", id)
    .eq("recipient_id", user.id)
    .eq("status", "pending")
    .select()
    .single()

  if (error) return NextResponse.json({ error: error.message }, { status: 400 })

  // Email the requester when their request is accepted
  if (status === "accepted") {
    const [acceptorRes, requesterRes] = await Promise.all([
      supabase.from("profiles").select("full_name").eq("id", user.id).single(),
        // Email addresses are private, so look them up with the service client.
      createServiceClient().from("profiles").select("email, role").eq("id", existing.requester_id).single(),
    ])
    const acceptorName = acceptorRes.data?.full_name ?? "Someone"
    const requesterEmail = requesterRes.data?.email
    if (requesterEmail) {
      const { subject, html } = connectionAcceptedEmail(acceptorName, PLATFORM_URL, requesterRes.data?.role === "admin" ? "student" : requesterRes.data?.role)
      await sendEmail({ to: requesterEmail, subject, html })
    }
  }

  return NextResponse.json(data)
}
