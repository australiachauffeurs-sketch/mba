import { AudiencePage } from "@/components/marketing/audience-page";
import { featuresFor } from "@/lib/marketing-content";
import { pageMetadata } from "@/lib/site";

const PATH = "/for-alumni";

export const metadata = pageMetadata({
  title: "For Alumni: Mentor MBA Students, Hire Talent and Find Startups",
  description:
    "Give back to your business school on your terms. Mentor students who match your path, hire from your alumni network and discover student-founded startups.",
  path: PATH,
});

export default function ForAlumniPage() {
  return (
    <AudiencePage
      path={PATH}
      crumb="For alumni"
      hero={{
        eyebrow: "For alumni",
        title: "Stay close to your school.",
        highlight: "Give back on your terms.",
        intro:
          "Mentor students who are following the path you took, hire from a network you trust, and see startups founded by students and fellow alumni, all from one profile.",
        primary: { href: "/auth/signup/alumni", label: "Join as alumni" },
        secondary: { href: "/features/mentorship", label: "How mentoring works" },
      }}
      problems={[
        {
          pain: "You want to help, but random requests eat your time",
          answer: "Mentoring requests you can choose",
          detail: "Turn on 'open to mentoring' and students request sessions with a clear topic. Accept the ones where your experience is genuinely useful.",
        },
        {
          pain: "Hiring through job boards is slow and noisy",
          answer: "Hire from your own network",
          detail: "Post roles straight to students and alumni from your school, and get AI suggestions of candidates who fit.",
        },
        {
          pain: "You hear about great student startups too late",
          answer: "Startup deal flow from your school",
          detail: "Browse startups founded by students and alumni, and get AI recommendations that match your interests.",
        },
        {
          pain: "Reconnecting with classmates is awkward",
          answer: "A network directory with context",
          detail: "Search alumni by company, industry and batch, and use the Introduction Writer when you reach out.",
        },
      ]}
      stepsTitle="Get started in three steps"
      steps={[
        { title: "Create your alumni profile", desc: "Add your company, role, industry, batch year and the topics you can help with." },
        { title: "Choose how to give back", desc: "Turn on mentoring, post a role, or browse startups. Do as much or as little as you like." },
        { title: "Let the AI bring you matches", desc: "Your Alumni Advisor suggests students, candidates and startups that fit your background." },
      ]}
      features={featuresFor("alumni")}
      faqs={[
        { q: "Is UniConnect free for alumni?", a: "Yes. Creating an alumni account is free." },
        { q: "How much time does mentoring take?", a: "You decide. You only accept the requests you want, and you can turn mentoring off at any time." },
        { q: "Can I post jobs as an alumnus?", a: "Yes. Alumni can share opportunities with students in the network." },
        { q: "Who can see my profile?", a: "Signed-in members of the platform. Your email address and phone number are not shown on your public profile." },
      ]}
      cta={{
        title: "Your experience is someone's shortcut",
        text: "Join your school's network on UniConnect and help the next class get where you are.",
        primary: { href: "/auth/signup/alumni", label: "Join as alumni" },
        secondary: { href: "/faq", label: "Read the FAQ" },
      }}
    />
  );
}
