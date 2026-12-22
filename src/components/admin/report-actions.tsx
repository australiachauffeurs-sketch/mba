"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { resolveReport } from "@/app/admin/(panel)/moderation-actions";

export function ReportActions({ reportId, hasMessage }: { reportId: string; hasMessage: boolean }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [note, setNote] = useState("");
  const [error, setError] = useState<string | null>(null);

  function act(outcome: "resolved" | "dismissed", deleteMessage = false) {
    if (deleteMessage && !window.confirm("Delete this message for both members? This can't be undone.")) return;
    start(async () => {
      const r = await resolveReport(reportId, outcome, deleteMessage, note);
      if (!r.ok) setError(r.error);
      else router.refresh();
    });
  }

  return (
    <div className="flex items-center gap-2 flex-wrap pt-1">
      <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Note (optional)"
        className="flex-1 min-w-[180px] text-sm border border-slate-200 rounded-md px-2 py-1" />
      {hasMessage && (
        <button onClick={() => act("resolved", true)} disabled={pending} className="text-xs font-medium bg-red-600 text-white px-3 py-1.5 rounded-md disabled:opacity-50">Delete message</button>
      )}
      <button onClick={() => act("resolved")} disabled={pending} className="text-xs font-medium bg-slate-900 text-white px-3 py-1.5 rounded-md disabled:opacity-50">Mark resolved</button>
      <button onClick={() => act("dismissed")} disabled={pending} className="text-xs font-medium border border-slate-200 px-3 py-1.5 rounded-md disabled:opacity-50">Dismiss</button>
      {pending && <Loader2 className="w-4 h-4 animate-spin text-slate-400" />}
      {error && <span className="text-xs text-red-600">{error}</span>}
    </div>
  );
}
