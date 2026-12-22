"use client"

import { useState } from "react"
import { Download, Loader2, Trash2 } from "lucide-react"
import { Topbar } from "@/components/layout/topbar"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"

export default function AccountPage() {
  const [confirm, setConfirm] = useState("")
  const [deleting, setDeleting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function deleteAccount() {
    setDeleting(true)
    setError(null)
    try {
      const res = await fetch("/api/me/delete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ confirm }),
      })
      const body = await res.json().catch(() => ({}))
      if (!res.ok) { setError(body.error || "Couldn't delete your account."); return }
      window.location.href = "/?account=deleted"
    } finally {
      setDeleting(false)
    }
  }

  return (
    <>
      <Topbar title="Account & data" subtitle="Download your data or delete your account" />
      <main className="flex-1 p-6 space-y-6 max-w-2xl">
        <Card>
          <CardContent className="p-6 space-y-3">
            <h2 className="font-semibold text-slate-900">Download your data</h2>
            <p className="text-sm text-slate-600">
              A file with everything UniConnect stores about you: your profile, connections, messages, applications,
              posts, startups and notifications.
            </p>
            <a href="/api/me/export" className="inline-flex items-center gap-2 text-sm font-medium border border-slate-200 rounded-lg px-4 py-2 hover:bg-slate-50">
              <Download className="w-4 h-4" /> Download my data (JSON)
            </a>
          </CardContent>
        </Card>

        <Card className="border-red-200">
          <CardContent className="p-6 space-y-3">
            <h2 className="font-semibold text-red-700">Delete your account</h2>
            <p className="text-sm text-slate-600">
              This permanently deletes your account, profile, connections, messages, applications, startups and anything
              you&apos;ve posted. It can&apos;t be undone. Download your data first if you want a copy.
            </p>
            <label htmlFor="confirm-delete" className="block text-sm text-slate-700">Type <strong>DELETE</strong> to confirm</label>
            <input id="confirm-delete" value={confirm} onChange={(e) => setConfirm(e.target.value)} autoComplete="off"
              className="w-full max-w-xs border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-300" />
            {error && <p className="text-sm text-red-600">{error}</p>}
            <Button onClick={deleteAccount} disabled={confirm !== "DELETE" || deleting} className="bg-red-600 hover:bg-red-700 gap-2">
              {deleting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />} Delete my account
            </Button>
          </CardContent>
        </Card>
      </main>
    </>
  )
}
