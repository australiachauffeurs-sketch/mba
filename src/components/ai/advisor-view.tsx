"use client"

import { useCallback, useEffect, useState } from "react"
import Link from "next/link"
import { AlertCircle, ArrowRight, Loader2, RefreshCw, Sparkles, Zap } from "lucide-react"
import { Topbar } from "@/components/layout/topbar"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ConnectButton, type ConnectStatus } from "@/components/connections/connect-button"
import type { AdvisorItem, AdvisorResult } from "@/lib/advisor-types"

type Failure = { code: string; message: string }

const KIND_LABEL: Record<AdvisorItem["kind"], string> = {
  person: "Member", job: "Role", event: "Event", startup: "Startup", advice: "Next step",
}

/** Loads an advisor endpoint; shared by the full page and the dashboard preview. */
export function useAdvisor(endpoint: string, enabled = true) {
  const [data, setData] = useState<AdvisorResult | null>(null)
  const [failure, setFailure] = useState<Failure | null>(null)
  const [loading, setLoading] = useState(enabled)

  const load = useCallback(async (refresh = false) => {
    setLoading(true)
    setFailure(null)
    try {
      const res = await fetch(`${endpoint}${refresh ? "?refresh=1" : ""}`)
      const body = await res.json().catch(() => ({}))
      if (!res.ok || body.error) {
        setFailure({ code: body.error || "ai_failed", message: body.message || "We couldn't generate recommendations just now." })
        if (!refresh) setData(null)
      } else {
        setData(body as AdvisorResult)
      }
    } catch {
      setFailure({ code: "network", message: "We couldn't reach UniConnect. Check your connection and try again." })
    } finally {
      setLoading(false)
    }
  }, [endpoint])

  useEffect(() => {
    // Fetch once on mount; state updates happen after the request resolves.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (enabled) load()
  }, [enabled, load])

  return { data, failure, loading, reload: load }
}

/** Existing connection status for each member, so Connect buttons start in the right state. */
function useConnectionStatuses() {
  const [map, setMap] = useState<Record<string, ConnectStatus>>({})
  useEffect(() => {
    let cancelled = false
    fetch("/api/connections")
      .then((r) => (r.ok ? r.json() : []))
      .then((rows: { requester_id: string; recipient_id: string; status: ConnectStatus }[]) => {
        if (cancelled || !Array.isArray(rows)) return
        const m: Record<string, ConnectStatus> = {}
        for (const c of rows) { m[c.requester_id] = c.status; m[c.recipient_id] = c.status }
        setMap(m)
      })
      .catch(() => {})
    return () => { cancelled = true }
  }, [])
  return map
}

function ItemCard({ item, status }: { item: AdvisorItem; status?: ConnectStatus }) {
  return (
    <Card className={item.urgent ? "ring-2 ring-indigo-300" : ""}>
      <CardContent className="p-4 space-y-3 h-full flex flex-col">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-[11px] uppercase tracking-wide text-slate-400 font-medium">{KIND_LABEL[item.kind]}{item.targetRole ? ` · ${item.targetRole}` : ""}</span>
          {item.urgent && (
            <span className="flex items-center gap-1 text-xs bg-indigo-600 text-white px-2 py-0.5 rounded-full"><Zap className="w-3 h-3" />Act now</span>
          )}
        </div>
        <div>
          <p className="font-semibold text-sm text-slate-900">{item.title}</p>
          {item.description && <p className="text-xs text-slate-500 mt-1">{item.description}</p>}
        </div>
        {item.why && (
          <div className="bg-indigo-50 border border-indigo-100 rounded-lg px-3 py-2">
            <p className="text-xs text-indigo-800"><span className="font-semibold">Why: </span>{item.why}</p>
          </div>
        )}
        {item.tags.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {item.tags.map((t) => <span key={t} className="text-xs bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full">{t}</span>)}
          </div>
        )}
        <div className="mt-auto pt-1">
          {item.kind === "person" && item.targetId ? (
            <ConnectButton targetId={item.targetId} targetName={item.title} status={status} className="w-full" />
          ) : item.href ? (
            <Link href={item.href} className="flex items-center justify-center gap-1 w-full text-xs font-medium border border-slate-200 rounded-md h-8 hover:bg-slate-50">
              {item.hrefLabel || "View"} <ArrowRight className="w-3 h-3" />
            </Link>
          ) : null}
        </div>
      </CardContent>
    </Card>
  )
}

export function AdvisorView({
  endpoint,
  topbarSubtitle = "Recommendations from the people and opportunities on UniConnect",
  headerExtra,
  incompleteAction,
}: {
  endpoint: string
  topbarSubtitle?: string
  headerExtra?: React.ReactNode
  incompleteAction?: { href: string; label: string }
}) {
  const { data, failure, loading, reload } = useAdvisor(endpoint)
  const statuses = useConnectionStatuses()
  const shell = (body: React.ReactNode) => (
    <>
      <Topbar title="AI Advisor" subtitle={topbarSubtitle} />
      {body}
    </>
  )

  if (loading && !data) return shell(
    <main className="flex-1 flex flex-col items-center justify-center gap-3 min-h-[60vh]">
      <Loader2 className="w-8 h-8 animate-spin text-indigo-500" />
      <p className="text-sm text-slate-500">Matching your profile against the people and opportunities on UniConnect…</p>
    </main>
  )

  if (failure && !data) {
    const incomplete = failure.code === "incomplete_profile"
    return shell(
      <main className="flex-1 p-6 max-w-lg">
        <Card>
          <CardContent className="p-10 text-center">
            {incomplete ? <Sparkles className="w-8 h-8 text-indigo-400 mx-auto mb-3" /> : <AlertCircle className="w-8 h-8 text-red-400 mx-auto mb-3" />}
            <p className="font-medium text-slate-800">{incomplete ? "One more step" : "Couldn't generate recommendations"}</p>
            <p className="text-slate-500 text-sm mt-1">{failure.message}</p>
            {incomplete && incompleteAction ? (
              <Link href={incompleteAction.href} className="inline-block mt-5"><Button size="sm">{incompleteAction.label}</Button></Link>
            ) : failure.code !== "rate_limited" && failure.code !== "wrong_role" ? (
              <Button size="sm" variant="outline" className="mt-5 gap-1.5" onClick={() => reload()}><RefreshCw className="w-3.5 h-3.5" />Try again</Button>
            ) : null}
          </CardContent>
        </Card>
      </main>
    )
  }
  if (!data) return null

  const total = data.categories.reduce((n, c) => n + c.items.length, 0)
  const realMatches = data.categories.reduce((n, c) => n + c.items.filter((i) => i.kind !== "advice").length, 0)

  return shell(
    <main className="flex-1 p-6 space-y-6 max-w-5xl">
      <div className="bg-gradient-to-r from-indigo-600 to-purple-700 rounded-2xl p-6 text-white">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center flex-shrink-0"><Sparkles className="w-6 h-6" /></div>
          <div className="flex-1">
            <span className="text-xs bg-white/20 px-2.5 py-1 rounded-full">✦ AI-generated from {data.candidateCount} members and listings on UniConnect</span>
            {data.insight && <p className="mt-2 text-base font-medium leading-relaxed">{data.insight}</p>}
            <div className="flex gap-6 mt-4">
              <div><div className="text-2xl font-bold">{realMatches}</div><div className="text-xs opacity-70">Matches on UniConnect</div></div>
              <div><div className="text-2xl font-bold">{total - realMatches}</div><div className="text-xs opacity-70">Next steps</div></div>
            </div>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div className="text-sm text-slate-500">{headerExtra}</div>
        <div className="flex items-center gap-3">
          {failure && <span className="text-xs text-red-600">{failure.message}</span>}
          <Button size="sm" variant="outline" className="gap-1.5 text-xs" onClick={() => reload(true)} disabled={loading}>
            {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <RefreshCw className="w-3.5 h-3.5" />}Refresh
          </Button>
        </div>
      </div>

      {realMatches === 0 && (
        <Card>
          <CardContent className="p-6 text-sm text-slate-600">
            No one on UniConnect matches your profile closely yet. The network is still growing; check back as more alumni, faculty, investors and organisations join, or add more detail to your profile.
          </CardContent>
        </Card>
      )}

      {data.categories.map((cat, ci) => (
        <section key={`${cat.label}-${ci}`} className="space-y-3">
          <h2 className="font-semibold text-slate-900 flex items-center gap-2"><span className="text-xl">{cat.emoji}</span>{cat.label}</h2>
          <div className="grid sm:grid-cols-2 gap-3">
            {cat.items.map((item, i) => (
              <ItemCard key={`${item.targetId ?? item.title}-${i}`} item={item} status={item.targetId ? statuses[item.targetId] : undefined} />
            ))}
          </div>
        </section>
      ))}

      <p className="text-xs text-slate-400 text-center pb-4">
        Generated {new Date(data.generatedAt).toLocaleString()} · AI can be wrong, so check a profile before you reach out.
      </p>
    </main>
  )
}
