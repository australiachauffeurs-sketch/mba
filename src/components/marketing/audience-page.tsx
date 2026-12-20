import type { Faq, Feature } from "@/lib/marketing-content";
import { MarketingShell } from "./site-chrome";
import { Breadcrumbs, CtaBanner, FaqSection, FeatureCards, PageHero, PainSolutionList, Steps } from "./sections";

export type AudiencePageProps = {
  path: string;
  crumb: string;
  hero: Parameters<typeof PageHero>[0];
  problems: { pain: string; answer: string; detail: string }[];
  stepsTitle: string;
  steps: { title: string; desc: string }[];
  features: Feature[];
  faqs: Faq[];
  cta: Parameters<typeof CtaBanner>[0];
};

/** Shared layout for the /for-* landing pages. */
export function AudiencePage(p: AudiencePageProps) {
  return (
    <MarketingShell>
      <Breadcrumbs items={[{ name: "Home", path: "/" }, { name: p.crumb, path: p.path }]} />
      <PageHero {...p.hero} />
      <PainSolutionList items={p.problems} />
      <Steps title={p.stepsTitle} steps={p.steps} />
      {p.features.length > 0 && <FeatureCards features={p.features} />}
      <FaqSection faqs={p.faqs} />
      <CtaBanner {...p.cta} />
    </MarketingShell>
  );
}
