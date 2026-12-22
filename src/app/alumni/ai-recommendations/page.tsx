import { AdvisorView } from "@/components/ai/advisor-view"

export default function AlumniAIAdvisorPage() {
  return (
    <AdvisorView
      endpoint="/api/ai/alumni-recommendations"
      topbarSubtitle="Students to mentor and hire, startups and collaborators on UniConnect"
      incompleteAction={{ href: "/alumni/profile", label: "Complete your profile" }}
    />
  )
}
