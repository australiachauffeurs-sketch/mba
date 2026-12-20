import { AudiencePage } from "@/components/marketing/audience-page";
import { featuresFor } from "@/lib/marketing-content";
import { pageMetadata } from "@/lib/site";

const PATH = "/for-investors";

export const metadata = pageMetadata({
  title: "For Investors: University Startup Deal Flow Matched to Your Thesis",
  description:
    "Discover student and alumni-founded startups matched to your investment thesis, find co-investors, and meet founders through warm introductions.",
  path: PATH,
});

export default function ForInvestorsPage() {
  return (
    <AudiencePage
      path={PATH}
      crumb="For investors"
      hero={{
        eyebrow: "For investors",
        title: "University deal flow,",
        highlight: "matched to your thesis.",
        intro:
          "See startups founded by students and alumni, filtered by your industries and stage, and meet founders through introductions that explain the fit.",
        primary: { href: "/auth/signup/investor", label: "Join as an investor" },
        secondary: { href: "/features/investor-discovery", label: "How matching works" },
      }}
      problems={[
        {
          pain: "Early university startups are hard to find",
          answer: "Startups and founders in one place",
          detail: "Browse startups and founder profiles from across the university network.",
        },
        {
          pain: "Most inbound pitches don't fit your thesis",
          answer: "Thesis-matched recommendations",
          detail: "Publish your industries, stage and check size. The Investor Advisor recommends startups that fit.",
        },
        {
          pain: "Cold pitches lack context",
          answer: "Warm, specific introductions",
          detail: "Founders reach you with an introduction that explains why their company fits your thesis.",
        },
        {
          pain: "Finding co-investors takes time",
          answer: "AI co-investor suggestions",
          detail: "See other investors on the platform whose focus overlaps with yours.",
        },
      ]}
      stepsTitle="Get started in three steps"
      steps={[
        { title: "Create your investor profile", desc: "Add your firm, focus industries, preferred stages and check size." },
        { title: "Review your deal flow", desc: "The Investor Advisor ranks startups and founders against your thesis." },
        { title: "Track and connect", desc: "Keep a deal flow and portfolio list and message founders directly." },
      ]}
      features={featuresFor("investors")}
      faqs={[
        { q: "Is UniConnect free for investors?", a: "Yes. Creating an investor account is free." },
        { q: "Does UniConnect handle investments?", a: "No. UniConnect helps you find and meet founders. Any investment happens outside the platform." },
        { q: "Can I control who contacts me?", a: "Founders send connection requests, and you choose which to accept." },
      ]}
      cta={{
        title: "Meet founders before everyone else does",
        text: "Join UniConnect and get deal flow from the university network, matched to your thesis.",
        primary: { href: "/auth/signup/investor", label: "Join as an investor" },
      }}
    />
  );
}
