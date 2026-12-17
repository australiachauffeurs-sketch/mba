"use server";

import { cookies } from "next/headers";
import {
  ADMIN_COOKIE,
  ADMIN_SESSION_MAX_AGE,
  checkAdminPassword,
  createAdminSessionToken,
} from "@/lib/admin-session";

export async function adminLogin(password: string): Promise<{ ok: boolean }> {
  if (typeof password !== "string" || !(await checkAdminPassword(password))) {
    return { ok: false };
  }

  const token = await createAdminSessionToken();
  if (!token) return { ok: false };

  const cookieStore = await cookies();
  cookieStore.set(ADMIN_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: ADMIN_SESSION_MAX_AGE,
    path: "/",
  });

  return { ok: true };
}

export async function adminLogout(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(ADMIN_COOKIE);
}
