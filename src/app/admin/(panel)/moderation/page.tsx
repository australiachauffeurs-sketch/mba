import { createAdminDataClient } from "@/lib/supabase/admin";
import { ReportActions } from "@/components/admin/report-actions";

export const dynamic = "force-dynamic";

type Report = {
  id: string;
  reason: string;
  status: string;
  admin_note: string | null;
  created_at: string;
  message_id: string | null;
  reporter: { id: string; full_name: string; role: string } | null;
  reported: { id: string; full_name: string; role: string } | null;
  message: { content: string; created_at: string } | null;
};

export default async function ModerationPage() {
  const supabase = await createAdminDataClient();
  const { data, error } = await supabase
    .from("reports")
    .select("id, reason, status, admin_note, created_at, message_id, reporter:reporter_id(id, full_name, role), reported:reported_id(id, full_name, role), message:message_id(content, created_at)")
    .order("created_at", { ascending: false })
    .limit(200);
  const notReady = !!error && (error.code === "42P01" || error.code === "PGRST205");
  const reports = (data ?? []) as unknown as Report[];
  const open = reports.filter((r) => r.status === "open");
  const closed = reports.filter((r) => r.status !== "open");

  return (
    <div className="flex-1 overflow-y-auto">
      <header className="sticky top-0 z-10 bg-white border-b border-slate-200 px-6 py-4">
        <h1 className="text-lg font-bold text-slate-900">Moderation</h1>
        <p className="text-xs text-slate-400">Reports from members. Suspend or delete accounts from the Users page.</p>
      </header>
      <main className="p-6 space-y-6 max-w-5xl">
        {notReady ? (
          <p className="text-sm bg-amber-50 border border-amber-200 text-amber-900 rounded-xl p-4">
            Reporting isn&apos;t switched on yet. Run <code>supabase/migrations/20261222000001_hardening.sql</code> in the Supabase SQL editor.
          </p>
        ) : error ? (
          <p className="text-sm text-red-600">Couldn&apos;t load reports: {error.message}</p>
        ) : null}

        <section className="space-y-3">
          <h2 className="font-semibold text-slate-900">Open reports ({open.length})</h2>
          {open.length === 0 && !notReady && <p className="text-sm text-slate-500">Nothing to review.</p>}
          {open.map((r) => <ReportCard key={r.id} r={r} />)}
        </section>

        {closed.length > 0 && (
          <section className="space-y-3">
            <h2 className="font-semibold text-slate-900">Closed</h2>
            {closed.map((r) => <ReportCard key={r.id} r={r} />)}
          </section>
        )}
      </main>
    </div>
  );
}

function ReportCard({ r }: { r: Report }) {
  return (
    <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-2">
      <div className="flex items-start justify-between gap-4">
        <div className="text-sm">
          <p>
            <span className="font-semibold text-slate-900">{r.reporter?.full_name ?? "Deleted member"}</span>
            <span className="text-slate-500"> reported </span>
            <span className="font-semibold text-slate-900">{r.reported?.full_name ?? "a deleted member"}</span>
            {r.reported && <span className="text-xs text-slate-400"> ({r.reported.role})</span>}
          </p>
          <p className="text-xs text-slate-400">{new Date(r.created_at).toLocaleString("en-AU")}</p>
        </div>
        <span className={`text-xs px-2 py-0.5 rounded-full ${r.status === "open" ? "bg-amber-50 text-amber-700" : "bg-slate-100 text-slate-600"}`}>{r.status}</span>
      </div>
      <p className="text-sm text-slate-700"><span className="font-medium">Reason: </span>{r.reason}</p>
      {r.message ? (
        <blockquote className="text-sm text-slate-600 bg-slate-50 border-l-2 border-slate-300 px-3 py-2 whitespace-pre-wrap">{r.message.content}</blockquote>
      ) : r.message_id ? <p className="text-xs text-slate-400">The reported message was deleted.</p> : null}
      {r.admin_note && <p className="text-xs text-slate-500">Note: {r.admin_note}</p>}
      {r.status === "open" && <ReportActions reportId={r.id} hasMessage={!!r.message} />}
    </div>
  );
}
