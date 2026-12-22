import { AdvisorView } from "@/components/ai/advisor-view"

export default function FacultyAIAdvisorPage() {
  return (
    <AdvisorView
      endpoint="/api/ai/faculty-recommendations"
      topbarSubtitle="Students, collaborators and partners on UniConnect"
      incompleteAction={{ href: "/faculty/profile", label: "Complete your profile" }}
    />
  )
}
