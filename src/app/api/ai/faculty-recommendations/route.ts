import { advisorGet, field, fields } from "@/lib/advisor-route";

// Faculty AI Advisor: recommends real students, fellow faculty, alumni and investors to work with.
export async function GET(req: Request) {
  return advisorGet(req, {
    viewer: "faculty",
    table: "faculty_profiles",
    quotaKey: "faculty-recommendations",
    select: "department, designation, research_areas, open_to_collaborate, open_to_collaboration",
    context: (p, f) => [
      `Name: ${field(p.full_name)}`,
      `Position: ${field(f.designation)}, ${field(f.department)}`,
      `Research areas: ${fields(f.research_areas)}`,
      `Open to collaboration: ${f.open_to_collaborate || f.open_to_collaboration ? "yes" : "no"}`,
      `Bio: ${field(p.bio)}`,
    ].join("\n"),
  });
}
