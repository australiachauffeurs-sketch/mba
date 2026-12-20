"use client";

import { useState, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { createBrowserClient } from "@supabase/ssr";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Eye, EyeOff, Loader2, AlertCircle } from "lucide-react";
import { DEMO_ACCOUNTS, DEMO_PASSWORD, DEMO_LOGIN_ENABLED } from "@/lib/demo-accounts";
import { ensureProfile } from "@/lib/profile-setup";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTo = searchParams.get("redirectTo") || "";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [demoLoading, setDemoLoading] = useState<string | null>(null);

  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    await signIn(email, password);
  }

  async function handleDemoLogin(demoEmail: string) {
    setEmail(demoEmail);
    setPassword(DEMO_PASSWORD);
    setDemoLoading(demoEmail);
    await signIn(demoEmail, DEMO_PASSWORD);
    setDemoLoading(null);
  }

  async function signIn(email: string, password: string) {
    setError("");
    setLoading(true);

    const { error: authError } = await supabase.auth.signInWithPassword({ email, password });

    if (authError) {
      setError(authError.message === "Invalid login credentials"
        ? "Incorrect email or password. Please try again."
        : authError.message);
      setLoading(false);
      return;
    }

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { setError("Login failed. Please try again."); setLoading(false); return; }

    // Creates the profile from the sign-up form data on the first sign-in after email confirmation.
    let role: string;
    try {
      role = (await ensureProfile(supabase, user)) || "student";
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load your profile.");
      setLoading(false);
      return;
    }
    // /admin pages are also guarded by the admin password, so sending users back there is safe.
    const backToAllowed = redirectTo.startsWith(`/${role}`) || redirectTo.startsWith("/admin");
    const dest = redirectTo && backToAllowed ? redirectTo : `/${role}`;
    window.location.assign(dest);
  }

  return (
    <div className="bg-white/95 backdrop-blur-sm rounded-3xl shadow-2xl p-8 border border-white/20">
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-slate-900">Welcome back</h2>
        <p className="text-slate-500 text-sm mt-1.5">Sign in to your UniConnect AI account</p>
      </div>

      {error && (
        <div className="flex items-start gap-3 bg-red-50 border border-red-200 rounded-xl p-3.5 mb-5 text-sm text-red-700">
          <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />{error}
        </div>
      )}

      <form onSubmit={handleLogin} className="space-y-5">
        <Input
          label="Email address"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@university.edu"
          required
          autoComplete="email"
        />

        <div className="space-y-1.5">
          <label className="block text-sm font-medium text-slate-700">
            Password<span className="text-red-500 ml-0.5">*</span>
          </label>
          <div className="relative">
            <input
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              required
              autoComplete="current-password"
              className="w-full px-4 py-2.5 pr-11 text-sm border border-slate-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-indigo-200 focus:border-indigo-400"
            />
            <button type="button" onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
          <div className="flex justify-end">
            <Link href="/auth/forgot-password" className="text-xs text-indigo-600 hover:underline">
              Forgot password?
            </Link>
          </div>
        </div>

        <Button type="submit" size="lg" className="w-full" disabled={loading}>
          {loading ? <><Loader2 className="w-4 h-4 animate-spin" /> Signing in…</> : "Sign in"}
        </Button>
      </form>

      <div className="mt-6 pt-6 border-t border-slate-100 text-center">
        <p className="text-sm text-slate-500">
          Don&apos;t have an account?{" "}
          <Link href="/auth/signup" className="text-indigo-600 font-medium hover:underline">
            Create your profile
          </Link>
        </p>
      </div>

      {DEMO_LOGIN_ENABLED && (
      <div className="mt-6">
        <p className="text-xs text-center text-slate-400 mb-3">Quick demo access</p>
        <div className="grid grid-cols-2 gap-2">
          {DEMO_ACCOUNTS.map((d) => (
            <button key={d.role} type="button" disabled={loading} onClick={() => handleDemoLogin(d.email)}
              className="text-xs px-3 py-2 border border-slate-200 rounded-lg text-slate-600 hover:bg-slate-50 hover:border-indigo-300 transition-colors text-left disabled:opacity-60 disabled:cursor-wait">
              <span className="font-medium text-slate-800 flex items-center gap-1.5">
                {d.role}
                {demoLoading === d.email && <Loader2 className="w-3 h-3 animate-spin" />}
              </span>
              <br />
              <span className="text-slate-400 truncate block">{d.email.split("@")[0]}</span>
            </button>
          ))}
        </div>
      </div>
      )}
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={
      <div className="bg-white/95 backdrop-blur-sm rounded-3xl shadow-2xl p-8 border border-white/20 flex items-center justify-center min-h-[400px]">
        <Loader2 className="w-6 h-6 text-indigo-500 animate-spin" />
      </div>
    }>
      <LoginForm />
    </Suspense>
  );
}
