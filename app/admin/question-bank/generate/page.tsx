export const dynamic = 'force-dynamic'
"use client"
import { useState } from "react"
import { AdminShell } from "@/components/admin/AdminShell"
import { GPAT_SUBJECTS } from "@/lib/constants"
import toast from "react-hot-toast"

export default function GeneratePage() {
  const [subject, setSubject] = useState("PHARM_CHEM")
  const [concept, setConcept] = useState("SAR")
  const [type, setType] = useState("harder")
  const [count, setCount] = useState(5)
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<{ count: number } | null>(null)

  const subjectData = GPAT_SUBJECTS.find(s => s.id === subject)

  async function handleGenerate() {
    setLoading(true); setResult(null)
    const res = await fetch("/api/admin/generate-questions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ subject, conceptTag: concept, topicArea: concept, type, count }),
    })
    const data = await res.json()
    if (res.ok) { setResult(data); toast.success(`${data.count} questions generated and saved!`) }
    else toast.error(data.error || "Generation failed")
    setLoading(false)
  }

  return (
    <AdminShell>
      <div className="p-8 max-w-xl">
        <h1 className="text-2xl font-bold mb-2">AI Question Generator</h1>
        <p className="text-slate-500 text-sm mb-6">Generate TRAP/ELITE level questions or FOUNDATION fallbacks using Claude AI</p>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1.5">Subject</label>
            <select value={subject} onChange={e => { setSubject(e.target.value); setConcept(GPAT_SUBJECTS.find(s => s.id === e.target.value)?.coreTopics[0] || "") }}
              className="w-full border border-slate-200 rounded-lg px-3 py-2.5 text-sm bg-white dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500">
              {GPAT_SUBJECTS.map(s => <option key={s.id} value={s.id}>{s.icon} {s.name}</option>)}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1.5">Concept</label>
            <select value={concept} onChange={e => setConcept(e.target.value)}
              className="w-full border border-slate-200 rounded-lg px-3 py-2.5 text-sm bg-white dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500">
              {(subjectData?.coreTopics || []).map(t => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1.5">Type</label>
              <select value={type} onChange={e => setType(e.target.value)}
                className="w-full border border-slate-200 rounded-lg px-3 py-2.5 text-sm bg-white dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500">
                <option value="harder">🔥 TRAP/ELITE (Harder)</option>
                <option value="fallback">📚 FOUNDATION (Fallback)</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5">Count (1-10)</label>
              <input type="number" min={1} max={10} value={count} onChange={e => setCount(+e.target.value)}
                className="w-full border border-slate-200 rounded-lg px-3 py-2.5 text-sm bg-white dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500" />
            </div>
          </div>

          <button onClick={handleGenerate} disabled={loading}
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-3 rounded-xl font-semibold text-sm disabled:opacity-60 flex items-center justify-center gap-2">
            {loading && <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />}
            {loading ? "Generating with Claude AI..." : "🤖 Generate Questions"}
          </button>
        </div>

        {result && (
          <div className="mt-4 bg-emerald-50 border border-emerald-200 rounded-xl p-4">
            <div className="font-semibold text-emerald-800">✅ {result.count} questions generated and saved to database!</div>
            <a href="/admin/question-bank/manage" className="text-sm text-emerald-700 underline mt-2 block">View in Question Bank →</a>
          </div>
        )}
      </div>
    </AdminShell>
  )
}

