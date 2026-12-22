import "server-only";
import { createServiceClient } from "@/lib/supabase/admin";
import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { checkAiQuota } from "@/lib/ai-quota";
import { aiConfigured, generateAdvice, loadCandidates, usableCache, type ViewerRole } from "@/lib/advisor";

type Row = Record<string, unknown>;

/**
 * Shared GET handler for the four AI advisors. Serves the cached result when it is
 * recent; `?refresh=1` regenerates. Failures return an error the page shows with a
 * retry button, never made-up fallback content.
 */
export async function advisorGet(req: Request, cfg: {
  viewer: ViewerRole;
  table: "student_profiles" | "alumni_profiles" | "faculty_profiles" | "investor_profiles";
  select: string;
  quotaKey: string;
  /** Builds the member's own profile text; returns null when a required field is missing. */
  context: (profile: Row, roleRow: Row) => string | null;
  missingMessage?: string;
}) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const [{ data: profile }, { data: roleRow }] = await Promise.all([
    supabase.from("profiles").select("full_name, role, headline, bio").eq("id", user.id).single(),
    // Own row only. Saved AI results are hidden from other members, so read them with the service role.
    createServiceClient().from(cfg.table).select(`${cfg.select}, ai_recommendations`).eq("profile_id", user.id).maybeSingle(),
  ]);
  if (profile?.role !== cfg.viewer) {
    return NextResponse.json({ error: "wrong_role", message: "This advisor is for another kind of member." }, { status: 403 });
  }

  const viewerContext = cfg.context(profile as Row, (roleRow ?? {}) as Row);
  if (!viewerContext) {
    return NextResponse.json({ error: "incomplete_profile", message: cfg.missingMessage ?? "Complete your profile first." }, { status: 200 });
  }

  const refresh = new URL(req.url).searchParams.get("refresh") === "1";
  const cached = usableCache((roleRow as Row | null)?.ai_recommendations);
  if (cached && !refresh) return NextResponse.json(cached);

  const apiKey = aiConfigured();
  if (!apiKey) {
    console.error("advisor: OPENAI_API_KEY is not configured");
    return NextResponse.json({ error: "ai_unavailable", message: "The AI advisor isn't available right now." }, { status: 503 });
  }
  if (!(await checkAiQuota(user.id, cfg.quotaKey))) {
    return NextResponse.json({ error: "rate_limited", message: "You've reached today's limit for new recommendations. Try again tomorrow." }, { status: 429 });
  }

  try {
    const candidates = await loadCandidates(supabase, user.id, cfg.viewer);
    const result = await generateAdvice({ apiKey, viewer: cfg.viewer, viewerContext, candidates });
    const { error } = await supabase.from(cfg.table)
      .update({ ai_recommendations: result, ai_recommendations_at: result.generatedAt })
      .eq("profile_id", user.id);
    if (error) console.error("advisor: saving result failed", error.message);
    return NextResponse.json(result);
  } catch (err) {
    console.error(`advisor (${cfg.viewer}) failed:`, err);
    return NextResponse.json({ error: "ai_failed", message: "We couldn't generate recommendations just now." }, { status: 503 });
  }
}

export const field = (v: unknown) => (typeof v === "string" && v.trim() ? v.trim() : "Not specified");
export const fields = (v: unknown) => (Array.isArray(v) && v.length ? v.join(", ") : "Not specified");
