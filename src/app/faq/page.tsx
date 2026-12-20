import { MarketingShell } from "@/components/marketing/site-chrome";
import { Breadcrumbs, CtaBanner, FaqSection, JsonLd, faqJsonLd } from "@/components/marketing/sections";
import { FEATURES, GENERAL_FAQS } from "@/lib/marketing-content";
import { pageMetadata } from "@/lib/site";

export const metadata = pageMetadata({
  title: "FAQ: Frequently Asked Questions",
  description:
    "Answers to common questions about UniConnect AI: who it's for, what it costs, how the AI features work, and how member data is protected.",
  path: "/faq",
});

export default function FaqPage() {
  const featureFaqs = FEATURES.flatMap((f) => f.faqs);
  return (
    <MarketingShell>
      <Breadcrumbs items={[{ name: "Home", path: "/" }, { name: "FAQ", path: "/faq" }]} />
      <div className="max-w-3xl mx-auto px-4 sm:px-6 pt-10 text-center">
        <h1 className="text-3xl sm:text-4xl font-bold text-slate-900 mb-3">Frequently asked questions</h1>
        <p className="text-slate-500">Everything you need to know about UniConnect AI.</p>
      </div>
      <FaqSection faqs={GENERAL_FAQS} title="General" schema={false} />
      <FaqSection faqs={featureFaqs} title="Features" schema={false} />
      <JsonLd data={faqJsonLd([...GENERAL_FAQS, ...featureFaqs])} />
      <CtaBanner
        title="Still have a question?"
        text="Get in touch and we'll help."
        primary={{ href: "/contact", label: "Contact us" }}
        secondary={{ href: "/auth/signup", label: "Join free" }}
      />
    </MarketingShell>
  );
}
