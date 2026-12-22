import "server-only";
import OpenAI from "openai";
import type { SupabaseClient } from "@supabase/supabase-js";

// The AI advisors recommend only real things on the platform: members, open roles,
// upcoming events and startups. The model sees a numbered list of them and must pick
// by reference; names and details shown to the member come from the database, never
// from the model, so nothing can be made up. The model may add a few clearly labelled
// general next steps that point at nothing.

import type { AdvisorCategory, AdvisorItem, AdvisorResult, CandidateKind, ViewerRole } from "@/lib/advisor-types";
export type { AdvisorCategory, AdvisorItem, AdvisorResult, CandidateKind, ViewerRole };

/** Cached results older than this, or from the old generic format, are regenerated. */
const MAX_AGE_MS = 3 * 24 * 60 * 60 * 1000;

export function usableCache(cached: unknown): AdvisorResult | null {
  const c = cached as Partial<AdvisorResult> | null;
  if (!c || c.version !== 2 || !c.generatedAt) return null;
  if (Date.now() - new Date(c.generatedAt).getTime() > MAX_AGE_MS) return null;
  return c as AdvisorResult;
}

export function aiConfigured(): string | null {
  const key = process.env.OPENAI_API_KEY;
  return key && key.startsWith("sk-") && key.length > 20 ? key : null;
}

type Candidate = { ref: string; kind: CandidateKind; id: string; role?: string; name: string; summary: string; tags: string[]; href?: string; hrefLabel?: string };

const list = (v: unknown) => (Array.isArray(v) ? v.filter((x) => typeof x === "string" && x) : []) as string[];
const join = (...parts: unknown[]) => parts.filter((x) => typeof x === "string" && x).join(" · ");
/** First row of an embedded relation (PostgREST returns an object or a one-item array). */
const rec = (v: unknown): Record<string, unknown> => ((Array.isArray(v) ? v[0] : v) ?? {}) as Record<string, unknown>;
const one = <T,>(v: T | T[] | null | undefined): T | null => (Array.isArray(v) ? v[0] ?? null : v ?? null);

const PER_GROUP = 25;

/** Which groups each kind of member is shown, in priority order. */
const GROUPS: Record<ViewerRole, ("alumni" | "faculty" | "investor" | "student" | "jobs" | "events" | "startups")[]> = {
  student: ["alumni", "faculty", "investor", "student", "jobs", "events", "startups"],
  alumni: ["student", "startups", "faculty", "alumni", "events"],
  faculty: ["student", "faculty", "alumni", "investor", "events"],
  investor: ["startups", "student", "alumni", "faculty", "investor"],
};

const LINKS: Record<ViewerRole, Partial<Record<"jobs" | "events" | "startups", [string, string]>>> = {
  student: { jobs: ["/student/opportunities", "View role"], events: ["/student/events", "View event"], startups: ["/student/cofounders", "See startups"] },
  alumni: { startups: ["/alumni/startups", "See startups"] },
  faculty: {},
  investor: { startups: ["/investor/dealflow", "Open deal flow"] },
};

export async function loadCandidates(supabase: SupabaseClient, viewerId: string, viewer: ViewerRole): Promise<Candidate[]> {
  const groups = GROUPS[viewer];
  const out: Candidate[] = [];
  const add = (c: Omit<Candidate, "ref">) => out.push({ ...c, ref: `R${out.length + 1}` });
  const nowIso = new Date().toISOString();

  // Only public profile fields are read: no email, phone, GPA or AI data.
  const people = async (role: string, extra: string) => {
    const { data, error } = await supabase
      .from("profiles")
      .select(`id, full_name, role, headline, bio, ${extra}`)
      .eq("role", role)
      .neq("id", viewerId)
      .not("full_name", "is", null)
      .order("updated_at", { ascending: false, nullsFirst: false })
      .limit(PER_GROUP);
    if (error) console.error(`advisor: loading ${role}s failed`, error.message);
    return (data ?? []) as unknown as Record<string, unknown>[];
  };

  const results = await Promise.all(groups.map(async (g) => {
    switch (g) {
      case "alumni":
        return { g, rows: await people("alumni", "alumni_profiles(company, job_title, industry, expertise_areas, open_to_mentor, graduation_year)") };
      case "faculty":
        return { g, rows: await people("faculty", "faculty_profiles(department, designation, research_areas, open_to_collaborate, open_to_collaboration)") };
      case "investor":
        return { g, rows: await people("investor", "investor_profiles(firm, industries, stage_focus)") };
      case "student":
        return { g, rows: await people("student", "student_profiles(program, specialization, career_goal, skills, startup_interest)") };
      case "jobs": {
        const { data } = await supabase.from("opportunities")
          .select("id, title, company, type, location, work_mode, skills_required, deadline")
          .eq("active", true).not("open", "is", false)
          .order("created_at", { ascending: false }).limit(PER_GROUP);
        return { g, rows: (data ?? []) as Record<string, unknown>[] };
      }
      case "events": {
        const { data } = await supabase.from("events")
          .select("id, title, event_type, type, event_date, location, is_virtual")
          .eq("active", true).or(`event_date.is.null,event_date.gte.${nowIso}`)
          .order("event_date", { ascending: true }).limit(PER_GROUP);
        return { g, rows: (data ?? []) as Record<string, unknown>[] };
      }
      case "startups": {
        const { data } = await supabase.from("startups")
          .select("id, name, tagline, sector, stage, raising, hiring, founder_id, founder:founder_id(full_name)")
          .neq("founder_id", viewerId)
          .order("created_at", { ascending: false }).limit(PER_GROUP);
        return { g, rows: (data ?? []) as Record<string, unknown>[] };
      }
    }
  }));

  for (const { g, rows } of results) {
    for (const r of rows) {
      const s = (k: string) => (typeof r[k] === "string" ? (r[k] as string) : null);
      if (g === "alumni") {
        const a = rec(r.alumni_profiles);
        add({ kind: "person", id: s("id")!, role: "alumni", name: s("full_name")!,
          summary: join("Alumni", a.job_title && a.company ? `${a.job_title} at ${a.company}` : (a.job_title as string) || (a.company as string), a.industry as string, list(a.expertise_areas).length && `expertise: ${list(a.expertise_areas).join(", ")}`, a.open_to_mentor ? "open to mentoring" : null, s("headline")),
          tags: [a.industry as string, ...list(a.expertise_areas)].filter(Boolean).slice(0, 3) as string[] });
      } else if (g === "faculty") {
        const f = rec(r.faculty_profiles);
        add({ kind: "person", id: s("id")!, role: "faculty", name: s("full_name")!,
          summary: join("Faculty", f.designation as string, f.department as string, list(f.research_areas).length && `researches: ${list(f.research_areas).join(", ")}`, (f.open_to_collaborate || f.open_to_collaboration) ? "open to collaboration" : null),
          tags: list(f.research_areas).slice(0, 3) });
      } else if (g === "investor") {
        const i = rec(r.investor_profiles);
        add({ kind: "person", id: s("id")!, role: "investor", name: s("full_name")!,
          summary: join("Investor", i.firm as string, list(i.industries).length && `sectors: ${list(i.industries).join(", ")}`, list(i.stage_focus).length && `stages: ${list(i.stage_focus).join(", ")}`),
          tags: list(i.industries).slice(0, 3) });
      } else if (g === "student") {
        const st = rec(r.student_profiles);
        add({ kind: "person", id: s("id")!, role: "student", name: s("full_name")!,
          summary: join("Student", st.program as string, st.specialization as string, st.career_goal && `goal: ${String(st.career_goal).replace(/_/g, " ")}`, list(st.skills).length && `skills: ${list(st.skills).join(", ")}`, st.startup_interest ? "interested in startups" : null, s("headline")),
          tags: list(st.skills).slice(0, 3) });
      } else if (g === "jobs") {
        const [href, hrefLabel] = LINKS[viewer].jobs ?? [];
        add({ kind: "job", id: s("id")!, name: `${s("title")}${s("company") ? ` at ${s("company")}` : ""}`,
          summary: join("Role", s("type"), s("work_mode"), s("location"), list(r.skills_required).length && `skills: ${list(r.skills_required).join(", ")}`, s("deadline") && `apply by ${s("deadline")!.slice(0, 10)}`),
          tags: [s("type"), ...list(r.skills_required)].filter(Boolean).slice(0, 3) as string[], href, hrefLabel });
      } else if (g === "events") {
        const [href, hrefLabel] = LINKS[viewer].events ?? [];
        add({ kind: "event", id: s("id")!, name: s("title")!,
          summary: join("Event", s("event_type") || s("type"), s("event_date") && s("event_date")!.slice(0, 10), r.is_virtual ? "online" : s("location")),
          tags: [s("event_type") || s("type")].filter(Boolean) as string[], href, hrefLabel });
      } else if (g === "startups") {
        const [href, hrefLabel] = LINKS[viewer].startups ?? [];
        const founder = one(r.founder as { full_name?: string } | null);
        add({ kind: "startup", id: s("id")!, name: s("name")!,
          summary: join("Startup", s("tagline"), s("sector"), s("stage"), r.raising ? "raising" : null, r.hiring ? "hiring" : null, founder?.full_name && `founder: ${founder.full_name}`),
          tags: [s("sector"), s("stage")].filter(Boolean) as string[], href, hrefLabel });
      }
    }
  }
  return out.filter((c) => c.id && c.name);
}

const SYSTEM = `You are UniConnect AI, an advisor inside a university network. You are given a member's profile and a numbered list of REAL members, roles, events and startups on the platform (each has a ref such as R3).

Recommend only from that list, by ref. Never invent people, companies, clubs, courses, events or programmes, and never mention anything that is not in the list. If the list has nothing relevant for a category, leave that category out. It is fine to return few or no list items.

You may add up to 3 general "next steps" (ref null) with practical advice that does not name any specific organisation, person, club or course.

Return JSON:
{
  "insight": "2-3 sentences for this member, mentioning only what is in their profile and the list",
  "categories": [
    { "label": "short heading, e.g. 'Alumni to talk to'", "emoji": "one emoji",
      "items": [ { "ref": "R3" or null, "title": "only for ref null: short step title", "description": "only for ref null: 1-2 sentences", "why": "1-2 sentences on why this fits the member, citing their profile", "urgent": true|false } ] }
  ]
}
Use 2-5 categories, at most 4 items each. Mark urgent only for real deadlines (e.g. an application closing soon).`;

export async function generateAdvice(opts: {
  apiKey: string;
  viewer: ViewerRole;
  viewerContext: string;
  candidates: Candidate[];
}): Promise<AdvisorResult> {
  const { candidates } = opts;
  const byRef = new Map(candidates.map((c) => [c.ref, c]));
  const listText = candidates.length
    ? candidates.map((c) => `${c.ref} [${c.kind}${c.role ? `:${c.role}` : ""}] ${c.name} — ${c.summary}`).join("\n")
    : "(The platform has no other members, roles, events or startups yet.)";

  const openai = new OpenAI({ apiKey: opts.apiKey });
  const completion = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    response_format: { type: "json_object" },
    temperature: 0.4,
    max_tokens: 2000,
    messages: [
      { role: "system", content: SYSTEM },
      { role: "user", content: `Member (${opts.viewer}):\n${opts.viewerContext}\n\nOn the platform:\n${listText}` },
    ],
  });

  const raw = JSON.parse(completion.choices[0]?.message?.content || "{}") as {
    insight?: unknown;
    categories?: { label?: unknown; emoji?: unknown; items?: { ref?: unknown; title?: unknown; description?: unknown; why?: unknown; urgent?: unknown }[] }[];
  };
  const text = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

  const used = new Set<string>();
  let adviceCount = 0;
  const categories: AdvisorCategory[] = [];
  for (const cat of Array.isArray(raw.categories) ? raw.categories : []) {
    const items: AdvisorItem[] = [];
    // Validate first, then keep at most 4, so a bad reference can't push out a good one.
    for (const it of Array.isArray(cat.items) ? cat.items.slice(0, 12) : []) {
      if (items.length >= 4) break;
      const why = text(it.why, 400);
      if (typeof it.ref === "string" && it.ref) {
        const c = byRef.get(it.ref.trim());
        if (!c || used.has(c.ref)) continue; // unknown or repeated reference: drop it
        used.add(c.ref);
        items.push({
          kind: c.kind, title: c.name, description: c.summary, why, tags: c.tags, urgent: it.urgent === true,
          ...(c.kind === "person" ? { targetId: c.id, targetRole: c.role } : {}),
          ...(c.href ? { href: c.href, hrefLabel: c.hrefLabel } : {}),
        });
      } else if (adviceCount < 3 && text(it.title, 120)) {
        adviceCount++;
        items.push({ kind: "advice", title: text(it.title, 120), description: text(it.description, 400), why, tags: [] });
      }
    }
    if (items.length) categories.push({ label: text(cat.label, 60) || "Recommendations", emoji: text(cat.emoji, 8) || "✨", items });
  }

  return {
    version: 2,
    insight: text(raw.insight, 600),
    categories,
    candidateCount: candidates.length,
    generatedAt: new Date().toISOString(),
    isAIGenerated: true,
  };
}
