import Link from "next/link";
import { ProsePage } from "@/components/marketing/prose-page";
import { CONTACT_EMAIL, pageMetadata } from "@/lib/site";

export const metadata = pageMetadata({
  title: "Privacy Policy",
  description: "How UniConnect AI collects, uses, shares and protects your personal information.",
  path: "/privacy",
});

// Plain-language policy describing what the platform actually does today.
// Have it reviewed by a lawyer for the jurisdictions you operate in before relying on it.
export default function PrivacyPage() {
  const contact = CONTACT_EMAIL ? <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> : <Link href="/contact">our contact page</Link>;

  return (
    <ProsePage
      title="Privacy Policy"
      path="/privacy"
      updated="20 December 2026"
      intro="This policy explains what personal information UniConnect AI collects, why we collect it, who we share it with, and the choices you have."
    >
      <h2>Information we collect</h2>
      <h3>Information you give us</h3>
      <ul>
        <li><strong>Account details:</strong> your name, email address, password (stored only as a secure hash by our authentication provider) and the role you sign up with.</li>
        <li><strong>Profile details:</strong> what you choose to add, such as your headline, bio, location, LinkedIn URL, program, skills, career goal, employer, job title, research areas or investment focus. Optional fields such as phone number and date of birth are only stored if you enter them.</li>
        <li><strong>Activity on the platform:</strong> connection requests, messages, mentoring session requests, opportunities and events you post, applications you submit, and notifications.</li>
      </ul>
      <h3>Information collected automatically</h3>
      <ul>
        <li><strong>Cookies needed to sign you in.</strong> We use cookies to keep you signed in and secure your session. We do not use advertising cookies or third-party tracking cookies.</li>
        <li><strong>Technical logs.</strong> Our hosting provider records standard request information such as IP address, browser type and the pages requested, which we use to keep the service running and secure.</li>
        <li><strong>AI usage records.</strong> We record when you use AI features so we can apply fair-use limits.</li>
      </ul>

      <h2>How we use your information</h2>
      <ul>
        <li>To create and run your account and show your profile to other signed-in members.</li>
        <li>To provide AI features: recommending people and opportunities, building your Career GPS roadmap, and drafting introductions.</li>
        <li>To send you emails about activity on your account, such as connection requests and mentoring sessions.</li>
        <li>To keep the platform secure, prevent abuse and fix problems.</li>
      </ul>
      <p>We do not sell your personal information, and we do not use it for third-party advertising.</p>

      <h2>Who can see your information</h2>
      <ul>
        <li><strong>Other members:</strong> signed-in members can see your public profile, such as your name, role, headline, bio, location and the professional details you add. Your email address, phone number and date of birth are not shown on your public profile.</li>
        <li><strong>People you interact with:</strong> the members you message, connect with or apply to see the information you send them.</li>
        <li><strong>Platform administrators:</strong> authorised administrators can access account information to run and support the platform.</li>
        <li><strong>Search engines and the public:</strong> member profiles are not public. They are only visible after signing in.</li>
      </ul>

      <h2>Service providers</h2>
      <p>We use trusted providers to run the platform. They process data on our behalf and only for that purpose:</p>
      <ul>
        <li><strong>Supabase</strong>: database and authentication.</li>
        <li><strong>Vercel</strong>: website hosting.</li>
        <li><strong>OpenAI</strong>: generating AI recommendations, roadmaps and introduction drafts. When you use an AI feature, the relevant profile details are sent to OpenAI to produce the result.</li>
        <li><strong>Brevo</strong>: sending account and notification emails.</li>
      </ul>
      <p>These providers may process data in countries other than your own.</p>

      <h2>How long we keep information</h2>
      <p>
        We keep your information while your account is active. If you ask us to delete your account, we delete your
        profile and account data, except where we need to keep limited records for security or legal reasons.
      </p>

      <h2>Security</h2>
      <p>
        Data is encrypted in transit. Access to every database table is controlled by row-level security rules, so
        members can only read and change the data they are allowed to. No system is perfectly secure, so please use a
        strong, unique password.
      </p>

      <h2>Your choices and rights</h2>
      <ul>
        <li>You can view and edit your profile at any time from your dashboard.</li>
        <li>You can download a copy of your data, or permanently delete your account, at any time from <strong>Account &amp; data</strong> in your dashboard. You can also ask us to do this for you.</li>
        <li>Depending on where you live, you may have additional rights under local data protection law, including the right to complain to a data protection authority.</li>
      </ul>
      <p>To make a request, contact us at {contact}.</p>

      <h2>Children</h2>
      <p>UniConnect is built for university communities and is not intended for anyone under 16.</p>

      <h2>Changes to this policy</h2>
      <p>If we make significant changes, we will update the date above and let members know.</p>

      <h2>Contact</h2>
      <p>Questions about this policy? Contact us at {contact}.</p>
    </ProsePage>
  );
}
