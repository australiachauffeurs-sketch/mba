import { AudiencePage } from "@/components/marketing/audience-page";
import { featuresFor } from "@/lib/marketing-content";
import { pageMetadata } from "@/lib/site";

const PATH = "/for-employers";

export const metadata = pageMetadata({
  title: "For Employers: Hire MBA Students and Graduates",
  description:
    "Post MBA internships, jobs and projects, host recruiting events and workshops, and review applications from business school students in one place.",
  path: PATH,
});

export default function ForEmployersPage() {
  return (
    <AudiencePage
      path={PATH}
      crumb="For employers"
      hero={{
        eyebrow: "For employers and organisations",
        title: "Reach MBA talent",
        highlight: "where they build their careers.",
        intro:
          "Post internships, full-time roles and projects, host events, and review applications from business school students, all from one organisation account.",
        primary: { href: "/auth/signup/organisation", label: "Create an organisation account" },
        secondary: { href: "/features/opportunities", label: "How posting works" },
      }}
      problems={[
        {
          pain: "Generic job boards bring the wrong applicants",
          answer: "A feed built for MBA students",
          detail: "Your roles appear to business school students, and matching roles are added to students' Career GPS each morning.",
        },
        {
          pain: "Applications arrive in five different inboxes",
          answer: "One place to review applicants",
          detail: "See each applicant's program and headline, and move them from applied to reviewed, shortlisted or offered.",
        },
        {
          pain: "Campus events are hard to promote",
          answer: "Events in front of the right audience",
          detail: "Create networking nights, workshops, hackathons and recruiting events that students see in their events feed.",
        },
        {
          pain: "Your brand is invisible to students",
          answer: "An organisation profile",
          detail: "Tell students who you are, what you work on and what roles you hire for.",
        },
      ]}
      stepsTitle="Start hiring in three steps"
      steps={[
        { title: "Create your organisation", desc: "Add your organisation's profile, industry and location." },
        { title: "Post roles and events", desc: "Internships, jobs, research roles, workshops and recruiting events." },
        { title: "Review applications", desc: "Track every applicant's status in one list." },
      ]}
      features={featuresFor("employers")}
      faqs={[
        { q: "Does it cost anything to post a role?", a: "Creating an organisation account and posting opportunities is currently free." },
        { q: "What can I post?", a: "Internships, full-time roles, research positions, projects and events." },
        { q: "Can clubs and student societies use organisation accounts?", a: "Yes. Any organisation that wants to post opportunities or events for students can create one." },
      ]}
      cta={{
        title: "Your next hire is studying for their MBA right now",
        text: "Create an organisation account and post your first role in minutes.",
        primary: { href: "/auth/signup/organisation", label: "Create an organisation account" },
      }}
    />
  );
}
