export const dynamic = 'force-dynamic'
"use client"
import { useEffect, useState, useCallback } from "react"
import { AdminShell } from "@/components/admin/AdminShell"
import { GPAT_SUBJECTS } from "@/lib/constants"
import toast from "react-hot-toast"

interface Question {
  id: string; text: string; optionA: string; optionB: string; optionC: string; optionD: string
  correctOption: string; subject: string; conceptTag: string; difficulty: number
  difficultyLabel: string; questionType: string; isFallback: boolean; isApproved: boolean
  explanationCorrect: string; explanationA: string; explanationB: string; explanationC: string; explanationD: string
}

const DIFF_COLORS: Record<string, string> = { FOUNDATION: "#10b981", MODERATE: "#f59e0b", TRAP: "#f97316", ELITE: "#ef4444" }

export default function ManageQuestionsPage() {
  const [questions, setQuestions] = useState<Question[]>([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState("")
  const [subject, setSubject] = useState("")
  const [loading, setLoading] = useState(true)
  const [expanded, setExpanded] = useState<string | null>(null)

  const fetchQuestions = useCallback(async () => {
    setLoading(true)
    const params = new URLSearchParams({ page: String(page) })
    if (search) params.set("conceptTag", search)
    if (subject) params.set("subject", subject)
    const res = await fetch(`/api/admin/questions?${params}`)
    const data = await res.json()
    setQuestions(data.questions || []); setTotal(data.total || 0)
    setLoading(false)
  }, [page, search, subject])

  useEffect(() => { fetchQuestions() }, [fetchQuestions])

  async function toggleApprove(q: Question) {
    await fetch("/api/admin/questions", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: q.id, isApproved: !q.isApproved }),
    })
    toast.success(q.isApproved ? "Question unapproved" : "Question approved")
    fetchQuestions()
  }

  async function deleteQ(id: string) {
    if (!confirm("Delete this question?")) return
    await fetch(`/api/admin/questions?id=${id}`, { method: "DELETE" })
    toast.success("Question deleted")
    fetchQuestions()
  }

  return (
    <AdminShell>
      <div className="p-8">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold">Question Bank ({total})</h1>
          <a href="/admin/question-bank/generate" className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg text-sm font-medium">
            🤖 Generate AI Questions
          </a>
        </div>

        <div className="flex gap-3 mb-5">
          <input value={search} onChange={e => { setSearch(e.target.value); setPage(1) }} placeholder="Search by concept..."
            className="border border-slate-200 rounded-lg px-3 py-2 text-sm w-56 focus:outline-none focus:ring-2 focus:ring-indigo-500" />
          <select value={subject} onChange={e => { setSubject(e.target.value); setPage(1) }}
            className="border border-slate-200 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500">
            <option value="">All Subjects</option>
            {GPAT_SUBJECTS.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
        </div>

        {loading ? <div className="text-slate-400 py-8 text-center">Loading questions...</div> : (
          <div className="space-y-2">
            {questions.map(q => (
              <div key={q.id} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
                <div className="flex items-center gap-3 px-4 py-3 cursor-pointer" onClick={() => setExpanded(expanded === q.id ? null : q.id)}>
                  <span className="px-2 py-0.5 rounded text-xs font-medium" style={{ background: DIFF_COLORS[q.difficultyLabel] + "22", color: DIFF_COLORS[q.difficultyLabel] }}>{q.difficultyLabel}</span>
                  <span className="px-2 py-0.5 rounded text-xs bg-slate-100 text-slate-600">{q.subject}</span>
                  <span className="px-2 py-0.5 rounded text-xs bg-indigo-50 text-indigo-600">{q.conceptTag}</span>
                  <p className="flex-1 text-sm truncate">{q.text}</p>
                  <span className={`text-xs px-2 py-0.5 rounded ${q.isApproved ? "bg-emerald-50 text-emerald-600" : "bg-rose-50 text-rose-500"}`}>{q.isApproved ? "✓ Approved" : "Pending"}</span>
                  <span className="text-slate-400">{expanded === q.id ? "▲" : "▼"}</span>
                </div>
                {expanded === q.id && (
                  <div className="border-t border-slate-100 dark:border-slate-800 px-4 py-4">
                    <p className="text-sm font-medium mb-3">{q.text}</p>
                    {["A","B","C","D"].map(opt => (
                      <div key={opt} className={`flex gap-2 px-3 py-2 rounded-lg mb-2 text-sm ${q.correctOption === opt ? "bg-emerald-50 text-emerald-800" : "bg-slate-50 text-slate-700"}`}>
                        <span className="font-bold">{q.correctOption === opt ? "✅" : "❌"} {opt}.</span>
                        <span>{(q as unknown as Record<string, string>)[`option${opt}`]}</span>
                      </div>
                    ))}
                    <div className="mt-3 p-3 bg-blue-50 rounded-lg text-xs text-blue-800">
                      <strong>Explanation: </strong>{q.explanationCorrect}
                    </div>
                    <div className="flex gap-2 mt-3">
                      <button onClick={() => toggleApprove(q)}
                        className={`px-3 py-1.5 rounded text-xs font-medium ${q.isApproved ? "bg-amber-50 text-amber-700 border border-amber-200" : "bg-emerald-50 text-emerald-700 border border-emerald-200"}`}>
                        {q.isApproved ? "Unapprove" : "Approve"}
                      </button>
                      <button onClick={() => deleteQ(q.id)}
                        className="px-3 py-1.5 rounded text-xs font-medium bg-rose-50 text-rose-600 border border-rose-200">
                        Delete
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))}
            {questions.length === 0 && <div className="text-center py-12 text-slate-400">No questions found.</div>}
          </div>
        )}

        {total > 20 && (
          <div className="flex justify-center gap-2 mt-6">
            <button disabled={page === 1} onClick={() => setPage(p => p - 1)}
              className="px-4 py-2 border rounded-lg text-sm disabled:opacity-40">← Prev</button>
            <span className="px-4 py-2 text-sm text-slate-500">Page {page}</span>
            <button disabled={page * 20 >= total} onClick={() => setPage(p => p + 1)}
              className="px-4 py-2 border rounded-lg text-sm disabled:opacity-40">Next →</button>
          </div>
        )}
      </div>
    </AdminShell>
  )
}

