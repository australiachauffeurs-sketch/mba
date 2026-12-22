"use client"

import { useEffect, useState } from "react"
import { createBrowserClient } from "@supabase/ssr"
import { Topbar } from "@/components/layout/topbar"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Briefcase, Loader2, CheckCircle } from "lucide-react"

type Opportunity = {
  id: string
  title: string
  company: string
  type: string
  description: string
  location: string
  salary_range: string | null
  deadline: string | null
  active: boolean
  created_at: string
}

type Application = {
  id: string
  opportunity_id: string
  status: string
  created_at: string
  opportunity: { id: string; title: string; company: string; type: string; location: string } | null
}

const statusColor: Record<string, string> = {
  applied: "bg-blue-50 text-blue-700",
  reviewed: "bg-amber-50 text-amber-700",
  shortlisted: "bg-green-50 text-green-700",
  rejected: "bg-red-50 text-red-700",
  offered: "bg-emerald-50 text-emerald-700",
}

export default function OpportunitiesPage() {
  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )

  const [opportunities, setOpportunities] = useState<Opportunity[]>([])
  const [applications, setApplications] = useState<Application[]>([])
  const [applied, setApplied] = useState<Set<string>>(new Set())
  const [applying, setApplying] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState("all")
  const [userRole, setUserRole] = useState<string | null>(null)

  useEffect(() => {
    async function load() {
      const { data: { user } } = await supabase.auth.getUser()
      if (user) {
        const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).single()
        setUserRole(profile?.role ?? null)
      }
      const [oppsRes, appsRes] = await Promise.all([
        fetch("/api/opportunities"),
        fetch("/api/applications"),
      ])
      const opps = await oppsRes.json()
      const apps = await appsRes.json()
      setOpportunities(Array.isArray(opps) ? opps : [])
      if (Array.isArray(apps)) {
        setApplications(apps)
        setApplied(new Set(apps.map((a: Application) => a.opportunity_id)))
      }
      setLoading(false)
    }
    load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  async function handleApply(oppId: string) {
    if (applied.has(oppId) || applying === oppId) return
    setApplying(oppId)
    const res = await fetch("/api/applications", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ opportunity_id: oppId }),
    })
    if (res.ok) {
      const app = await res.json()
      setApplied(prev => new Set([...prev, oppId]))
      setApplications(prev => [app, ...prev])
    }
    setApplying(null)
  }

  const isStudent = userRole === "student"

  const listTabs = [
    { key: "all", label: "All" },
    { key: "internship", label: "Internship" },
    { key: "fulltime", label: "Full-time" },
    { key: "research", label: "Research" },
    ...(isStudent ? [{ key: "my-applications", label: `My Applications (${applications.length})` }] : []),
  ]

  const filtered = activeTab === "all"
    ? opportunities
    : activeTab === "my-applications"
    ? []
    : opportunities.filter(o => o.type === activeTab)

  return (
    <div className="min-h-screen bg-slate-50">
      <Topbar title="Opportunities" />
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Opportunities</h1>
            <p className="text-sm text-slate-500 mt-0.5">Browse internships, jobs, and research positions</p>
          </div>
        </div>

        {/* Metric cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
          {[
            { label: "All Opportunities", count: opportunities.length, color: "text-slate-700" },
            { label: "Internships", count: opportunities.filter(o => o.type === "internship").length, color: "text-blue-700" },
            { label: "Full-time", count: opportunities.filter(o => o.type === "fulltime").length, color: "text-green-700" },
            { label: "Research", count: opportunities.filter(o => o.type === "research").length, color: "text-purple-700" },
          ].map(m => (
            <Card key={m.label}>
              <CardContent className="p-4 text-center">
                <p className={`text-2xl font-bold ${m.color}`}>{m.count}</p>
                <p className="text-xs text-slate-500 mt-0.5">{m.label}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Tabs */}
        <div className="flex gap-1 bg-white border border-slate-200 rounded-xl p-1 mb-5 flex-wrap">
          {listTabs.map(t => (
            <button
              key={t.key}
              onClick={() => setActiveTab(t.key)}
              className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                activeTab === t.key ? "bg-slate-900 text-white" : "text-slate-600 hover:text-slate-900"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="flex justify-center py-16"><Loader2 className="w-6 h-6 animate-spin text-slate-400" /></div>
        ) : activeTab === "my-applications" ? (
          applications.length === 0 ? (
            <div className="text-center py-16 text-slate-400">
              <Briefcase className="w-10 h-10 mx-auto mb-3 opacity-40" />
              <p>No applications yet. Browse opportunities and apply!</p>
            </div>
          ) : (
            <div className="space-y-3">
              {applications.map(app => (
                <Card key={app.id}>
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="font-semibold text-sm text-slate-900">{app.opportunity?.title ?? "Opportunity"}</p>
                        <p className="text-xs text-slate-500 mt-0.5">
                          {app.opportunity?.company} · {app.opportunity?.location}
                        </p>
                        <p className="text-xs text-slate-400 mt-1">Applied {new Date(app.created_at).toLocaleDateString()}</p>
                      </div>
                      <span className={`text-xs px-2 py-1 rounded-full font-medium capitalize ${statusColor[app.status] ?? "bg-slate-100 text-slate-600"}`}>
                        {app.status}
                      </span>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )
        ) : filtered.length === 0 ? (
          <div className="text-center py-16 text-slate-400">
            <Briefcase className="w-10 h-10 mx-auto mb-3 opacity-40" />
            <p>No opportunities found</p>
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map(opp => (
              <Card key={opp.id}>
                <CardContent className="p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1 flex-wrap">
                        <p className="font-semibold text-sm text-slate-900">{opp.title}</p>
                        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                          opp.type === "internship" ? "bg-blue-50 text-blue-700" :
                          opp.type === "fulltime" ? "bg-green-50 text-green-700" :
                          opp.type === "research" ? "bg-purple-50 text-purple-700" : "bg-slate-100 text-slate-600"
                        }`}>{opp.type}</span>
                      </div>
                      <p className="text-xs text-slate-500">{opp.company} · {opp.location}</p>
                      {opp.salary_range && <p className="text-xs text-green-600 font-medium mt-0.5">{opp.salary_range}</p>}
                      <p className="text-xs text-slate-600 mt-2 line-clamp-2">{opp.description}</p>
                    </div>
                    {isStudent ? (
                      <Button
                        size="sm"
                        variant={applied.has(opp.id) ? "outline" : "default"}
                        disabled={applied.has(opp.id) || applying === opp.id}
                        onClick={() => handleApply(opp.id)}
                        className="flex-shrink-0 text-xs"
                      >
                        {applying === opp.id ? <Loader2 className="w-3 h-3 animate-spin" /> :
                         applied.has(opp.id) ? <><CheckCircle className="w-3 h-3 mr-1" />Applied</> : "Apply"}
                      </Button>
                    ) : (
                      <Button size="sm" variant="outline" className="flex-shrink-0 text-xs">View</Button>
                    )}
                  </div>
                  {opp.deadline && (
                    <p className="text-xs text-slate-400 mt-2">Deadline: {new Date(opp.deadline).toLocaleDateString()}</p>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

    </div>
  )
}
