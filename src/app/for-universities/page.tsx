import { AudiencePage } from "@/components/marketing/audience-page";
import { FEATURES } from "@/lib/marketing-content";
import { pageMetadata } from "@/lib/site";

const PATH = "/for-universities";

export const metadata = pageMetadata({
  title: "Alumni Engagement and Career Platform for Business Schools",
  description:
    "An AI alumni engagement, mentoring and career platform for universities and business schools. Connect students, alumni, faculty, employers and investors.",
  path: PATH,
});

export default function ForUniversitiesPage() {
  return (
    <AudiencePage
      path={PATH}
      crumb="For universities"
      hero={{
        eyebrow: "For universities and business schools",
        title: "Turn your alumni network",
        highlight: "into your students' advantage.",
        intro:
          "UniConnect brings students, alumni, faculty, employers and investors into one platform, and uses AI to create the introductions that help careers, research and startups move forward.",
        primary: { href: "/contact", label: "Talk to us" },
        secondary: { href: "/features", label: "See all features" },
      }}
      problems={[
        {
          pain: "Alumni engagement drops after graduation",
          answer: "A reason for alumni to stay involved",
          detail: "Alumni mentor students, hire from the network and discover student startups, so they keep coming back.",
        },
        {
          pain: "Career services can't give every student personal guidance",
          answer: "An AI career roadmap for every student",
          detail: "Career GPS gives each student a personalised plan and adds matching opportunities every morning.",
        },
        {
          pain: "Mentoring programs are hard to match and run",
          answer: "AI mentor matching",
          detail: "Students are matched with alumni who have walked the career path they want, and sessions are requested and accepted on the platform.",
        },
        {
          pain: "You can't see what's happening in your network",
          answer: "An admin dashboard with analytics",
          detail: "See members by role, connections, applications and activity, and manage users from one admin panel.",
        },
        {
          pain: "Employer and event information is scattered",
          answer: "One feed for jobs and events",
          detail: "Employers, clubs and faculty post opportunities and events to a single feed that students actually use.",
        },
        {
          pain: "Research and startups stay siloed",
          answer: "Faculty, founders and investors connected",
          detail: "Faculty find collaborators, founders find investors, and investors see research with commercial potential.",
        },
      ]}
      stepsTitle="How a rollout works"
      steps={[
        { title: "Talk to us", desc: "Tell us about your school, your programs and what you want the network to achieve." },
        { title: "Invite your community", desc: "Students, alumni, faculty and partner organisations create their own accounts." },
        { title: "Run it from the admin panel", desc: "Track engagement, manage users and see reports as the network grows." },
      ]}
      features={FEATURES}
      faqs={[
        { q: "Who is UniConnect for?", a: "Business schools and universities that want one platform for alumni engagement, mentoring, careers and entrepreneurship." },
        { q: "What does the admin panel include?", a: "Member and role analytics, connection and application activity, user management, reports and platform settings." },
        { q: "How is member data protected?", a: "Every table is protected by row-level security, so members can only read and change what they are allowed to. Private contact details are not shown on public profiles." },
        { q: "How do we get started?", a: "Contact us and we'll talk through your community and how to roll it out." },
      ]}
      cta={{
        title: "Give every student the network they deserve",
        text: "Tell us about your school and we'll show you how UniConnect could work for your community.",
        primary: { href: "/contact", label: "Talk to us" },
        secondary: { href: "/guide", label: "Read the platform guide" },
      }}
    />
  );
}
