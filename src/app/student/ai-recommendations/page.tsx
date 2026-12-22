import Link from "next/link"
import { AdvisorView } from "@/components/ai/advisor-view"

export default function StudentAIAdvisorPage() {
  return (
    <AdvisorView
      endpoint="/api/ai/recommendations"
      topbarSubtitle="Alumni, mentors, roles and events on UniConnect that fit your goal"
      incompleteAction={{ href: "/student/career-gps", label: "Set your goal in Career GPS" }}
      headerExtra={<>Based on your career goal. <Link href="/student/career-gps" className="text-indigo-600 hover:underline">Change goal →</Link></>}
    />
  )
}
