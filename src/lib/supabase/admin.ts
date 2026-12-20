import "server-only";
import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { ADMIN_COOKIE, verifyAdminSessionToken } from "@/lib/admin-session";

/**
 * Service-role client: bypasses row-level security. Server-only.
 * Use it only after checking the caller may see everything (admin pages),
 * or for narrow system lookups (e.g. an email address to send a notification).
 */
export function createServiceClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error("SUPABASE_SERVICE_ROLE_KEY is not configured");
  return createClient(url, key, { auth: { autoRefreshToken: false, persistSession: false } });
}

/** Throws unless the request carries a valid admin session. */
export async function assertAdmin(): Promise<void> {
  const cookieStore = await cookies();
  if (!(await verifyAdminSessionToken(cookieStore.get(ADMIN_COOKIE)?.value))) {
    throw new Error("Admin session required");
  }
}

/** Service-role client for admin pages and admin server actions. */
export async function createAdminDataClient() {
  await assertAdmin();
  return createServiceClient();
}
