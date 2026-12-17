// Public demo accounts shown under "Quick demo access" on the login page.
// They are created by scripts/seed-demo.mjs; keep the two in sync.
export const DEMO_PASSWORD = "Demo@2026!";

export const DEMO_ACCOUNTS = [
  { role: "Student", email: "priya.sharma@mba.edu" },
  { role: "Alumni", email: "sarah.chen@paybridgefintech.com" },
  { role: "Faculty", email: "d.kumar@university.edu" },
  { role: "Investor", email: "r.tanaka@asiacapital.vc" },
] as const;
