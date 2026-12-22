import { advisorGet, field, fields } from "@/lib/advisor-route";

// Investor AI Advisor: recommends real startups, student founders, alumni and faculty.
export async function GET(req: Request) {
  return advisorGet(req, {
    viewer: "investor",
    table: "investor_profiles",
    quotaKey: "investor-recommendations",
    select: "firm, industries, stage_focus, check_size_min, check_size_max, thesis_description, geographies",
    context: (p, i) => [
      `Name: ${field(p.full_name)}`,
      `Firm: ${field(i.firm)}`,
      `Sectors: ${fields(i.industries)}`,
      `Stages: ${fields(i.stage_focus)}`,
      `Cheque size: ${i.check_size_min || i.check_size_max ? `${i.check_size_min ?? "?"} to ${i.check_size_max ?? "?"}` : "Not specified"}`,
      `Geographies: ${fields(i.geographies)}`,
      `Thesis: ${field(i.thesis_description)}`,
      `Bio: ${field(p.bio)}`,
    ].join("\n"),
  });
}
