import "server-only";
import { createServiceClient } from "@/lib/supabase/admin";

const DAILY_LIMITS: Record<string, number> = {
  introduce: 20,
  // Recommendations and roadmaps are cached per user; these only cap repeated regeneration.
  "recommendations": 10,
  "alumni-recommendations": 10,
  "faculty-recommendations": 10,
  "investor-recommendations": 10,
  "career-roadmap": 10,
};

/**
 * Records one AI request for the user and returns false once they have used
 * today's allowance. Backed by the ai_request_log table (created by the
 * 20261220000001 migration); if that table isn't there yet, requests are allowed.
 */
export async function checkAiQuota(userId: string, endpoint: string): Promise<boolean> {
  const limit = DAILY_LIMITS[endpoint] ?? 20;
  const supabase = createServiceClient();
  const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();

  const { count, error } = await supabase
    .from("ai_request_log")
    .select("*", { count: "exact", head: true })
    .eq("user_id", userId)
    .eq("endpoint", endpoint)
    .gte("created_at", since);
  if (error) {
    console.warn("ai-quota: check skipped", error.message);
    return true;
  }
  if ((count ?? 0) >= limit) return false;

  await supabase.from("ai_request_log").insert({ user_id: userId, endpoint });
  return true;
}
