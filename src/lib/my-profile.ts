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
