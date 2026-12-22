import { advisorGet, field, fields } from "@/lib/advisor-route";

// Student AI Advisor: recommends real alumni, faculty, investors, students, roles, events and startups.
export async function GET(req: Request) {
  return advisorGet(req, {
    viewer: "student",
    table: "student_profiles",
    quotaKey: "recommendations",
    select: "program, specialization, career_goal, custom_career_goal, skills, career_interests, interests, looking_for, work_experience, batch_year",
    missingMessage: "Set your career goal in Career GPS first.",
    context: (p, s) => {
      const goal = typeof s.career_goal === "string" ? s.career_goal : "";
      if (!goal) return null;
      const goalLabel = goal === "custom" ? field(s.custom_career_goal) : goal.replace(/_/g, " ");
      return [
        `Name: ${field(p.full_name)}`,
        `Program: ${field(s.program)}${s.specialization ? ` (${s.specialization})` : ""}, batch ${field(String(s.batch_year ?? ""))}`,
        `Career goal: ${goalLabel}`,
        `Skills: ${fields(s.skills)}`,
        `Career interests: ${fields(s.career_interests)}`,
        `Interests: ${fields(s.interests)}`,
        `Looking for: ${fields(s.looking_for)}`,
        `Work experience: ${field(s.work_experience)}`,
        `Bio: ${field(p.bio)}`,
      ].join("\n");
    },
  });
}
