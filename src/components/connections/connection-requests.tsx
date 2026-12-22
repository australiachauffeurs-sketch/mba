"use client"

import { useEffect, useState } from "react"
import { Check, Loader2, UserPlus, X } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"

type Person = { id: string; full_name: string | null; role: string | null; headline: string | null }
type Request = {
  id: string
  message: string | null
  created_at: string
  requester: Person | Person[] | null
}

const one = (p: Request["requester"]) => (Array.isArray(p) ? p[0] : p) ?? null

/**
 * Pending connection requests sent to the signed-in user, with Accept / Decline.
 * Renders nothing when there are none (unless `showEmpty`).
 */
export function ConnectionRequests({ showEmpty = false, onAnswered }: { showEmpty?: boolean; onAnswered?: () => void }) {
  const [requests, setRequests] = useState<Request[]>([])
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState<string | null>(null)
  const [done, setDone] = useState<Record<string, "accepted" | "declined">>({})
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetch("/api/connections?incoming=1")
      .then(async (r) => {
        const data = await r.json()
        if (!r.ok) throw new Error(data?.error || "Could not load requests")
        setRequests(Array.isArray(data) ? data : [])
      })
      .catch((e: Error) => setError(e.message))
      .finally(() => setLoading(false))
  }, [])

  async function answer(id: string, status: "accepted" | "declined") {
    setBusy(id)
    setError(null)
    const res = await fetch(`/api/connections/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    })
    const data = await res.json().catch(() => ({}))
    if (res.ok) {
      setDone((d) => ({ ...d, [id]: status }))
      onAnswered?.()
    } else {
      setError(data?.error || "Something went wrong. Please try again.")
    }
    setBusy(null)
  }

  if (loading) {
    return showEmpty ? (
      <div className="flex justify-center py-6"><Loader2 className="w-5 h-5 animate-spin text-slate-400" /></div>
    ) : null
  }
  if (requests.length === 0 && !error) {
    return showEmpty ? <p className="text-sm text-slate-500">No pending connection requests.</p> : null
  }

  return (
    <Card>
      <CardContent className="p-4 space-y-3">
        <div className="flex items-center gap-2">
          <UserPlus className="w-4 h-4 text-indigo-600" />
          <h2 className="text-sm font-semibold text-slate-900">
            Connection requests
            {requests.length > 0 && <span className="ml-1.5 text-slate-400 font-normal">({requests.length})</span>}
          </h2>
        </div>
        {error && <p className="text-xs text-red-600">{error}</p>}
        {requests.map((r) => {
          const person = one(r.requester)
          const outcome = done[r.id]
          return (
            <div key={r.id} className="flex items-start gap-3 rounded-xl border border-slate-100 p-3">
              <div className="w-9 h-9 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center text-xs font-semibold flex-shrink-0">
                {(person?.full_name || "?").split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-slate-900">
                  {person?.full_name || "A member"}
                  {person?.role && <span className="ml-1.5 text-xs font-normal text-slate-400 capitalize">{person.role}</span>}
                </p>
                {person?.headline && <p className="text-xs text-slate-500 truncate">{person.headline}</p>}
                {r.message && <p className="text-xs text-slate-600 mt-1 line-clamp-3">&ldquo;{r.message}&rdquo;</p>}
              </div>
              {outcome ? (
                <span className={`text-xs font-medium flex-shrink-0 ${outcome === "accepted" ? "text-green-600" : "text-slate-400"}`}>
                  {outcome === "accepted" ? "Connected" : "Declined"}
                </span>
              ) : (
                <div className="flex gap-2 flex-shrink-0">
                  <button
                    onClick={() => answer(r.id, "accepted")}
                    disabled={busy === r.id}
                    className="inline-flex items-center gap-1 text-xs font-medium bg-indigo-600 text-white px-3 py-1.5 rounded-lg hover:bg-indigo-700 disabled:opacity-50"
                  >
                    {busy === r.id ? <Loader2 className="w-3 h-3 animate-spin" /> : <Check className="w-3 h-3" />} Accept
                  </button>
                  <button
                    onClick={() => answer(r.id, "declined")}
                    disabled={busy === r.id}
                    className="inline-flex items-center gap-1 text-xs font-medium border border-slate-200 text-slate-600 px-3 py-1.5 rounded-lg hover:bg-slate-50 disabled:opacity-50"
                  >
                    <X className="w-3 h-3" /> Decline
                  </button>
                </div>
              )}
            </div>
          )
        })}
      </CardContent>
    </Card>
  )
}
