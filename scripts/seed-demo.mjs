// Creates (or refreshes) the four demo accounts used by "Quick demo access"
// on the login page. Safe to run again: existing accounts are updated, not duplicated.
//
//   node --env-file=.env.local scripts/seed-demo.mjs
//
// Needs NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY.
// Keep DEMO_PASSWORD and the emails in sync with src/lib/demo-accounts.ts.

import { createClient } from "@supabase/supabase-js";

const DEMO_PASSWORD = "Demo@2026!";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !serviceKey) {
  console.error("Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY first.");
  process.exit(1);
}

const supabase = createClient(url, serviceKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

const accounts = [
  {
    email: "priya.sharma@mba.edu",
    profile: {
      role: "student",
      full_name: "Priya Sharma",
      headline: "MBA Candidate | Aspiring Fintech Founder",
      bio: "Passionate about financial inclusion and building tech-first solutions for emerging markets.",
      location: "New York, NY",
    },
    table: "student_profiles",
    details: {
      program: "MBA",
      specialization: "Finance & Entrepreneurship",
      graduation_year: 2026,
      batch_year: 2024,
      career_goals: "Build a fintech startup focused on emerging market payments",
      career_goal: "founder",
      industries_of_interest: ["Fintech", "Banking", "Emerging Markets"],
      interests: ["Fintech", "Payments", "Emerging Markets"],
      skills: ["Product Strategy", "Financial Modeling", "Python", "UX Research"],
      looking_for: ["Mentorship", "Co-founder", "Investors"],
      startup_interest: true,
      internship_seeking: true,
      work_experience_years: 4,
      previous_company: "Stripe",
      previous_role: "Product Analyst",
    },
  },
  {
    email: "sarah.chen@paybridgefintech.com",
    profile: {
      role: "alumni",
      full_name: "Sarah Chen",
      headline: "Co-founder & CEO at PayBridge | MBA '18",
      bio: "Built PayBridge from 0 to $50M ARR. Passionate about mentoring the next generation of fintech founders.",
      location: "San Francisco, CA",
    },
    table: "alumni_profiles",
    details: {
      graduation_year: 2018,
      batch_year: 2016,
      current_company: "PayBridge",
      company: "PayBridge",
      current_title: "Co-founder & CEO",
      job_title: "Co-founder & CEO",
      industry: "Fintech",
      years_of_experience: 12,
      expertise: ["Fintech", "Fundraising", "Go-to-Market", "Emerging Markets"],
      expertise_areas: ["Fintech", "Fundraising", "Go-to-Market", "Emerging Markets"],
      areas_of_expertise: ["Fintech", "Fundraising", "Go-to-Market", "Emerging Markets"],
      mentoring_topics: ["Starting a company", "Raising a seed round", "Fintech careers"],
      open_to_mentoring: true,
      open_to_mentor: true,
      hiring: true,
      open_to_hire: true,
      hiring_roles: ["Product Manager", "Strategy Associate"],
    },
  },
  {
    email: "d.kumar@university.edu",
    profile: {
      role: "faculty",
      full_name: "Dr. Dev Kumar",
      headline: "Professor of Finance | Fintech & Market Microstructure",
      bio: "Researches digital payments, financial inclusion and market design. Advises student ventures in fintech.",
      location: "New York, NY",
    },
    table: "faculty_profiles",
    details: {
      department: "Finance",
      designation: "Professor",
      title: "Professor of Finance",
      joining_year: 2012,
      research_areas: ["Fintech", "Digital Payments", "Financial Inclusion", "Market Microstructure"],
      courses_taught: ["Corporate Finance", "Fintech Strategy", "Venture Capital"],
      publications_count: 42,
      h_index: 18,
      open_to_collaboration: true,
      open_to_collaborate: true,
    },
  },
  {
    email: "r.tanaka@asiacapital.vc",
    profile: {
      role: "investor",
      full_name: "Rei Tanaka",
      headline: "Partner at Asia Capital Ventures | Seed & Series A",
      bio: "Backs early-stage fintech and B2B software founders across Asia and emerging markets.",
      location: "Singapore",
    },
    table: "investor_profiles",
    details: {
      firm: "Asia Capital Ventures",
      firm_location: "Singapore",
      investment_thesis: "Seed and Series A fintech and B2B SaaS in Asia and emerging markets.",
      thesis_description: "Seed and Series A fintech and B2B SaaS in Asia and emerging markets.",
      industries: ["Fintech", "B2B SaaS", "AI/ML"],
      stages: ["Seed", "Series A"],
      stage_focus: ["Seed", "Series A"],
      geography: ["Asia", "Emerging Markets"],
      geographies: ["Asia", "Emerging Markets"],
      ticket_size_min: 250000,
      ticket_size_max: 2000000,
      check_size_min: 250000,
      check_size_max: 2000000,
      aum_range: "$100M–$250M",
      portfolio_count: 24,
    },
  },
];

async function findUserByEmail(email) {
  for (let page = 1; page < 50; page++) {
    const { data, error } = await supabase.auth.admin.listUsers({ page, perPage: 200 });
    if (error) throw error;
    const user = data.users.find((u) => u.email?.toLowerCase() === email);
    if (user) return user;
    if (data.users.length < 200) return null;
  }
  return null;
}

async function ensureUser(email, fullName, role) {
  const existing = await findUserByEmail(email);
  const attrs = {
    password: DEMO_PASSWORD,
    email_confirm: true,
    user_metadata: { full_name: fullName, role, demo: true },
  };
  if (existing) {
    const { error } = await supabase.auth.admin.updateUserById(existing.id, attrs);
    if (error) throw error;
    return { id: existing.id, created: false };
  }
  const { data, error } = await supabase.auth.admin.createUser({ email, ...attrs });
  if (error) throw error;
  return { id: data.user.id, created: true };
}

let failed = false;
for (const a of accounts) {
  try {
    const { id, created } = await ensureUser(a.email, a.profile.full_name, a.profile.role);

    // The app treats profiles.id as the auth user id; user_id is the same value.
    const { error: pErr } = await supabase.from("profiles").upsert(
      { id, user_id: id, email: a.email, is_profile_complete: true, ...a.profile },
      { onConflict: "id" }
    );
    if (pErr) throw pErr;

    const { error: dErr } = await supabase
      .from(a.table)
      .upsert({ profile_id: id, ...a.details }, { onConflict: "profile_id" });
    if (dErr) throw dErr;

    console.log(`${created ? "created" : "updated"}  ${a.profile.role.padEnd(8)} ${a.email}`);
  } catch (err) {
    failed = true;
    console.error(`FAILED   ${a.profile.role.padEnd(8)} ${a.email}: ${err.message ?? err}`);
  }
}
process.exit(failed ? 1 : 0);
