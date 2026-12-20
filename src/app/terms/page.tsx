import Link from "next/link";
import { ProsePage } from "@/components/marketing/prose-page";
import { CONTACT_EMAIL, pageMetadata } from "@/lib/site";

export const metadata = pageMetadata({
  title: "Terms of Service",
  description: "The terms that apply when you use UniConnect AI.",
  path: "/terms",
});

// Plain-language terms. Have them reviewed by a lawyer, and add your legal entity name
// and governing law, before relying on them.
export default function TermsPage() {
  const contact = CONTACT_EMAIL ? <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> : <Link href="/contact">our contact page</Link>;

  return (
    <ProsePage
      title="Terms of Service"
      path="/terms"
      updated="20 December 2026"
      intro="These terms apply when you create an account on or use UniConnect AI. By using the platform you agree to them."
    >
      <h2>Your account</h2>
      <ul>
        <li>You must give accurate information when you sign up, including choosing the role that matches you (student, alumni, faculty, investor or organisation).</li>
        <li>You are responsible for keeping your password secure and for activity on your account.</li>
        <li>You must be at least 16 years old to use UniConnect.</li>
      </ul>

      <h2>Acceptable use</h2>
      <p>You agree not to:</p>
      <ul>
        <li>impersonate another person or misrepresent your affiliation, role or credentials;</li>
        <li>send spam, unsolicited bulk messages or harassing, abusive or discriminatory content;</li>
        <li>post opportunities or events that are false, misleading or unlawful;</li>
        <li>collect or scrape other members&apos; information, or use it for purposes unrelated to the platform;</li>
        <li>try to access data or accounts you are not authorised to access, or interfere with the platform&apos;s security or operation.</li>
      </ul>
      <p>We may suspend or remove accounts that break these rules.</p>

      <h2>Your content</h2>
      <p>
        You own the content you post, such as your profile, messages, opportunities and events. You give us permission
        to store, display and process it as needed to run the platform, including showing your profile to other signed-in
        members and using it to generate AI recommendations for you and others.
      </p>

      <h2>AI features</h2>
      <p>
        AI recommendations, career roadmaps and introduction drafts are generated automatically and may be incomplete or
        wrong. They are suggestions, not professional career, financial, legal or investment advice. Review anything the
        AI drafts before you send it. AI features have fair-use limits.
      </p>

      <h2>Opportunities, introductions and investments</h2>
      <p>
        UniConnect helps members find and contact each other. We do not employ, recruit, mentor or invest on anyone&apos;s
        behalf, and we are not party to any agreement between members. Check opportunities, people and organisations
        yourself before relying on them. Any investment discussed between members happens outside the platform and at
        their own risk.
      </p>

      <h2>Privacy</h2>
      <p>
        Our <Link href="/privacy">Privacy Policy</Link> explains how we handle personal information.
      </p>

      <h2>Availability and changes</h2>
      <p>
        We work to keep UniConnect available and secure, but the service is provided &quot;as is&quot; and may change or be
        interrupted. We may update these terms; if the changes are significant we will let members know, and continuing
        to use the platform means you accept the updated terms.
      </p>

      <h2>Limitation of liability</h2>
      <p>
        To the extent the law allows, UniConnect AI is not liable for indirect or consequential losses, or for the actions
        or content of other members. Nothing in these terms limits rights you have under consumer protection law that
        cannot be excluded.
      </p>

      <h2>Ending your account</h2>
      <p>You can ask us to delete your account at any time by contacting us at {contact}.</p>

      <h2>Contact</h2>
      <p>Questions about these terms? Contact us at {contact}.</p>
    </ProsePage>
  );
}
