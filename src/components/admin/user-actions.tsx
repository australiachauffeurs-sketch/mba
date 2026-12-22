"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Loader2, MoreHorizontal } from "lucide-react";
import { changeRole, deleteMember, setSuspended, setVerified } from "@/app/admin/(panel)/moderation-actions";

const ROLES = ["student", "alumni", "faculty", "investor", "organisation"];
const VERIFIABLE = ["faculty", "investor", "organisation"];

export function UserActions({ user }: {
  user: { id: string; full_name: string; role: string; suspended: boolean; verified: boolean };
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [pending, start] = useTransition();
  const [message, setMessage] = useState<{ text: string; error: boolean } | null>(null);

  if (user.role === "admin") return <span className="text-xs text-slate-300">—</span>;

  function act(fn: () => Promise<{ ok: boolean; error?: string; note?: string }>, done: string) {
    setOpen(false);
    start(async () => {
      const r = await fn();
      setMessage(r.ok ? { text: r.note ?? done, error: false } : { text: r.error ?? "Failed", error: true });
      router.refresh();
    });
  }

  return (
    <div className="relative flex items-center justify-end gap-2">
      {message && <span className={`text-xs max-w-[220px] text-right ${message.error ? "text-red-600" : "text-green-700"}`}>{message.text}</span>}
      <button
        onClick={() => setOpen((o) => !o)}
        disabled={pending}
        aria-label={`Actions for ${user.full_name}`}
        className="p-1.5 rounded-md hover:bg-slate-100 text-slate-500"
      >
        {pending ? <Loader2 className="w-4 h-4 animate-spin" /> : <MoreHorizontal className="w-4 h-4" />}
      </button>
      {open && (
        <div className="absolute right-0 top-8 z-20 w-56 bg-white border border-slate-200 rounded-xl shadow-lg py-1 text-sm">
          {VERIFIABLE.includes(user.role) && (
            <button className="w-full text-left px-3 py-2 hover:bg-slate-50"
              onClick={() => act(() => setVerified(user.id, !user.verified), user.verified ? "Badge removed" : "Verified")}>
              {user.verified ? "Remove Verified badge" : "Mark as verified"}
            </button>
          )}
          <div className="px-3 py-2">
            <label className="text-xs text-slate-500 block mb-1" htmlFor={`role-${user.id}`}>Change role</label>
            <select id={`role-${user.id}`} defaultValue={user.role}
              onChange={(e) => {
                const role = e.target.value;
                if (role !== user.role && window.confirm(`Change ${user.full_name} from ${user.role} to ${role}?`)) {
                  act(() => changeRole(user.id, role), `Role changed to ${role}`);
                }
              }}
              className="w-full border border-slate-200 rounded-md px-2 py-1 text-sm bg-white">
              {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
            </select>
          </div>
          <button className="w-full text-left px-3 py-2 hover:bg-slate-50"
            onClick={() => {
              if (user.suspended || window.confirm(`Suspend ${user.full_name}? They'll be signed out and can't sign in until you unsuspend them.`)) {
                act(() => setSuspended(user.id, !user.suspended), user.suspended ? "Unsuspended" : "Suspended");
              }
            }}>
            {user.suspended ? "Unsuspend" : "Suspend"}
          </button>
          <button className="w-full text-left px-3 py-2 hover:bg-red-50 text-red-600"
            onClick={() => {
              const name = window.prompt(`This permanently deletes ${user.full_name}'s account, profile, connections and messages. It can't be undone.\n\nType their full name to confirm:`);
              if (name !== null) act(() => deleteMember(user.id, name), "Deleted");
            }}>
            Delete account…
          </button>
        </div>
      )}
    </div>
  );
}
