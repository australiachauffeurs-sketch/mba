import { AlertCircle } from "lucide-react"

/** Shown when a page's data failed to load, so a failure doesn't look like an empty list. */
export function LoadError({ message }: { message: string | null }) {
  if (!message) return null
  return (
    <div role="alert" className="flex items-center gap-2 text-sm text-red-700 bg-red-50 border border-red-200 rounded-xl px-4 py-3">
      <AlertCircle className="w-4 h-4 flex-shrink-0" />
      <span>{message}</span>
      <button onClick={() => window.location.reload()} className="ml-auto text-xs font-medium underline">Reload</button>
    </div>
  )
}
