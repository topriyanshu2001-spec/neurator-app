export const dynamic = 'force-dynamic'
"use client"
import { useEffect, useState } from "react"
import { AdminShell } from "@/components/admin/AdminShell"
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts"
import toast from "react-hot-toast"
import { GPAT_SUBJECTS } from "@/lib/constants"

interface Analysis {
  id: string; conceptTag: string; subject: string; frequencyCount: number
  yearsAppeared: string; questionCount: number; aiHarderCount: number
}

export default function AnalysisPage() {
  const [activeTab, setActiveTab] = useState("PHARM_CHEM")
  const [data, setData] = useState<Analysis[]>([])
  const [loading, setLoading] = useState(true)
  const [generating, setGenerating] = useState<string | null>(null)

  useEffect(() => {
    setLoading(true)
    fetch(`/api/admin/analyze-frequency?subject=${activeTab}`)
      .then(r => r.json()).then(d => { setData(d); setLoading(false) })
      .catch(() => setLoading(false))
  }, [activeTab])

  async function generateHarder(conceptTag: string, topicArea: string) {
    setGenerating(conceptTag)
    const res = await fetch("/api/admin/generate-questions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ conceptTag, topicArea, subject: activeTab, type: "harder", count: 5 }),
    })
    const result = await res.json()
    if (res.ok) toast.success(`Generated ${result.count} harder questions for ${conceptTag}!`)
    else toast.error("Generation failed")
    setGenerating(null)
  }

  const chartData = data.slice(0, 15).map(d => ({ name: d.conceptTag.slice(0, 20), count: d.frequencyCount }))

  return (
    <AdminShell>
      <div className="p-8">
        <h1 className="text-2xl font-bold mb-6">Frequency Analysis</h1>

        {/* Subject tabs */}
        <div className="flex gap-1 bg-slate-100 dark:bg-slate-800 rounded-xl p-1 mb-6 w-fit">
          {GPAT_SUBJECTS.map(s => (
            <button key={s.id} onClick={() => setActiveTab(s.id)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${activeTab === s.id ? "bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm" : "text-slate-500 hover:text-slate-700"}`}>
              {s.icon} {s.name.split(" ")[0]}
            </button>
          ))}
        </div>

        {loading ? <div className="text-slate-400 py-8 text-center">Loading analysis...</div> : (
          <>
            {chartData.length > 0 && (
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 mb-6">
                <h3 className="font-semibold mb-4">Top Concepts by Past Paper Frequency</h3>
                <ResponsiveContainer width="100%" height={260}>
                  <BarChart data={chartData} margin={{ left: -10 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                    <XAxis dataKey="name" fontSize={11} angle={-20} textAnchor="end" height={60} />
                    <YAxis fontSize={11} />
                    <Tooltip />
                    <Bar dataKey="count" fill="#6366f1" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
              <table className="w-full text-sm">
                <thead className="bg-slate-50 dark:bg-slate-800">
                  <tr>
                    {["Concept", "Frequency", "Years", "In Bank", "AI Harder", "Priority", "Actions"].map(h => (
                      <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {data.map(d => (
                    <tr key={d.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                      <td className="px-4 py-3 font-medium">{d.conceptTag}</td>
                      <td className="px-4 py-3 font-bold text-indigo-600">{d.frequencyCount}×</td>
                      <td className="px-4 py-3 text-xs text-slate-400">{d.yearsAppeared}</td>
                      <td className="px-4 py-3">{d.questionCount}</td>
                      <td className="px-4 py-3">{d.aiHarderCount}</td>
                      <td className="px-4 py-3">
                        {d.frequencyCount >= 5 && <span className="px-2 py-0.5 bg-rose-50 text-rose-600 rounded text-xs font-medium">🔥 High</span>}
                      </td>
                      <td className="px-4 py-3">
                        <button
                          onClick={() => generateHarder(d.conceptTag, d.conceptTag)}
                          disabled={generating === d.conceptTag}
                          className="px-3 py-1 bg-indigo-600 text-white rounded text-xs font-medium disabled:opacity-60">
                          {generating === d.conceptTag ? "..." : "Generate Harder"}
                        </button>
                      </td>
                    </tr>
                  ))}
                  {data.length === 0 && (
                    <tr><td colSpan={7} className="px-4 py-8 text-center text-slate-400 text-sm">
                      No analysis data yet. Upload a past paper PDF first.
                    </td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </AdminShell>
  )
}

