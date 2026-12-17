// Signed admin session cookie, verifiable in both the proxy and server code.
// The cookie holds "<expiry ms>.<HMAC-SHA256 of expiry>", so it cannot be forged
// without the server secret. Uses Web Crypto so it runs in any runtime.

export const ADMIN_COOKIE = "admin_session";
export const ADMIN_SESSION_MAX_AGE = 60 * 60 * 8; // 8 hours, in seconds

const encoder = new TextEncoder();

function getSecret(): string | null {
  return process.env.ADMIN_SESSION_SECRET || process.env.ADMIN_PASSWORD || null;
}

async function hmac(secret: string, data: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const sig = await crypto.subtle.sign("HMAC", key, encoder.encode(data));
  return Buffer.from(sig).toString("base64url");
}

function constantTimeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

/** Checks a submitted password against ADMIN_PASSWORD. No password set → admin is disabled. */
export async function checkAdminPassword(password: string): Promise<boolean> {
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected) return false;
  // Compare HMACs so the comparison time doesn't depend on the password.
  const [a, b] = await Promise.all([hmac(expected, password), hmac(expected, expected)]);
  return constantTimeEqual(a, b);
}

export async function createAdminSessionToken(): Promise<string | null> {
  const secret = getSecret();
  if (!secret) return null;
  const expiry = String(Date.now() + ADMIN_SESSION_MAX_AGE * 1000);
  return `${expiry}.${await hmac(secret, expiry)}`;
}

export async function verifyAdminSessionToken(token: string | undefined): Promise<boolean> {
  const secret = getSecret();
  if (!secret || !token) return false;
  const [expiry, sig] = token.split(".");
  if (!expiry || !sig || !/^\d+$/.test(expiry)) return false;
  if (Number(expiry) < Date.now()) return false;
  return constantTimeEqual(sig, await hmac(secret, expiry));
}
