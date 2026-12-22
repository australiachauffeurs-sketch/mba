"use client"
import { useState, useEffect } from "react"
import { ConnectButton } from "@/components/connections/connect-button";
import { createBrowserClient } from "@supabase/ssr"
import { Topbar } from "@/components/layout/topbar"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Users, Loader2, Plus, X, Handshake, Pencil, Trash2 } from "lucide-react"
import { STAGE_LABELS, STARTUP_STAGES } from "@/lib/startups"

type StudentProfile = {
  program?: string
  specialization?: string
  career_goal?: string
  skills?: string[]
}

type Profile = {
  id: string
  full_name: string
  bio?: string | null
  student_profiles: StudentProfile | null
}

type Startup = {
  id: string
  name: string
  tagline: string | null
  description: string | null
  sector: string | null
  stage: string | null
  raising: boolean | null
  hiring: boolean | null
  founder_id: string
  founder: { id: string; full_name: string; role: string } | null
}

const EMPTY_FORM = { name: "", tagline: "", description: "", sector: "", stage: "idea", hiring: true, raising: false }

export default function CofoundersPage() {
  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )

  const [profiles, setProfiles] = useState<Profile[]>([])
  const [loading, setLoading] = useState(true)
  const [connected, setConnected] = useState<Record<string, boolean>>({})
  const [currentUserId, setCurrentUserId] = useState<string | null>(null)
  const [showModal, setShowModal] = useState(false)
  // Startups and ideas are stored in the startups table, so every member can see them.
  const [startups, setStartups] = useState<Startup[]>([])
  const [startupError, setStartupError] = useState<string | null>(null)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [form, setForm] = useState(EMPTY_FORM)
  const [saving, setSaving] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)

  useEffect(() => {
    async function load() {
      const { data: { user } } = await supabase.auth.getUser()
      if (user) {
        setCurrentUserId(user.id)
      }
      fetch("/api/startups")
        .then(async (r) => {
          const body = await r.json()
          if (!r.ok) throw new Error(body.error || "Could not load startups")
          setStartups(body)
        })
        .catch((e: Error) => setStartupError(e.message))

      const { data } = await supabase
        .from("profiles")
        .select("id, full_name, bio, student_profiles(program, specialization, career_goal, skills)")
        .eq("role", "student")

      const founderProfiles = ((data || []) as Profile[]).filter(p => {
        if (p.id === user?.id) return false
        const goal = p.student_profiles?.career_goal?.toLowerCase() || ""
        return goal.includes("founder") || goal.includes("startup") || goal.includes("entrepreneur") || goal.includes("venture")
      })
      setProfiles(founderProfiles)
      setLoading(false)
    }
    load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])


  function openForm(startup?: Startup) {
    setFormError(null)
    setEditingId(startup?.id ?? null)
    setForm(startup ? {
      name: startup.name, tagline: startup.tagline ?? "", description: startup.description ?? "", sector: startup.sector ?? "",
      stage: startup.stage ?? "idea", hiring: Boolean(startup.hiring), raising: Boolean(startup.raising),
    } : EMPTY_FORM)
    setShowModal(true)
  }

  async function saveStartup() {
    if (!form.name.trim()) return
    setSaving(true)
    setFormError(null)
    try {
      const res = await fetch(editingId ? `/api/startups/${editingId}` : "/api/startups", {
        method: editingId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      })
      const body = await res.json().catch(() => ({}))
      if (!res.ok) { setFormError(body.error || "Couldn't save. Please try again."); return }
      setStartups(prev => editingId ? prev.map(s => s.id === editingId ? body : s) : [body, ...prev])
      setShowModal(false)
    } finally {
      setSaving(false)
    }
  }

  async function deleteStartup(s: Startup) {
    if (!window.confirm(`Remove "${s.name}"? This can't be undone.`)) return
    const res = await fetch(`/api/startups/${s.id}`, { method: "DELETE" })
    if (res.ok) setStartups(prev => prev.filter(x => x.id !== s.id))
    else setStartupError("Couldn't remove it. Please try again.")
  }

  function getInitials(name: string) {
    return name.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase()
  }

  return (
    <>
      <Topbar title="Startups & Co-founders" subtitle="List your startup or idea, and find people to build it with" />
      <main className="flex-1 p-6 space-y-6 max-w-5xl">
        {/* Stats */}
        <div className="grid grid-cols-3 gap-4">
          {[
            { label: "Aspiring Founders", value: profiles.length, color: "text-indigo-600" },
            { label: "Startups & Ideas", value: startups.length, color: "text-emerald-600" },
            { label: "Connections Made", value: Object.values(connected).filter(Boolean).length, color: "text-amber-600" },
          ].map(m => (
            <Card key={m.label}>
              <CardContent className="p-4 flex items-center gap-3">
                <Handshake className={`w-5 h-5 ${m.color}`} />
                <div>
                  <p className="text-xl font-bold text-slate-900">{m.value}</p>
                  <p className="text-xs text-slate-500">{m.label}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Founders Grid */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-semibold text-slate-900 flex items-center gap-2">
              <Users className="w-4 h-4 text-indigo-500" /> Aspiring Founders
            </h2>
          </div>
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-6 h-6 animate-spin text-indigo-500" />
            </div>
          ) : profiles.length === 0 ? (
            <Card>
              <CardContent className="p-12 text-center">
                <Handshake className="w-10 h-10 text-slate-300 mx-auto mb-3" />
                <p className="font-semibold text-slate-700">No co-founders yet</p>
                <p className="text-sm text-slate-500 mt-1">Students who set a founder/startup career goal will appear here.</p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-2 gap-4">
              {profiles.map(person => {
                const sp = person.student_profiles
                const skills = sp?.skills || []
                return (
                  <Card key={person.id}>
                    <CardContent className="p-4">
                      <div className="flex items-start gap-3">
                        <div className="w-10 h-10 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center font-semibold text-sm flex-shrink-0">
                          {getInitials(person.full_name)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold text-sm text-slate-900">{person.full_name}</p>
                          <p className="text-xs text-slate-500">{sp?.program || "MBA"}{sp?.specialization ? ` · ${sp.specialization}` : ""}</p>
                          {sp?.career_goal && (
                            <p className="text-xs text-indigo-600 mt-1">Goal: {sp.career_goal}</p>
                          )}
                          <div className="flex flex-wrap gap-1 mt-2">
                            {skills.slice(0, 4).map(s => (
                              <span key={s} className="text-xs bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full">{s}</span>
                            ))}
                          </div>
                          {person.bio && <p className="text-xs text-slate-600 mt-2 line-clamp-2">{person.bio}</p>}
                        </div>
                        <ConnectButton
                          targetId={person.id}
                          targetName={person.full_name}
                          status={connected[person.id] ? "pending" : "none"}
                          onStatus={(st) => { if (st !== "none") setConnected(prev => ({ ...prev, [person.id]: true })) }}
                          className="flex-shrink-0"
                        />
                      </div>
                    </CardContent>
                  </Card>
                )
              })}
            </div>
          )}
        </div>

        {/* Startups & ideas board (saved in the database, visible to every member) */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-semibold text-slate-900">💡 Startups &amp; ideas</h2>
            <Button size="sm" onClick={() => openForm()} className="gap-1 text-xs">
              <Plus className="w-3 h-3" /> List your startup or idea
            </Button>
          </div>
          {startupError && <p className="text-sm text-red-600 mb-2">{startupError}</p>}
          {startups.length === 0 ? (
            <Card>
              <CardContent className="p-8 text-center">
                <p className="text-sm text-slate-500">No startups or ideas listed yet. List yours so classmates, alumni and investors can find it.</p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-2 gap-3">
              {startups.map(st => {
                const mine = st.founder_id === currentUserId
                return (
                  <Card key={st.id}>
                    <CardContent className="p-4 space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <p className="font-semibold text-sm text-slate-900">{st.name}</p>
                        <span className="text-xs bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-full flex-shrink-0">{STAGE_LABELS[st.stage ?? ""] ?? "Idea"}</span>
                      </div>
                      {st.tagline && <p className="text-xs text-slate-700">{st.tagline}</p>}
                      {st.description && <p className="text-xs text-slate-500 line-clamp-3">{st.description}</p>}
                      <div className="flex flex-wrap gap-1">
                        {st.sector && <span className="text-xs bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full">{st.sector}</span>}
                        {st.hiring && <span className="text-xs bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded-full">Looking for co-founders / team</span>}
                        {st.raising && <span className="text-xs bg-amber-50 text-amber-700 px-2 py-0.5 rounded-full">Raising</span>}
                      </div>
                      <div className="flex items-center justify-between pt-1">
                        <p className="text-xs text-slate-400">{mine ? "Yours" : `— ${st.founder?.full_name ?? "A member"}`}</p>
                        {mine ? (
                          <div className="flex gap-1">
                            <button onClick={() => openForm(st)} className="p-1.5 text-slate-400 hover:text-slate-700" aria-label={`Edit ${st.name}`}><Pencil className="w-3.5 h-3.5" /></button>
                            <button onClick={() => deleteStartup(st)} className="p-1.5 text-slate-400 hover:text-red-600" aria-label={`Remove ${st.name}`}><Trash2 className="w-3.5 h-3.5" /></button>
                          </div>
                        ) : st.founder ? (
                          <ConnectButton targetId={st.founder.id} targetName={st.founder.full_name} label="Contact founder" />
                        ) : null}
                      </div>
                    </CardContent>
                  </Card>
                )
              })}
            </div>
          )}
        </div>
      </main>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={() => !saving && setShowModal(false)}>
          <div className="bg-white rounded-2xl p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-slate-900">{editingId ? "Edit your startup" : "List your startup or idea"}</h2>
              <button onClick={() => setShowModal(false)} aria-label="Close" className="text-slate-400 hover:text-slate-600"><X /></button>
            </div>
            <div className="space-y-3">
              <div>
                <label htmlFor="st-name" className="text-xs font-medium text-slate-600 block mb-1">Name *</label>
                <input id="st-name" value={form.name} maxLength={120} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} placeholder="e.g. CampusEats" className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300" />
              </div>
              <div>
                <label htmlFor="st-tagline" className="text-xs font-medium text-slate-600 block mb-1">One-line pitch</label>
                <input id="st-tagline" value={form.tagline} maxLength={200} onChange={e => setForm(p => ({ ...p, tagline: e.target.value }))} placeholder="e.g. AI-powered food delivery for university campuses" className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300" />
              </div>
              <div>
                <label htmlFor="st-desc" className="text-xs font-medium text-slate-600 block mb-1">Description</label>
                <textarea id="st-desc" value={form.description} maxLength={4000} rows={4} onChange={e => setForm(p => ({ ...p, description: e.target.value }))} placeholder="The problem, your progress so far, and who you're looking for (e.g. a technical co-founder)" className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300 resize-none" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="st-sector" className="text-xs font-medium text-slate-600 block mb-1">Sector</label>
                  <input id="st-sector" value={form.sector} maxLength={80} onChange={e => setForm(p => ({ ...p, sector: e.target.value }))} placeholder="e.g. Fintech" className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300" />
                </div>
                <div>
                  <label htmlFor="st-stage" className="text-xs font-medium text-slate-600 block mb-1">Stage</label>
                  <select id="st-stage" value={form.stage} onChange={e => setForm(p => ({ ...p, stage: e.target.value }))} className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300 bg-white">
                    {STARTUP_STAGES.map(st => <option key={st} value={st}>{STAGE_LABELS[st]}</option>)}
                  </select>
                </div>
              </div>
              <label className="flex items-center gap-2 text-sm text-slate-700">
                <input type="checkbox" checked={form.hiring} onChange={e => setForm(p => ({ ...p, hiring: e.target.checked }))} /> Looking for co-founders or team members
              </label>
              <label className="flex items-center gap-2 text-sm text-slate-700">
                <input type="checkbox" checked={form.raising} onChange={e => setForm(p => ({ ...p, raising: e.target.checked }))} /> Raising money (shown to investors)
              </label>
              {formError && <p className="text-sm text-red-600">{formError}</p>}
              <Button className="w-full" onClick={saveStartup} disabled={!form.name.trim() || saving}>
                {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : editingId ? "Save changes" : "List it"}
              </Button>
              <p className="text-xs text-slate-400 text-center">Visible to all signed-in UniConnect members, including investors.</p>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
