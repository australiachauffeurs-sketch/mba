"use client"

import { useEffect, useMemo, useState } from "react"
import { Topbar } from "@/components/layout/topbar"
import { Card, CardContent } from "@/components/ui/card"
import { Calendar, Loader2, MapPin, Video } from "lucide-react"
import { EVENT_TYPES, eventTypeInfo, type EventType } from "@/lib/event-types"

// Shape returned by GET /api/events (category already resolved from event_type / type).
type Event = {
  id: string
  title: string
  description: string | null
  event_date: string | null
  end_date: string | null
  location: string | null
  category: EventType
  link: string | null
  is_virtual: boolean | null
  virtual_link: string | null
  registration_deadline: string | null
  organizer?: { full_name: string; role: string } | null
}

// Links come from other members: only follow web links, never javascript: or data: URLs.
function safeHref(url: string | null | undefined) {
  return url && /^https?:\/\//i.test(url.trim()) ? url.trim() : null
}

function formatDate(ts: string | null) {
  if (!ts) return "Date to be confirmed"
  return new Date(ts).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", year: "numeric" })
}

export default function EventsPage() {
  const [events, setEvents] = useState<Event[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState<"all" | EventType>("all")

  useEffect(() => {
    fetch("/api/events")
      .then(async (res) => {
        const data = await res.json()
        if (!res.ok) throw new Error(data?.error || "Could not load events")
        setEvents(Array.isArray(data) ? data : [])
      })
      .catch((e: Error) => setError(e.message))
      .finally(() => setLoading(false))
  }, [])

  // Only show tabs for categories that have events.
  const tabs = useMemo(
    () => [{ value: "all" as const, label: "All" }, ...EVENT_TYPES.filter((t) => events.some((e) => e.category === t.value))],
    [events],
  )
  const filtered = activeTab === "all" ? events : events.filter((e) => e.category === activeTab)
  const upcoming = events.filter((e) => !e.event_date || new Date(e.event_date) >= new Date()).length

  return (
    <div className="min-h-screen bg-slate-50">
      <Topbar title="Events" subtitle="Networking, workshops and recruiting events from your network" />
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-slate-900">Events</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            {loading ? "Loading…" : `${upcoming} upcoming event${upcoming === 1 ? "" : "s"}`}
          </p>
        </div>

        {tabs.length > 2 && (
          <div className="flex gap-1 bg-white border border-slate-200 rounded-xl p-1 mb-5 flex-wrap">
            {tabs.map((t) => (
              <button
                key={t.value}
                onClick={() => setActiveTab(t.value)}
                className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                  activeTab === t.value ? "bg-slate-900 text-white" : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        )}

        {loading ? (
          <div className="flex justify-center py-16">
            <Loader2 className="w-6 h-6 animate-spin text-slate-400" />
          </div>
        ) : error ? (
          <p className="text-center py-16 text-sm text-red-600">{error}</p>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16 text-slate-400">
            <Calendar className="w-10 h-10 mx-auto mb-3 opacity-40" />
            <p>No events yet. Organisations on UniConnect post them here.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map((event) => {
              const info = eventTypeInfo(event.category)
              const href = safeHref(event.is_virtual ? event.virtual_link || event.link : event.link)
              return (
                <Card key={event.id}>
                  <CardContent className="p-4">
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center text-xl flex-shrink-0">
                        {info.emoji}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <p className="font-semibold text-sm text-slate-900">{event.title}</p>
                          <span className="text-xs px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700">{info.label}</span>
                        </div>
                        <p className="text-xs text-slate-500 mt-1 flex items-center gap-3 flex-wrap">
                          <span className="inline-flex items-center gap-1"><Calendar className="w-3 h-3" />{formatDate(event.event_date)}</span>
                          <span className="inline-flex items-center gap-1">
                            {event.is_virtual ? <Video className="w-3 h-3" /> : <MapPin className="w-3 h-3" />}
                            {event.is_virtual ? "Online" : event.location || "Location to be confirmed"}
                          </span>
                          {event.organizer?.full_name && <span>Hosted by {event.organizer.full_name}</span>}
                        </p>
                        {event.registration_deadline && (
                          <p className="text-xs text-amber-700 mt-1">Register by {formatDate(event.registration_deadline)}</p>
                        )}
                        {event.description && <p className="text-xs text-slate-600 mt-1.5 line-clamp-2">{event.description}</p>}
                      </div>
                      {href && (
                        <a href={href} target="_blank" rel="noopener noreferrer" className="text-xs text-indigo-600 hover:underline flex-shrink-0">
                          Details →
                        </a>
                      )}
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
