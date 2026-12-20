import { AudiencePage } from "@/components/marketing/audience-page";
import { featuresFor } from "@/lib/marketing-content";
import { pageMetadata } from "@/lib/site";

const PATH = "/for-faculty";

export const metadata = pageMetadata({
  title: "For Faculty: Find Research Students, Collaborators and Industry Partners",
  description:
    "UniConnect's Faculty Advisor recommends students aligned with your research, alumni collaborators and industry partners, and helps you manage collaborations.",
  path: PATH,
});

export default function ForFacultyPage() {
  return (
    <AudiencePage
      path={PATH}
      crumb="For faculty"
      hero={{
        eyebrow: "For faculty",
        title: "Connect your research",
        highlight: "with the people who can advance it.",
        intro:
          "Find students whose interests match your research, alumni and industry collaborators, and investors interested in research with commercial potential.",
        primary: { href: "/auth/signup/faculty", label: "Join as faculty" },
        secondary: { href: "/features/research-collaboration", label: "Research collaboration" },
      }}
      problems={[
        {
          pain: "Finding the right research assistants takes weeks",
          answer: "Students matched to your research",
          detail: "The Faculty Advisor reads your research areas and suggests students with aligned interests and skills.",
        },
        {
          pain: "Industry partners are hard to reach",
          answer: "Alumni and industry collaborators",
          detail: "See alumni working in your field who could co-author, provide data or sponsor a project.",
        },
        {
          pain: "Collaborations live in scattered email threads",
          answer: "Collaborations and messages in one place",
          detail: "Track the collaborations you are running and message collaborators on the platform.",
        },
        {
          pain: "Research with commercial potential goes unnoticed",
          answer: "Visibility to investors",
          detail: "Investors on UniConnect can discover research that could become a company.",
        },
      ]}
      stepsTitle="Get started in three steps"
      steps={[
        { title: "Create your faculty profile", desc: "Add your department, research areas and current projects." },
        { title: "Review recommendations", desc: "Your Faculty Advisor suggests students, collaborators and partners." },
        { title: "Start collaborating", desc: "Reach out with an AI-drafted introduction and track the work." },
      ]}
      features={featuresFor("faculty")}
      faqs={[
        { q: "Is UniConnect free for faculty?", a: "Yes. Creating a faculty account is free." },
        { q: "Can I post research positions?", a: "Research roles can be shared in the opportunity feed, where students can find and apply for them." },
      ]}
      cta={{
        title: "Put your research in front of the right people",
        text: "Join UniConnect and let the Faculty Advisor find students and partners for your work.",
        primary: { href: "/auth/signup/faculty", label: "Join as faculty" },
      }}
    />
  );
}
