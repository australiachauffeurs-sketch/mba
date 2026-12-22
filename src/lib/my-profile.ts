import type { SupabaseClient } from "@supabase/supabase-js";

/**
 * Loads the signed-in user's own profile row, including private columns
 * (email, phone, date of birth, gender, nationality).
 *
 * Other members can't read those columns, so the owner reads them through the
 * get_my_profile() database function. Until that function exists (migration
 * 20261220000001), this falls back to a plain select.
 */
export async function loadMyProfile(supabase: SupabaseClient, userId: string) {
  const viaRpc = await supabase.rpc("get_my_profile").maybeSingle();
  if (!viaRpc.error) return viaRpc as { data: Record<string, any> | null; error: null }; // eslint-disable-line @typescript-eslint/no-explicit-any
  return supabase.from("profiles").select("*").eq("id", userId).maybeSingle();
}

type RoleTable = "student_profiles" | "alumni_profiles" | "faculty_profiles" | "investor_profiles" | "organisation_profiles";

/**
 * Loads the signed-in user's own role row (student_profiles etc.), including the
 * columns other members can't read (GPA, roll number, AI results). Uses the
 * get_my_role_profile() function from migration 20261222000001 and falls back
 * to a plain select until that migration has been run.
 */
export async function loadMyRoleProfile(supabase: SupabaseClient, table: RoleTable, userId: string) {
  const viaRpc = await supabase.rpc("get_my_role_profile");
  if (!viaRpc.error) return { data: (viaRpc.data ?? null) as Record<string, any> | null, error: null }; // eslint-disable-line @typescript-eslint/no-explicit-any
  return supabase.from(table).select("*").eq("profile_id", userId).maybeSingle();
}
