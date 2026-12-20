import { MarketingShell } from "./site-chrome";
import { Breadcrumbs } from "./sections";

/** Simple long-form text layout for About, Privacy and Terms. */
export function ProsePage({
  title,
  path,
  intro,
  updated,
  children,
  after,
}: {
  title: string;
  path: string;
  intro?: string;
  updated?: string;
  children: React.ReactNode;
  /** Rendered full-width below the article, above the footer. */
  after?: React.ReactNode;
}) {
  return (
    <MarketingShell>
      <Breadcrumbs items={[{ name: "Home", path: "/" }, { name: title, path }]} />
      <article className="max-w-3xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
        <h1 className="text-3xl sm:text-4xl font-bold text-slate-900 mb-3">{title}</h1>
        {updated && <p className="text-sm text-slate-400 mb-6">Last updated: {updated}</p>}
        {intro && <p className="text-lg text-slate-600 leading-relaxed mb-8">{intro}</p>}
        <div className="space-y-4 text-slate-600 leading-relaxed [&_h2]:text-xl [&_h2]:font-bold [&_h2]:text-slate-900 [&_h2]:pt-6 [&_h3]:font-semibold [&_h3]:text-slate-900 [&_h3]:pt-2 [&_ul]:list-disc [&_ul]:pl-6 [&_ul]:space-y-1.5 [&_a]:text-indigo-600 [&_a:hover]:underline">
          {children}
        </div>
      </article>
      {after}
    </MarketingShell>
  );
}
