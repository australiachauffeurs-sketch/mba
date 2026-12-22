import { siteUrl } from "@/lib/site"

interface SendEmailOptions {
  to: string
  subject: string
  html: string
}

// Notification emails go through Brevo (BREVO_API_KEY), or Resend (RESEND_API_KEY) if
// that is set instead. With neither, emails are skipped and the platform still works.
// EMAIL_FROM must be an address on a domain verified with the provider.
const FROM_NAME = process.env.EMAIL_FROM_NAME || "UniConnect"
const FROM_EMAIL = process.env.EMAIL_FROM

export async function sendEmail({ to, subject, html }: SendEmailOptions): Promise<void> {
  // Names end up in the subject; strip line breaks so they can't add headers.
  const cleanSubject = subject.replace(/[\r\n]+/g, " ").slice(0, 200)
  try {
    if (process.env.BREVO_API_KEY && FROM_EMAIL) {
      const res = await fetch("https://api.brevo.com/v3/smtp/email", {
        method: "POST",
        headers: { "api-key": process.env.BREVO_API_KEY, "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ sender: { name: FROM_NAME, email: FROM_EMAIL }, to: [{ email: to }], subject: cleanSubject, htmlContent: html }),
      })
      if (!res.ok) console.error("Brevo email failed:", res.status, (await res.text()).slice(0, 300))
      return
    }
    if (process.env.RESEND_API_KEY && FROM_EMAIL) {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
        body: JSON.stringify({ from: `${FROM_NAME} <${FROM_EMAIL}>`, to, subject: cleanSubject, html }),
      })
      if (!res.ok) console.error("Resend email failed:", res.status, (await res.text()).slice(0, 300))
    }
  } catch (e) {
    // Never fail the main request because an email couldn't be sent.
    console.error("email send failed:", (e as Error).message)
  }
}

/** Base URL for links in emails: NEXT_PUBLIC_SITE_URL, else the Vercel production URL. */
export function platformUrl(): string {
  return siteUrl()
}

// User-supplied text (names, topics, message previews) must be escaped before it goes into HTML.
function esc(value: string): string {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;")
}

// ── Email templates ──────────────────────────────────────────────────────────

export function connectionRequestEmail(senderName: string, platformUrl: string) {
  return {
    subject: `${senderName} wants to connect with you on UniConnect`,
    html: `
      <div style="font-family:sans-serif;max-width:520px;margin:0 auto;padding:32px 24px;color:#1e293b">
        <div style="display:flex;align-items:center;gap:10px;margin-bottom:28px">
          <div style="width:36px;height:36px;background:#4f46e5;border-radius:8px;display:flex;align-items:center;justify-content:center">
            <span style="color:white;font-size:18px">✦</span>
          </div>
          <span style="font-size:18px;font-weight:700;color:#1e293b">UniConnect</span>
        </div>
        <h2 style="margin:0 0 8px;font-size:22px;font-weight:700">New connection request</h2>
        <p style="margin:0 0 24px;color:#64748b;font-size:15px">
          <strong style="color:#1e293b">${esc(senderName)}</strong> wants to connect with you on UniConnect AI.
        </p>
        <a href="${platformUrl}/notifications"
          style="display:inline-block;background:#4f46e5;color:white;text-decoration:none;padding:12px 24px;border-radius:8px;font-weight:600;font-size:14px">
          View Request
        </a>
        <hr style="border:none;border-top:1px solid #e2e8f0;margin:32px 0" />
        <p style="color:#94a3b8;font-size:12px;margin:0">
          You received this because you have an account on UniConnect AI.<br>
          <a href="${platformUrl}" style="color:#4f46e5">Visit platform</a>
        </p>
      </div>`,
  }
}

export function connectionAcceptedEmail(acceptorName: string, platformUrl: string, recipientRole = "student") {
  return {
    subject: `${acceptorName} accepted your connection request`,
    html: `
      <div style="font-family:sans-serif;max-width:520px;margin:0 auto;padding:32px 24px;color:#1e293b">
        <div style="display:flex;align-items:center;gap:10px;margin-bottom:28px">
          <div style="width:36px;height:36px;background:#4f46e5;border-radius:8px;display:flex;align-items:center;justify-content:center">
            <span style="color:white;font-size:18px">✦</span>
          </div>
          <span style="font-size:18px;font-weight:700;color:#1e293b">UniConnect</span>
        </div>
        <h2 style="margin:0 0 8px;font-size:22px;font-weight:700">Connection accepted 🎉</h2>
        <p style="margin:0 0 24px;color:#64748b;font-size:15px">
          <strong style="color:#1e293b">${esc(acceptorName)}</strong> accepted your connection request. You can now message each other directly.
        </p>
        <a href="${platformUrl}/${recipientRole}/messages"
          style="display:inline-block;background:#4f46e5;color:white;text-decoration:none;padding:12px 24px;border-radius:8px;font-weight:600;font-size:14px">
          Send a Message
        </a>
        <hr style="border:none;border-top:1px solid #e2e8f0;margin:32px 0" />
        <p style="color:#94a3b8;font-size:12px;margin:0">UniConnect AI · <a href="${platformUrl}" style="color:#4f46e5">Visit platform</a></p>
      </div>`,
  }
}

export function newMessageEmail(senderName: string, preview: string, platformUrl: string, recipientRole = "student") {
  return {
    subject: `New message from ${senderName} on UniConnect`,
    html: `
      <div style="font-family:sans-serif;max-width:520px;margin:0 auto;padding:32px 24px;color:#1e293b">
        <div style="display:flex;align-items:center;gap:10px;margin-bottom:28px">
          <div style="width:36px;height:36px;background:#4f46e5;border-radius:8px;display:flex;align-items:center;justify-content:center">
            <span style="color:white;font-size:18px">✦</span>
          </div>
          <span style="font-size:18px;font-weight:700;color:#1e293b">UniConnect</span>
        </div>
        <h2 style="margin:0 0 8px;font-size:22px;font-weight:700">New message</h2>
        <p style="margin:0 0 16px;color:#64748b;font-size:15px">
          <strong style="color:#1e293b">${esc(senderName)}</strong> sent you a message:
        </p>
        <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:16px;margin-bottom:24px;color:#475569;font-size:14px;font-style:italic">
          "${esc(preview.length > 200 ? preview.slice(0, 200) + "…" : preview)}"
        </div>
        <a href="${platformUrl}/${recipientRole}/messages"
          style="display:inline-block;background:#4f46e5;color:white;text-decoration:none;padding:12px 24px;border-radius:8px;font-weight:600;font-size:14px">
          Reply
        </a>
        <hr style="border:none;border-top:1px solid #e2e8f0;margin:32px 0" />
        <p style="color:#94a3b8;font-size:12px;margin:0">UniConnect AI · <a href="${platformUrl}" style="color:#4f46e5">Visit platform</a></p>
      </div>`,
  }
}

export function mentorRequestEmail(menteeName: string, topic: string, platformUrl: string) {
  return {
    subject: `${menteeName} requested a mentoring session on UniConnect`,
    html: `
      <div style="font-family:sans-serif;max-width:520px;margin:0 auto;padding:32px 24px;color:#1e293b">
        <div style="display:flex;align-items:center;gap:10px;margin-bottom:28px">
          <div style="width:36px;height:36px;background:#4f46e5;border-radius:8px;display:flex;align-items:center;justify-content:center">
            <span style="color:white;font-size:18px">✦</span>
          </div>
          <span style="font-size:18px;font-weight:700;color:#1e293b">UniConnect</span>
        </div>
        <h2 style="margin:0 0 8px;font-size:22px;font-weight:700">New mentoring request</h2>
        <p style="margin:0 0 8px;color:#64748b;font-size:15px">
          <strong style="color:#1e293b">${esc(menteeName)}</strong> has requested a mentoring session with you.
        </p>
        ${topic ? `<p style="margin:0 0 24px;color:#64748b;font-size:14px">Topic: <em>${esc(topic)}</em></p>` : ""}
        <a href="${platformUrl}/alumni/mentoring"
          style="display:inline-block;background:#4f46e5;color:white;text-decoration:none;padding:12px 24px;border-radius:8px;font-weight:600;font-size:14px">
          Review Request
        </a>
        <hr style="border:none;border-top:1px solid #e2e8f0;margin:32px 0" />
        <p style="color:#94a3b8;font-size:12px;margin:0">UniConnect AI · <a href="${platformUrl}" style="color:#4f46e5">Visit platform</a></p>
      </div>`,
  }
}
