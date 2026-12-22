"use server";

import { revalidatePath } from "next/cache";
import { createAdminDataClient } from "@/lib/supabase/admin";

// Admin moderation. Every action checks the admin session (createAdminDataClient)
// and then uses the service role, which the database allows to change roles,
// verified badges and suspensions.

type Result = { ok: true; note?: string } | { ok: false; error: string };

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const ROLES = ["student", "alumni", "faculty", "investor", "organisation"] as const;
const ROLE_TABLE: Record<string, string> = {
  student: "student_profiles", alumni: "alumni_profiles", faculty: "faculty_profiles",
  investor: "investor_profiles", organisation: "organisation_profiles",
};
const VERIFIABLE = ["faculty", "investor", "organisation"];

const missingColumn = (e: { code?: string } | null) => e?.code === "42703" || e?.code === "PGRST204";
const NEEDS_MIGRATION = "Run migration 20261222000001_hardening.sql in Supabase first.";

/** Looks up a member by profile id and returns their auth user id. */
async function target(id: string) {
  if (!UUID_RE.test(id)) throw new Error("Invalid member id");
  const supabase = await createAdminDataClient();
  const { data, error } = await supabase.from("profiles").select("id, user_id, role, full_name").eq("id", id).maybeSingle();
  if (error || !data) throw new Error("Member not found");
  if (data.role === "admin") throw new Error("Admin accounts can't be changed here");
  return { supabase, member: data as { id: string; user_id: string; role: string; full_name: string } };
}

async function run(fn: () => Promise<Result>): Promise<Result> {
  try {
    const r = await fn();
    revalidatePath("/admin/users");
    revalidatePath("/admin/moderation");
    return r;
  } catch (e) {
    return { ok: false, error: (e as Error).message || "Something went wrong" };
  }
}

/** Suspend: the member is signed out and can't sign in until unsuspended. */
export async function setSuspended(id: string, suspend: boolean): Promise<Result> {
  return run(async () => {
    const { supabase, member } = await target(id);
    const { error } = await supabase.auth.admin.updateUserById(member.user_id, { ban_duration: suspend ? "876000h" : "none" });
    if (error) return { ok: false, error: error.message };
    const { error: e2 } = await supabase.from("profiles").update({ suspended_at: suspend ? new Date().toISOString() : null }).eq("id", id);
    if (e2 && !missingColumn(e2)) return { ok: false, error: e2.message };
    return { ok: true, note: e2 ? `Sign-in ${suspend ? "blocked" : "restored"}. ${NEEDS_MIGRATION} to show the status here.` : undefined };
  });
}

/** Permanently deletes the account and everything linked to it. */
export async function deleteMember(id: string, confirmName: string): Promise<Result> {
  return run(async () => {
    const { supabase, member } = await target(id);
    if (confirmName.trim() !== (member.full_name ?? "").trim()) return { ok: false, error: "Type the member's full name to confirm" };
    // Deleting the auth user cascades to the profile, role row, connections, messages and applications.
    const { error } = await supabase.auth.admin.deleteUser(member.user_id);
    if (error) return { ok: false, error: error.message };
    return { ok: true };
  });
}

/** Corrects a member's role (e.g. someone who signed up as the wrong type). */
export async function changeRole(id: string, role: string): Promise<Result> {
  return run(async () => {
    if (!(ROLES as readonly string[]).includes(role)) return { ok: false, error: "Unknown role" };
    const { supabase, member } = await target(id);
    if (member.role === role) return { ok: true };
    // Make sure the new role's profile row exists, so their dashboard works.
    const { error: e1 } = await supabase.from(ROLE_TABLE[role]).upsert({ profile_id: id }, { onConflict: "profile_id", ignoreDuplicates: true });
    if (e1) return { ok: false, error: e1.message };
    const { error } = await supabase.from("profiles").update({ role }).eq("id", id);
    if (error) return { ok: false, error: error.message };
    await supabase.auth.admin.updateUserById(member.user_id, { user_metadata: { role } });
    return { ok: true, note: "Their old role's details are kept in case you change it back." };
  });
}

/** Adds or removes the Verified badge (faculty, investors, organisations). */
export async function setVerified(id: string, verified: boolean): Promise<Result> {
  return run(async () => {
    const { supabase, member } = await target(id);
    if (!VERIFIABLE.includes(member.role)) return { ok: false, error: "Only faculty, investors and organisations can be verified" };
    const table = ROLE_TABLE[member.role];
    const { data, error } = await supabase.from(table).update({ verified }).eq("profile_id", id).select("profile_id");
    if (missingColumn(error)) return { ok: false, error: NEEDS_MIGRATION };
    if (error) return { ok: false, error: error.message };
    if (!data?.length) {
      const { error: e2 } = await supabase.from(table).insert({ profile_id: id, verified });
      if (e2) return { ok: false, error: e2.message };
    }
    return { ok: true };
  });
}

/** Closes a report, optionally deleting the reported message. */
export async function resolveReport(reportId: string, outcome: "resolved" | "dismissed", deleteMessage = false, note = ""): Promise<Result> {
  return run(async () => {
    if (!UUID_RE.test(reportId)) return { ok: false, error: "Invalid report" };
    const supabase = await createAdminDataClient();
    const { data: report, error } = await supabase.from("reports").select("id, message_id").eq("id", reportId).maybeSingle();
    if (error || !report) return { ok: false, error: "Report not found" };
    if (deleteMessage && report.message_id) {
      const { error: e2 } = await supabase.from("messages").delete().eq("id", report.message_id);
      if (e2) return { ok: false, error: e2.message };
    }
    const { error: e3 } = await supabase.from("reports")
      .update({ status: outcome, admin_note: note.slice(0, 2000) || null, resolved_at: new Date().toISOString() })
      .eq("id", reportId);
    if (e3) return { ok: false, error: e3.message };
    return { ok: true };
  });
}
