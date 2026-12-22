import { AdvisorView } from "@/components/ai/advisor-view"

export default function InvestorAIAdvisorPage() {
  return (
    <AdvisorView
      endpoint="/api/ai/investor-recommendations"
      topbarSubtitle="Startups, founders and co-investors on UniConnect"
      incompleteAction={{ href: "/investor/profile", label: "Complete your profile" }}
    />
  )
}
