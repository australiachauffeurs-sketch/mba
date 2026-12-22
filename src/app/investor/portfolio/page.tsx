"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { createBrowserClient } from "@supabase/ssr";
import { LoadError } from "@/components/ui/load-error";
import { Topbar } from "@/components/layout/topbar";
import { Card, CardContent } from "@/components/ui/card";
import { Briefcase, Loader2, Building2, TrendingUp, MessageSquare } from "lucide-react";
import { STAGE_LABELS } from "@/lib/startups";

interface PortfolioCompany {
  id: string;
  name: string;
  sector: string | null;
  stage: string | null;
  tagline: string | null;
  raising: boolean | null;
  founder_name: string;
  founder_id: string;
}

const supabase = createBrowserClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

/**
 * Startups whose founders the investor is connected with (either side sent the
 * request). This is the investor's working portfolio and pipeline on UniConnect;
 * investment amounts aren't tracked here.
 */
export default function PortfolioPage() {
  const [portfolio, setPortfolio] = useState<PortfolioCompany[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { setLoading(false); return; }
      const fail = (e: { message: string }) => {
        console.error("portfolio load failed:", e.message);
        setLoadError("Some information couldn't be loaded. Reload the page to try again.");
      };

      const { data: conns, error: connErr } = await supabase
        .from("connections")
        .select("requester_id, recipient_id")
        .eq("status", "accepted")
        .or(`requester_id.eq.${user.id},recipient_id.eq.${user.id}`);
      if (connErr) fail(connErr);

      const founderIds = [...new Set((conns ?? []).map((c) => (c.requester_id === user.id ? c.recipient_id : c.requester_id)))];
      if (founderIds.length === 0) { setLoading(false); return; }

      const { data: startups, error: stErr } = await supabase
        .from("startups")
        .select("id, name, tagline, sector, stage, raising, founder_id, founder:founder_id(full_name)")
        .in("founder_id", founderIds)
        .order("created_at", { ascending: false });
      if (stErr) fail(stErr);

      setPortfolio((startups ?? []).map((s) => {
        const founder = (Array.isArray(s.founder) ? s.founder[0] : s.founder) as { full_name?: string } | null;
        return {
          id: s.id, name: s.name ?? "", sector: s.sector, stage: s.stage, tagline: s.tagline, raising: s.raising,
          founder_name: founder?.full_name ?? "Unknown", founder_id: s.founder_id,
        };
      }));
      setLoading(false);
    }
    load();
  }, []);

  const sectors = new Set(portfolio.map((p) => p.sector).filter(Boolean)).size;
  const raising = portfolio.filter((p) => p.raising).length;

  return (
    <>
      <Topbar title="Portfolio" subtitle="Startups whose founders you're connected with" />
      <main className="flex-1 p-6 space-y-6">
        <LoadError message={loadError} />
        <div className="grid grid-cols-3 gap-4">
          {[
            { label: "Companies", value: portfolio.length, color: "text-indigo-600" },
            { label: "Sectors", value: sectors, color: "text-green-600" },
            { label: "Raising now", value: raising, color: "text-amber-600" },
          ].map((s) => (
            <Card key={s.label}>
              <CardContent className="p-5 flex items-center gap-4">
                <div className="w-10 h-10 bg-slate-50 rounded-lg flex items-center justify-center">
                  <TrendingUp className={`w-5 h-5 ${s.color}`} />
                </div>
                <div>
                  <p className="text-2xl font-bold text-slate-900">{s.value}</p>
                  <p className="text-xs text-slate-500">{s.label}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-6 h-6 animate-spin text-indigo-500" />
          </div>
        ) : portfolio.length === 0 ? (
          <Card>
            <CardContent className="p-16 flex flex-col items-center text-center">
              <div className="w-16 h-16 bg-indigo-50 rounded-2xl flex items-center justify-center mb-4">
                <Briefcase className="w-8 h-8 text-indigo-400" />
              </div>
              <p className="font-semibold text-slate-800 text-lg">No companies yet</p>
              <p className="text-sm text-slate-500 mt-2 max-w-sm">
                When you connect with a founder, their startups appear here. Find founders in{" "}
                <Link href="/investor/dealflow" className="text-indigo-600 hover:underline">Deal Flow</Link>.
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {portfolio.map((company) => (
              <Card key={company.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-5">
                  <div className="flex items-start gap-3 mb-3">
                    <div className="w-10 h-10 rounded-lg bg-indigo-100 flex items-center justify-center flex-shrink-0">
                      <Building2 className="w-5 h-5 text-indigo-600" />
                    </div>
                    <div>
                      <p className="font-semibold text-slate-900">{company.name}</p>
                      {company.tagline && <p className="text-xs text-slate-500 mt-0.5 line-clamp-1">{company.tagline}</p>}
                    </div>
                  </div>
                  <div className="flex gap-2 mb-3 flex-wrap">
                    {company.sector && <span className="text-xs bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded-full">{company.sector}</span>}
                    {company.stage && <span className="text-xs bg-amber-50 text-amber-700 px-2 py-0.5 rounded-full">{STAGE_LABELS[company.stage] ?? company.stage}</span>}
                    {company.raising && <span className="text-xs bg-green-50 text-green-700 px-2 py-0.5 rounded-full">Raising</span>}
                  </div>
                  <div className="flex items-center justify-between">
                    <p className="text-xs text-slate-400">Founder: {company.founder_name}</p>
                    <Link href={`/investor/messages?with=${company.founder_id}`} className="text-xs text-indigo-600 hover:underline inline-flex items-center gap-1">
                      <MessageSquare className="w-3 h-3" /> Message
                    </Link>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </main>
    </>
  );
}
