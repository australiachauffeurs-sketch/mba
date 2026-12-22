import { advisorGet, field, fields } from "@/lib/advisor-route";

// Alumni AI Advisor: recommends real students to mentor or hire, startups, faculty and events.
export async function GET(req: Request) {
  return advisorGet(req, {
    viewer: "alumni",
    table: "alumni_profiles",
    quotaKey: "alumni-recommendations",
    select: "company, job_title, industry, expertise_areas, open_to_mentor, hiring, graduation_year",
    context: (p, a) => [
      `Name: ${field(p.full_name)}`,
      `Role: ${field(a.job_title)} at ${field(a.company)}`,
      `Industry: ${field(a.industry)}`,
      `Expertise: ${fields(a.expertise_areas)}`,
      `Open to mentoring: ${a.open_to_mentor ? "yes" : "no"}; hiring: ${a.hiring ? "yes" : "no"}`,
      `Graduated: ${field(String(a.graduation_year ?? ""))}`,
      `Bio: ${field(p.bio)}`,
    ].join("\n"),
  });
}
