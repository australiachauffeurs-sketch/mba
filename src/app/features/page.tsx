import { MarketingShell } from "@/components/marketing/site-chrome";
import { Breadcrumbs, CtaBanner, FeatureCards, PageHero } from "@/components/marketing/sections";
import { FEATURES } from "@/lib/marketing-content";
import { pageMetadata } from "@/lib/site";

export const metadata = pageMetadata({
  title: "Features: AI Career Roadmaps, Mentor Matching, Warm Intros and More",
  description:
    "Explore UniConnect AI's features: Career GPS, AI matchmaking, warm introductions, mentorship, jobs and internships, events, co-founder matching, investor discovery and research collaboration.",
  path: "/features",
});

export default function FeaturesPage() {
  return (
    <MarketingShell>
      <Breadcrumbs items={[{ name: "Home", path: "/" }, { name: "Features", path: "/features" }]} />
      <PageHero
        eyebrow="Features"
        title="Everything your network needs,"
        highlight="with AI doing the legwork."
        intro="UniConnect combines a career platform, a mentoring program, a jobs board, an events calendar and a startup network, and uses AI to connect the right people across all of them."
        primary={{ href: "/auth/signup", label: "Join free" }}
        secondary={{ href: "/guide", label: "Read the platform guide" }}
      />
      <FeatureCards features={FEATURES} title="All features" />
      <CtaBanner
        title="See it with your own profile"
        text="Create a free account and your AI advisor starts working straight away."
        primary={{ href: "/auth/signup", label: "Join free" }}
        secondary={{ href: "/for-universities", label: "For universities" }}
      />
    </MarketingShell>
  );
}
