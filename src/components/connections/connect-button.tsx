"use client"

import { useState } from "react"
import { Loader2, Sparkles, X } from "lucide-react"
import { Button } from "@/components/ui/button"

export type ConnectStatus = "none" | "pending" | "accepted" | "declined"

const MAX = 1000

/**
 * Connect button that opens a short dialog: write a note (or draft one with AI), then send
 * the connection request. Reports the resulting status so the page can update its list.
 */
export function ConnectButton({
  targetId,
  targetName,
  status = "none",
  onStatus,
  size = "sm",
  className = "",
  label = "Connect",
}: {
  targetId: string
  targetName: string
  status?: ConnectStatus
  onStatus?: (s: ConnectStatus) => void
  size?: "sm" | "md"
  className?: string
  label?: string
}) {
  const [current, setCurrent] = useState<ConnectStatus>(status)
  const [open, setOpen] = useState(false)
  const [message, setMessage] = useState("")
  const [drafting, setDrafting] = useState(false)
  const [sending, setSending] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Follow status changes from the parent (e.g. after it loads existing connections).
  const [lastProp, setLastProp] = useState(status)
  if (status !== lastProp) {
    setLastProp(status)
    setCurrent(status)
  }

  const firstName = targetName.split(" ")[0] || targetName

  function update(s: ConnectStatus) {
    setCurrent(s)
    onStatus?.(s)
  }

  async function draft() {
    setDrafting(true)
    setError(null)
    try {
      const res = await fetch("/api/ai/introduce", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ target_id: targetId, context: message.trim() || undefined }),
      })
      const body = await res.json().catch(() => ({}))
      if (!res.ok || !body.draft) throw new Error(body.error || "We couldn't draft a message just now.")
      setMessage(String(body.draft).slice(0, MAX))
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setDrafting(false)
    }
  }

  async function send() {
    setSending(true)
    setError(null)
    try {
      const res = await fetch("/api/connections", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ recipient_id: targetId, message: message.trim() || undefined }),
      })
      const body = await res.json().catch(() => ({}))
      if (res.ok) {
        update("pending")
        setOpen(false)
      } else if (res.status === 409 && body?.connection?.status) {
        update(body.connection.status as ConnectStatus)
        setOpen(false)
      } else {
        setError(body.error || "Couldn't send the request. Please try again.")
      }
    } finally {
      setSending(false)
    }
  }

  const disabled = current !== "none"
  return (
    <>
      <Button size={size} variant="outline" className={`text-xs ${className}`} disabled={disabled} onClick={() => { setError(null); setOpen(true) }}>
        {current === "accepted" ? "Connected" : current === "pending" ? "Request sent" : current === "declined" ? "Not connected" : label}
      </Button>

      {open && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4" onClick={() => !sending && setOpen(false)}>
          <div role="dialog" aria-modal="true" aria-label={`Connect with ${targetName}`} className="bg-white rounded-2xl w-full max-w-lg p-5 shadow-xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-semibold text-slate-900">Connect with {targetName}</h2>
              <button onClick={() => setOpen(false)} aria-label="Close" className="text-slate-400 hover:text-slate-600"><X className="w-4 h-4" /></button>
            </div>
            <label htmlFor={`msg-${targetId}`} className="block text-xs font-medium text-slate-600 mb-1">
              Add a note (optional). A short, specific note makes {firstName} more likely to accept.
            </label>
            <textarea
              id={`msg-${targetId}`}
              value={message}
              onChange={(e) => setMessage(e.target.value.slice(0, MAX))}
              rows={6}
              placeholder={`Hi ${firstName}, …  (or type what you'd like to ask, then press Draft introduction)`}
              className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300"
            />
            <div className="flex items-center justify-between mt-1">
              <span className="text-xs text-slate-400">{message.length}/{MAX}</span>
              {error && <span className="text-xs text-red-600 text-right ml-3">{error}</span>}
            </div>
            <div className="flex items-center justify-between gap-2 mt-4">
              <Button type="button" variant="outline" size="sm" onClick={draft} disabled={drafting || sending} className="gap-1.5 text-xs">
                {drafting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                {message.trim() ? "Draft introduction from my notes" : "Draft introduction"}
              </Button>
              <Button type="button" size="sm" onClick={send} disabled={sending || drafting} className="text-xs">
                {sending ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : "Send request"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
