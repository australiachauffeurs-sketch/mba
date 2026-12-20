import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { MarketingShell } from "@/components/marketing/site-chrome";
import {
  Breadcrumbs, CheckList, CtaBanner, FaqSection, FeatureCards, PageHero, SectionHeading, Steps,
} from "@/components/marketing/sections";
import { AUDIENCE_PAGES, FEATURES, getFeature } from "@/lib/marketing-content";
import { pageMetadata } from "@/lib/site";

type Props = { params: Promise<{ slug: string }> };

// Only the slugs below exist; anything else is a 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return FEATURES.map((f) => ({ slug: f.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const feature = getFeature((await params).slug);
  if (!feature) return {};
  return pageMetadata({ title: feature.seoTitle, description: feature.seoDescription, path: `/features/${feature.slug}` });
}

export default async function FeaturePage({ params }: Props) {
  const feature = getFeature((await params).slug);
  if (!feature) notFound();

  const path = `/features/${feature.slug}`;
  const audiences = AUDIENCE_PAGES.filter((a) => (feature.audiences as string[]).includes(a.key));
  const related = FEATURES.filter((f) => f.slug !== feature.slug && f.audiences.some((a) => feature.audiences.includes(a))).slice(0, 3);
  const signup = feature.audiences.includes("students") ? "/auth/signup/student" : "/auth/signup";

  return (
    <MarketingShell>
      <Breadcrumbs items={[{ name: "Home", path: "/" }, { name: "Features", path: "/features" }, { name: feature.name, path }]} />
      <PageHero
        eyebrow={feature.name}
        title={feature.tagline}
        intro={feature.summary}
        primary={{ href: signup, label: "Try it free" }}
        secondary={{ href: "/features", label: "All features" }}
      />

      <section className="max-w-3xl mx-auto px-4 sm:px-6 py-12 space-y-4">
        {feature.intro.map((para) => (
          <p key={para} className="text-slate-600 leading-relaxed">{para}</p>
        ))}
        {audiences.length > 0 && (
          <p className="text-sm text-slate-500 pt-2">
            Useful for:{" "}
            {audiences.map((a, i) => (
              <span key={a.key}>
                {i > 0 && ", "}
                <Link href={a.href} className="text-indigo-600 hover:underline">{a.label.toLowerCase()}</Link>
              </span>
            ))}
          </p>
        )}
      </section>

      <Steps title="How it works" steps={feature.howItWorks} />

      <section className="max-w-4xl mx-auto px-4 sm:px-6 py-12">
        <SectionHeading title={`Why use ${feature.name}`} />
        <CheckList items={feature.benefits} />
      </section>

      <FaqSection faqs={feature.faqs} title={`${feature.name} FAQ`} />
      {related.length > 0 && <FeatureCards features={related} title="Related features" />}
      <CtaBanner
        title={`Start using ${feature.name}`}
        text="Create a free account and set up your profile in a few minutes."
        primary={{ href: signup, label: "Join free" }}
      />
    </MarketingShell>
  );
}
