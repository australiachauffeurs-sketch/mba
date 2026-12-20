"use server";

import { createAdminDataClient } from "@/lib/supabase/admin";

// Admin-only data access. Each action checks the admin session, then uses the
// service-role client so counts and exports include every user's rows.

export async function loadReportData() {
  const supabase = await createAdminDataClient();
  const [pRes, cRes, aRes, sRes] = await Promise.all([
    supabase.from("profiles").select("id, full_name, role, created_at").order("created_at", { ascending: false }),
    supabase.from("connections").select("id, status, created_at, requester:requester_id(full_name, role), recipient:recipient_id(full_name, role)").order("created_at", { ascending: false }),
    supabase.from("applications").select("id, status, created_at, applicant:applicant_id(full_name, student_profiles(program)), opportunity:opportunity_id(title, company, type)").order("created_at", { ascending: false }),
    supabase.from("mentor_sessions").select("id, status, topic, created_at, mentor:mentor_id(full_name, alumni_profiles(company)), mentee:mentee_id(full_name, student_profiles(program))").order("created_at", { ascending: false }),
  ]);
  return {
    profiles: pRes.data ?? [],
    connections: cRes.data ?? [],
    applications: aRes.data ?? [],
    sessions: sRes.data ?? [],
  };
}

export interface PlatformSettings {
  min_match_threshold: number;
  max_intros_per_week: number;
  email_notifications: boolean;
  weekly_digest: boolean;
  require_admin_approval: boolean;
  from_name: string;
  reply_to: string;
}

export async function loadSettings(): Promise<Partial<PlatformSettings> | null> {
  const supabase = await createAdminDataClient();
  const { data } = await supabase.from("platform_settings").select("*").eq("id", "global").maybeSingle();
  return data;
}

export async function saveSettings(settings: PlatformSettings): Promise<{ ok: boolean; error?: string }> {
  const supabase = await createAdminDataClient();
  const { error } = await supabase.from("platform_settings").upsert({
    id: "global",
    min_match_threshold: Number(settings.min_match_threshold),
    max_intros_per_week: Number(settings.max_intros_per_week),
    email_notifications: Boolean(settings.email_notifications),
    weekly_digest: Boolean(settings.weekly_digest),
    require_admin_approval: Boolean(settings.require_admin_approval),
    from_name: String(settings.from_name ?? "").slice(0, 100),
    reply_to: String(settings.reply_to ?? "").slice(0, 200),
    updated_at: new Date().toISOString(),
  });
  return error ? { ok: false, error: error.message } : { ok: true };
}
