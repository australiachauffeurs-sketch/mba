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
