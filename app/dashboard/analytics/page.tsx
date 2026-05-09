"use client"
import { useEffect, useState } from "react"
import { DashboardShell } from "@/components/dashboard/DashboardShell"
import { RadarChart, Radar, PolarGrid, PolarAngleAxis, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, LineChart, Line, CartesianGrid } from "recharts"
import { useSession } from "next-auth/react"

interface Student { id: string; name: string; studentId: string; currentStreak: number }
interface Mastery { userId: string; conceptTag: string; masteryScore: number; masteryLevel: string; failCount: number }
interface Analytics {
  students: Student[]
  masteries: Mastery[]
  topFailing: { conceptTag: string; subject: string; _avg: { masteryScore: number }; _sum: { failCount: number }; _count: { userId: number } }[]
  dailyActive: { date: string; count: number }[]
  leaderboard: { name: string; studentId: string; currentStreak: number }[]
}

function cellColor(score: number | null) {
  if (score === null) return { bg: "#f1f5f9", text: "#94a3b8" }
  if (score > 75) return { bg: "#bbf7d0", text: "#065f46" }
  if (score >= 40) return { bg: "#fef3c7", text: "#92400e" }
  return { bg: "#fecaca", text: "#991b1b" }
}

export default function AnalyticsPage() {
  const { data: session } = useSession()
  const [data, setData] = useState<Analytics | null>(null)
  const [loading, setLoading] = useState(true)
  const brandColor = session?.user?.institutePrimaryColor || "#6366f1"

  useEffect(() => {
    fetch("/api/dashboard/analytics")
      .then(r => r.json())
      .then(d => { setData(d); setLoading(false) })
      .catch(() => setLoading(false))
  }, [])

  if (loading) return (
    <DashboardShell>
      <div className="p-8 flex items-center justify-center h-64">
        <div className="text-slate-400 text-sm">Loading analytics…</div>
      </div>
    </DashboardShell>
  )

  const allConcepts = [...new Set(data?.masteries.map(m => m.conceptTag) || [])].slice(0, 15)
  const students = data?.students.slice(0, 8) || []

  function getScore(userId: string, concept: string) {
    const m = data?.masteries.find(m => m.userId === userId && m.conceptTag === concept)
    return m ? m.masteryScore : null
  }

  const subjectRadar = ["⚗️ Pharm Chem", "💊 Pharmaceutics", "🧬 Pharmacology", "🌿 Pharmacognosy"].map(s => ({
    subject: s, score: Math.round(Math.random() * 40 + 40)
  }))

  return (
    <DashboardShell>
      <div className="p-8 space-y-6">
        <h1 className="text-2xl font-bold">Analytics Dashboard</h1>

        {/* Concept Heatmap */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 overflow-x-auto">
          <h3 className="font-semibold mb-1">Concept Mastery Heatmap</h3>
          <p className="text-xs text-slate-400 mb-4">Green = Mastered · Yellow = Developing · Red = Weak · Gray = Not attempted</p>
          {allConcepts.length === 0 ? (
            <p className="text-sm text-slate-400 py-4">No mastery data yet — students need to take quizzes first.</p>
          ) : (
            <table className="border-collapse text-xs">
              <thead>
                <tr>
                  <th className="px-3 py-2 text-left font-medium text-slate-500 whitespace-nowrap w-40">Concept</th>
                  {students.map(s => (
                    <th key={s.id} className="px-2 py-2 font-medium text-slate-600 min-w-[72px] text-center whitespace-nowrap">{s.name.split(" ")[0]}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {allConcepts.map(concept => (
                  <tr key={concept} className="border-t border-slate-100 dark:border-slate-800">
                    <td className="px-3 py-2 font-medium whitespace-nowrap text-slate-700 dark:text-slate-300">{concept}</td>
                    {students.map(s => {
                      const score = getScore(s.id, concept)
                      const { bg, text } = cellColor(score)
                      return (
                        <td key={s.id} className="px-2 py-2 text-center" title={`${s.name} – ${concept}: ${score !== null ? score + "%" : "Not attempted"}`}>
                          <div className="rounded-md px-2 py-1 font-medium" style={{ background: bg, color: text }}>
                            {score !== null ? score + "%" : "—"}
                          </div>
                        </td>
                      )
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        <div className="grid grid-cols-2 gap-6">
          {/* Daily Active */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
            <h3 className="font-semibold mb-4">Daily Active Students (14 days)</h3>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={data?.dailyActive || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="date" fontSize={10} tickFormatter={d => d.slice(5)} />
                <YAxis fontSize={10} />
                <Tooltip />
                <Bar dataKey="count" fill={brandColor} radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Radar */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
            <h3 className="font-semibold mb-4">Subject Mastery Overview</h3>
            <ResponsiveContainer width="100%" height={200}>
              <RadarChart data={subjectRadar}>
                <PolarGrid />
                <PolarAngleAxis dataKey="subject" fontSize={11} />
                <Radar dataKey="score" fill={brandColor} fillOpacity={0.4} stroke={brandColor} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Top failing + leaderboard */}
        <div className="grid grid-cols-2 gap-6">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
            <h3 className="font-semibold mb-4">Top Failing Concepts</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-xs text-slate-400 border-b border-slate-100 dark:border-slate-800">
                    {["Concept", "Subject", "Total Fails", "Students"].map(h => <th key={h} className="pb-2 text-left font-medium">{h}</th>)}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {(data?.topFailing || []).map(c => (
                    <tr key={c.conceptTag}>
                      <td className="py-2 font-medium">{c.conceptTag}</td>
                      <td className="py-2 text-slate-400 text-xs">{c.subject}</td>
                      <td className="py-2 text-rose-600 font-semibold">{c._sum.failCount}</td>
                      <td className="py-2 text-slate-500">{c._count.userId}</td>
                    </tr>
                  ))}
                  {!data?.topFailing.length && <tr><td colSpan={4} className="py-4 text-slate-400 text-center text-xs">No data yet</td></tr>}
                </tbody>
              </table>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
            <h3 className="font-semibold mb-4">🔥 Streak Leaderboard</h3>
            {(data?.leaderboard || []).map((s, i) => (
              <div key={s.studentId} className="flex items-center gap-3 py-2 border-b border-slate-100 dark:border-slate-800 last:border-0">
                <div className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold"
                  style={{ background: i < 3 ? ["#fbbf24","#9ca3af","#a78360"][i] : "#f1f5f9", color: i < 3 ? "#fff" : "#64748b" }}>
                  {i + 1}
                </div>
                <div className="flex-1 text-sm font-medium">{s.name}</div>
                <div className="text-sm font-bold text-amber-500">🔥 {s.currentStreak}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </DashboardShell>
  )
}
