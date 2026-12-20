import Link from "next/link";
import { Sparkles, Menu } from "lucide-react";
import { AUDIENCE_PAGES, FEATURES } from "@/lib/marketing-content";
import { CONTACT_EMAIL } from "@/lib/site";

const NAV_LINKS = [
  { href: "/features", label: "Features" },
  { href: "/for-students", label: "Students" },
  { href: "/for-alumni", label: "Alumni" },
  { href: "/for-universities", label: "Universities" },
  { href: "/faq", label: "FAQ" },
];

function Logo() {
  return (
    <Link href="/" className="flex items-center gap-2" aria-label="UniConnect AI home">
      <div className="w-7 h-7 bg-indigo-600 rounded-lg flex items-center justify-center flex-shrink-0">
        <Sparkles className="w-4 h-4 text-white" />
      </div>
      <span className="font-bold text-slate-900">UniConnect</span>
      <span className="hidden sm:inline text-xs bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded-full font-medium">AI</span>
    </Link>
  );
}

export function SiteNav() {
  return (
    <nav className="sticky top-0 z-50 bg-white/95 backdrop-blur border-b border-slate-100">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
        <Logo />
        <div className="hidden md:flex items-center gap-1">
          {NAV_LINKS.map((l) => (
            <Link key={l.href} href={l.href} className="text-sm text-slate-500 hover:text-slate-800 px-3 py-1.5 rounded-lg hover:bg-slate-50 transition">
              {l.label}
            </Link>
          ))}
          <Link href="/auth/login" className="text-sm text-slate-500 hover:text-slate-800 px-3 py-1.5 rounded-lg hover:bg-slate-50 transition">Sign In</Link>
          <Link href="/auth/signup" className="text-sm bg-indigo-600 text-white px-4 py-1.5 rounded-lg hover:bg-indigo-700 transition font-medium ml-1">Join Free</Link>
        </div>
        {/* Mobile: a details/summary menu needs no client JavaScript */}
        <div className="flex md:hidden items-center gap-2">
          <Link href="/auth/signup" className="text-xs bg-indigo-600 text-white px-3 py-1.5 rounded-lg font-medium">Join Free</Link>
          <details className="relative">
            <summary className="list-none cursor-pointer p-1.5 rounded-lg hover:bg-slate-100" aria-label="Open menu">
              <Menu className="w-5 h-5 text-slate-600" />
            </summary>
            <div className="absolute right-0 mt-2 w-52 bg-white border border-slate-200 rounded-xl shadow-lg py-2">
              {[...NAV_LINKS, { href: "/for-faculty", label: "Faculty" }, { href: "/for-investors", label: "Investors" }, { href: "/for-employers", label: "Employers" }, { href: "/auth/login", label: "Sign In" }].map((l) => (
                <Link key={l.href} href={l.href} className="block px-4 py-2 text-sm text-slate-700 hover:bg-slate-50">{l.label}</Link>
              ))}
            </div>
          </details>
        </div>
      </div>
    </nav>
  );
}

export function SiteFooter() {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-8 mb-8">
          <div className="col-span-2 md:col-span-1">
            <Logo />
            <p className="text-slate-500 text-sm leading-relaxed mt-3">
              The AI networking platform for MBA students, alumni, faculty, investors and employers.
            </p>
          </div>
          <FooterCol title="Who it's for" links={AUDIENCE_PAGES.map((a) => ({ href: a.href, label: a.label }))} />
          <FooterCol
            title="Features"
            links={[{ href: "/features", label: "All features" }, ...FEATURES.slice(0, 5).map((f) => ({ href: `/features/${f.slug}`, label: f.name }))]}
          />
          <FooterCol
            title="Company"
            links={[
              { href: "/about", label: "About" },
              { href: "/faq", label: "FAQ" },
              { href: "/contact", label: "Contact" },
              { href: "/guide", label: "Platform guide" },
            ]}
          />
          <FooterCol
            title="Account"
            links={[
              { href: "/auth/signup", label: "Join free" },
              { href: "/auth/login", label: "Sign in" },
              { href: "/privacy", label: "Privacy policy" },
              { href: "/terms", label: "Terms of service" },
            ]}
          />
        </div>
        <div className="border-t border-slate-100 pt-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-400">
          <span>© {new Date().getFullYear()} UniConnect AI</span>
          {CONTACT_EMAIL && <a href={`mailto:${CONTACT_EMAIL}`} className="hover:text-slate-600">{CONTACT_EMAIL}</a>}
        </div>
      </div>
    </footer>
  );
}

function FooterCol({ title, links }: { title: string; links: { href: string; label: string }[] }) {
  return (
    <div>
      <p className="font-semibold text-slate-800 text-sm mb-3">{title}</p>
      <ul className="space-y-2 text-sm text-slate-500">
        {links.map((l) => (
          <li key={l.href}>
            <Link href={l.href} className="hover:text-slate-800 transition">{l.label}</Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Nav + footer around a public page. */
export function MarketingShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-white flex flex-col">
      <SiteNav />
      <main className="flex-1">{children}</main>
      <SiteFooter />
    </div>
  );
}
