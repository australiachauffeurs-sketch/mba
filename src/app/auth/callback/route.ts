import { createClient } from "@/lib/supabase/server";
import { ensureProfile } from "@/lib/profile-setup";
import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const nextParam = searchParams.get("next") ?? "";
  // Only follow same-site paths ("/x", not "//other-site.com").
  const safeNext = nextParam.startsWith("/") && !nextParam.startsWith("//") ? nextParam : null;

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      // First visit after confirming the email: create the profile from the sign-up data.
      let role: string | null = null;
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        try {
          role = await ensureProfile(supabase, user);
        } catch (e) {
          console.error("auth/callback: profile setup failed", e);
          return NextResponse.redirect(`${origin}/auth/login?error=profile_setup_failed`);
        }
      }
      return NextResponse.redirect(`${origin}${safeNext ?? (role ? `/${role}` : "/")}`);
    }
  }

  return NextResponse.redirect(`${origin}/auth/login?error=callback_failed`);
}
