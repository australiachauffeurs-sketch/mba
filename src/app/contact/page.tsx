import Link from "next/link";
import { Building2, GraduationCap, LifeBuoy, Mail } from "lucide-react";
import { MarketingShell } from "@/components/marketing/site-chrome";
import { Breadcrumbs } from "@/components/marketing/sections";
import { CONTACT_EMAIL, pageMetadata } from "@/lib/site";

export const metadata = pageMetadata({
  title: "Contact Us",
  description:
    "Get in touch with UniConnect AI about bringing the platform to your university, partnerships, or help with your account.",
  path: "/contact",
});

function mailto(subject: string) {
  return `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}`;
}

const REASONS = [
  {
    icon: Building2,
    title: "Universities and business schools",
    text: "Talk to us about running UniConnect for your students, alumni and faculty.",
    subject: "UniConnect for our university",
  },
  {
    icon: GraduationCap,
    title: "Partnerships and employers",
    text: "Employers, clubs and investors who want to work with us.",
    subject: "Partnership enquiry",
  },
  {
    icon: LifeBuoy,
    title: "Account help",
    text: "Problems signing in, changing your role, or deleting your account.",
    subject: "Account help",
  },
];

export default function ContactPage() {
  return (
    <MarketingShell>
      <Breadcrumbs items={[{ name: "Home", path: "/" }, { name: "Contact", path: "/contact" }]} />
      <section className="max-w-4xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
        <div className="text-center mb-10">
          <h1 className="text-3xl sm:text-4xl font-bold text-slate-900 mb-3">Contact us</h1>
          <p className="text-slate-500 max-w-xl mx-auto">
            Whether you&apos;re a university, a partner or a member who needs help, we&apos;d love to hear from you.
          </p>
          {CONTACT_EMAIL && (
            <a href={`mailto:${CONTACT_EMAIL}`} className="inline-flex items-center gap-2 mt-6 text-indigo-600 font-semibold hover:underline">
              <Mail className="w-4 h-4" /> {CONTACT_EMAIL}
            </a>
          )}
        </div>

        <div className="grid md:grid-cols-3 gap-5">
          {REASONS.map((r) => {
            const Icon = r.icon;
            return (
              <div key={r.title} className="border border-slate-200 rounded-2xl p-6 flex flex-col">
                <Icon className="w-6 h-6 text-indigo-600 mb-3" />
                <h2 className="font-bold text-slate-900 mb-2">{r.title}</h2>
                <p className="text-sm text-slate-500 leading-relaxed flex-1">{r.text}</p>
                {CONTACT_EMAIL && (
                  <a href={mailto(r.subject)} className="mt-4 text-sm font-semibold text-indigo-600 hover:underline">
                    Email us →
                  </a>
                )}
              </div>
            );
          })}
        </div>

        <p className="text-center text-sm text-slate-500 mt-8">
          Looking for quick answers? Read the <Link href="/faq" className="text-indigo-600 hover:underline">FAQ</Link> or
          the <Link href="/guide" className="text-indigo-600 hover:underline">platform guide</Link>.
        </p>
      </section>
    </MarketingShell>
  );
}
