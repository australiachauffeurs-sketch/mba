import Link from "next/link";
import { ArrowRight, CheckCircle, ChevronRight } from "lucide-react";
import type { Faq, Feature } from "@/lib/marketing-content";
import { siteUrl } from "@/lib/site";

/** Structured data for search engines. `<` is escaped so the JSON can't close the script tag. */
export function JsonLd({ data }: { data: Record<string, unknown> | Record<string, unknown>[] }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}

export function faqJsonLd(faqs: Faq[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };
}

export function breadcrumbJsonLd(items: { name: string; path: string }[]) {
  const base = siteUrl();
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: it.name,
      item: `${base}${it.path === "/" ? "" : it.path}`,
    })),
  };
}

export function Breadcrumbs({ items }: { items: { name: string; path: string }[] }) {
  return (
    <nav aria-label="Breadcrumb" className="max-w-6xl mx-auto px-4 sm:px-6 pt-6 text-xs text-slate-400">
      <ol className="flex items-center gap-1 flex-wrap">
        {items.map((it, i) => (
          <li key={it.path} className="flex items-center gap-1">
            {i > 0 && <ChevronRight className="w-3 h-3" />}
            {i === items.length - 1 ? (
              <span className="text-slate-600">{it.name}</span>
            ) : (
              <Link href={it.path} className="hover:text-slate-700">{it.name}</Link>
            )}
          </li>
        ))}
      </ol>
      <JsonLd data={breadcrumbJsonLd(items)} />
    </nav>
  );
}

export function PageHero({
  eyebrow,
  title,
  highlight,
  intro,
  primary,
  secondary,
}: {
  eyebrow: string;
  title: string;
  highlight?: string;
  intro: string;
  primary: { href: string; label: string };
  secondary?: { href: string; label: string };
}) {
  return (
    <section className="relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-indigo-50 via-white to-purple-50" />
      <div className="relative max-w-4xl mx-auto px-4 sm:px-6 py-14 sm:py-20 text-center">
        <span className="inline-block text-xs font-bold uppercase tracking-widest text-indigo-600 bg-indigo-50 border border-indigo-100 px-3 py-1 rounded-full mb-5">
          {eyebrow}
        </span>
        <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-slate-900 leading-tight mb-5">
          {title}
          {highlight && (
            <>
              <br />
              <span className="text-indigo-600">{highlight}</span>
            </>
          )}
        </h1>
        <p className="text-base sm:text-lg text-slate-500 max-w-2xl mx-auto mb-8 leading-relaxed">{intro}</p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link href={primary.href} className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-indigo-600 text-white px-6 py-3 rounded-xl font-semibold hover:bg-indigo-700 transition text-sm">
            {primary.label} <ArrowRight className="w-4 h-4" />
          </Link>
          {secondary && (
            <Link href={secondary.href} className="w-full sm:w-auto inline-flex items-center justify-center gap-2 border border-slate-200 text-slate-700 bg-white px-6 py-3 rounded-xl font-semibold hover:bg-slate-50 transition text-sm">
              {secondary.label}
            </Link>
          )}
        </div>
      </div>
    </section>
  );
}

export function SectionHeading({ eyebrow, title, intro }: { eyebrow?: string; title: string; intro?: string }) {
  return (
    <div className="text-center mb-10">
      {eyebrow && (
        <span className="inline-block text-xs font-bold uppercase tracking-widest text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full mb-3">{eyebrow}</span>
      )}
      <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mb-3">{title}</h2>
      {intro && <p className="text-slate-500 max-w-2xl mx-auto">{intro}</p>}
    </div>
  );
}

/** Problem → answer pairs, the core of each audience page. */
export function PainSolutionList({ items }: { items: { pain: string; answer: string; detail: string }[] }) {
  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6 py-14">
      <SectionHeading eyebrow="What changes" title="The problems, and how UniConnect solves them" />
      <div className="grid md:grid-cols-2 gap-5">
        {items.map((it) => (
          <div key={it.pain} className="border border-slate-200 rounded-2xl p-6 bg-white">
            <p className="text-xs font-semibold uppercase tracking-wide text-rose-500 mb-1">The problem</p>
            <h3 className="font-bold text-slate-900 mb-3">{it.pain}</h3>
            <p className="text-xs font-semibold uppercase tracking-wide text-indigo-600 mb-1">With UniConnect</p>
            <p className="font-semibold text-slate-800 text-sm mb-1">{it.answer}</p>
            <p className="text-sm text-slate-500 leading-relaxed">{it.detail}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

export function FeatureCards({ features, title = "Features you'll use" }: { features: Feature[]; title?: string }) {
  return (
    <section className="bg-slate-50 py-14">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <SectionHeading title={title} />
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {features.map((f) => (
            <Link key={f.slug} href={`/features/${f.slug}`} className="group bg-white border border-slate-200 rounded-2xl p-6 hover:border-indigo-300 hover:shadow-sm transition">
              <h3 className="font-bold text-slate-900 mb-2 group-hover:text-indigo-700">{f.name}</h3>
              <p className="text-sm text-slate-500 leading-relaxed mb-3">{f.summary}</p>
              <span className="text-sm text-indigo-600 font-medium inline-flex items-center gap-1">
                Learn more <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Steps({ title, steps }: { title: string; steps: { title: string; desc: string }[] }) {
  return (
    <section className="max-w-5xl mx-auto px-4 sm:px-6 py-14">
      <SectionHeading title={title} />
      <ol className="grid md:grid-cols-3 gap-5">
        {steps.map((s, i) => (
          <li key={s.title} className="border border-slate-200 rounded-2xl p-6">
            <p className="text-3xl font-black text-indigo-200 mb-3">{String(i + 1).padStart(2, "0")}</p>
            <h3 className="font-bold text-slate-900 mb-2">{s.title}</h3>
            <p className="text-sm text-slate-500 leading-relaxed">{s.desc}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

export function CheckList({ items }: { items: string[] }) {
  return (
    <ul className="grid sm:grid-cols-2 gap-3">
      {items.map((b) => (
        <li key={b} className="flex items-start gap-2.5 text-sm text-slate-700">
          <CheckCircle className="w-4 h-4 text-indigo-500 mt-0.5 flex-shrink-0" />
          {b}
        </li>
      ))}
    </ul>
  );
}

/** `schema={false}` when the page emits one combined FAQPage block itself (Google expects one per page). */
export function FaqSection({ faqs, title = "Frequently asked questions", schema = true }: { faqs: Faq[]; title?: string; schema?: boolean }) {
  if (faqs.length === 0) return null;
  return (
    <section className="max-w-3xl mx-auto px-4 sm:px-6 py-14">
      <SectionHeading title={title} />
      <div className="divide-y divide-slate-200 border-y border-slate-200">
        {faqs.map((f) => (
          <details key={f.q} className="group py-4">
            <summary className="list-none cursor-pointer flex items-center justify-between gap-4 font-semibold text-slate-900">
              <h3 className="text-base">{f.q}</h3>
              <ChevronRight className="w-4 h-4 text-slate-400 transition group-open:rotate-90 flex-shrink-0" />
            </summary>
            <p className="text-sm text-slate-600 leading-relaxed mt-3">{f.a}</p>
          </details>
        ))}
      </div>
      {schema && <JsonLd data={faqJsonLd(faqs)} />}
    </section>
  );
}

export function CtaBanner({
  title,
  text,
  primary,
  secondary,
}: {
  title: string;
  text: string;
  primary: { href: string; label: string };
  secondary?: { href: string; label: string };
}) {
  return (
    <section className="bg-gradient-to-r from-indigo-600 to-violet-600 py-16 text-white text-center">
      <div className="max-w-2xl mx-auto px-4 sm:px-6">
        <h2 className="text-3xl font-bold mb-4">{title}</h2>
        <p className="text-indigo-100 mb-8 leading-relaxed">{text}</p>
        <div className="flex flex-col sm:flex-row justify-center gap-3">
          <Link href={primary.href} className="bg-white text-indigo-700 font-bold px-7 py-3.5 rounded-xl hover:bg-indigo-50 transition text-sm inline-flex items-center justify-center gap-2">
            {primary.label} <ArrowRight className="w-4 h-4" />
          </Link>
          {secondary && (
            <Link href={secondary.href} className="border border-white/30 text-white font-semibold px-7 py-3.5 rounded-xl hover:bg-white/10 transition text-sm">
              {secondary.label}
            </Link>
          )}
        </div>
      </div>
    </section>
  );
}
