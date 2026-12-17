import type { SupabaseClient, User } from "@supabase/supabase-js";

// Sign-up flow
// ------------
// Email confirmation is on, so supabase.auth.signUp() returns no session and
// row-level security rejects any profile insert made at that moment. Instead,
// the sign-up form stores the profile in the auth user's metadata, and
// ensureProfile() writes the real rows the first time the user has a session:
// on the email-confirmation callback, or on their first sign-in.

export const ROLES = ["student", "alumni", "faculty", "investor", "organisation"] as const;
export type Role = (typeof ROLES)[number];

const DETAIL_TABLE: Record<Role, string> = {
  student: "student_profiles",
  alumni: "alumni_profiles",
  faculty: "faculty_profiles",
  investor: "investor_profiles",
  organisation: "organisation_profiles",
};

type Row = Record<string, unknown>;

interface PendingProfile {
  profile?: Row;
  details?: Row;
}

function isRole(value: unknown): value is Role {
  return typeof value === "string" && (ROLES as readonly string[]).includes(value);
}

export async function registerAccount(
  supabase: SupabaseClient,
  input: { email: string; password: string; role: Role; fullName: string; profile: Row; details: Row }
): Promise<{ needsEmailConfirmation: boolean }> {
  const pending: PendingProfile = { profile: input.profile, details: input.details };

  const { data, error } = await supabase.auth.signUp({
    email: input.email,
    password: input.password,
    options: {
      data: { full_name: input.fullName, role: input.role, pending_profile: pending },
      emailRedirectTo: `${window.location.origin}/auth/callback?next=/${input.role}`,
    },
  });

  if (error) throw new Error(error.message);
  if (!data.user) throw new Error("Sign-up failed. Please try again.");
  // With confirmations on, Supabase answers a sign-up for an existing email
  // with a user that has no identities instead of an error.
  if (data.user.identities && data.user.identities.length === 0) {
    throw new Error("An account with this email already exists. Please sign in instead.");
  }

  if (data.session) {
    await ensureProfile(supabase, data.user);
    return { needsEmailConfirmation: false };
  }
  return { needsEmailConfirmation: true };
}

/**
 * Makes sure the signed-in user has a profile row, creating it from the data
 * saved at sign-up if needed. Returns the user's role, or null if unknown.
 * Must be called with a client that has the user's session.
 */
export async function ensureProfile(supabase: SupabaseClient, user: User): Promise<Role | string | null> {
  const { data: existing, error: readError } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();
  if (readError) throw new Error(`Could not load your profile: ${readError.message}`);
  if (existing?.role) return existing.role as string;

  const meta = (user.user_metadata ?? {}) as Row;
  const role = meta.role;
  if (!isRole(role)) return null;

  const pending = (meta.pending_profile ?? {}) as PendingProfile;

  const { error: profileError } = await supabase.from("profiles").upsert(
    {
      ...(pending.profile ?? {}),
      id: user.id,
      user_id: user.id,
      role,
      full_name: (meta.full_name as string) || user.email,
      email: user.email,
      is_profile_complete: Boolean(pending.profile),
    },
    { onConflict: "id" }
  );
  if (profileError) throw new Error(`Could not save your profile: ${profileError.message}`);

  const { error: detailError } = await supabase
    .from(DETAIL_TABLE[role])
    .upsert({ ...(pending.details ?? {}), profile_id: user.id }, { onConflict: "profile_id" });
  if (detailError) throw new Error(`Could not save your profile details: ${detailError.message}`);

  // The profile is saved; drop the copy (phone, date of birth…) from auth metadata.
  if (meta.pending_profile) {
    await supabase.auth.updateUser({ data: { pending_profile: null } });
  }

  return role;
}
