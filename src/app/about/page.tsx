import Link from "next/link";
import { ProsePage } from "@/components/marketing/prose-page";
import { CtaBanner } from "@/components/marketing/sections";
import { pageMetadata } from "@/lib/site";

export const metadata = pageMetadata({
  title: "About UniConnect AI",
  description:
    "UniConnect AI is building the AI networking platform for business school communities, connecting students, alumni, faculty, investors and employers.",
  path: "/about",
  absoluteTitle: true,
});

export default function AboutPage() {
  return (
    <ProsePage
      title="About UniConnect AI"
      path="/about"
      intro="Every business school has a powerful network. Most students only ever reach a small part of it. UniConnect AI exists to change that."
      after={
        <CtaBanner
          title="Bring UniConnect to your school"
          text="Join as a member, or talk to us about running UniConnect for your whole community."
          primary={{ href: "/auth/signup", label: "Join free" }}
          secondary={{ href: "/for-universities", label: "For universities" }}
        />
      }
    >
        <h2>Why we built it</h2>
        <p>
          The people who could help an MBA student most, such as an alumna who made the same career switch, a professor
          researching the same problem, or an investor who backs founders in their industry, are often just one
          introduction away. But finding them means digging through directories, sending cold messages and hoping.
        </p>
        <p>
          We think a university network should work more like a good advisor: it should know who you are, what you are
          trying to do, and who can help, and then make the introduction easy.
        </p>

        <h2>What UniConnect does</h2>
        <p>UniConnect brings five groups into one platform:</p>
        <ul>
          <li><Link href="/for-students">Students</Link> get an AI career roadmap, mentors, jobs, events and co-founders.</li>
          <li><Link href="/for-alumni">Alumni</Link> mentor students, hire from the network and discover startups.</li>
          <li><Link href="/for-faculty">Faculty</Link> find research students, collaborators and industry partners.</li>
          <li><Link href="/for-investors">Investors</Link> get deal flow matched to their thesis.</li>
          <li><Link href="/for-employers">Employers</Link> post roles and events and review applications.</li>
        </ul>
        <p>
          Seven AI agents work across the platform: building career roadmaps, ranking the most relevant people for each
          member, drafting introductions, and checking every morning for new opportunities that match each student&apos;s
          goal. See <Link href="/features">all features</Link>.
        </p>

        <h2>What we believe</h2>
        <ul>
          <li><strong>People first.</strong> The AI suggests and drafts. Members decide who to contact and what to send.</li>
          <li><strong>Privacy by default.</strong> Members only see what they are allowed to see, and private contact details stay private.</li>
          <li><strong>Useful over flashy.</strong> Every recommendation should point to a real person or opportunity you can act on.</li>
        </ul>
    </ProsePage>
  );
}
