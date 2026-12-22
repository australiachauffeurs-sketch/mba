export type UserRole = "student" | "alumni" | "faculty" | "investor" | "admin" | "organisation";

/** Shared columns of public.profiles. Role details live in <role>_profiles tables. */
export interface Profile {
  id: string;
  user_id: string;
  role: UserRole;
  full_name: string;
  email: string;
  avatar_url?: string | null;
  headline?: string | null;
  bio?: string | null;
  location?: string | null;
  linkedin_url?: string | null;
  suspended_at?: string | null;
  created_at: string;
  updated_at: string;
}
