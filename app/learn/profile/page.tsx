"use client"
import { useEffect, useState } from "react"
import { useSession } from "next-auth/react"
import { RadarChart, Radar, PolarGrid, PolarAngleAxis, ResponsiveContainer, Tooltip } from "recharts"
import { LearnShell } from "@/components/student/LearnShell"
import { GPAT_SUBJECTS } from "@/lib/constants"

interface Mastery { subject: string; conceptTag: string; masteryScore: number; masteryLevel: string; failCount: number; passCount: number }
interface Stats { sessions: number; lessons: number; masteries: number }

const MC: Record<string, string> = { MASTERED: "#10b981", STRONG: "#3b82f6", DEVELOPING: "#f59e0b", WEAK: "#ef4444", UNKNOWN: "#9ca3af" }

export default function ProfilePage() {
  const { data: session } = useSession()
  const [masteries, setMasteries] = useState<Mastery[]>([])
  const [stats, setStats] = useState<Stats>({ sessions: 0, lessons: 0, masteries: 0 })
  const [loading, setLoading] = useState(true)
  const brandColor = session?.user?.institutePrimaryColor || "#6366f1"

  useEffect(() => {
    Promise.all([
      fetch("/api/student/mastery").then(r => r.json()),
      fetch("/api/student/profile").then(r => r.json()),
    ]).then(([m, p]) => {
      setMasteries(Array.isArray(m) ? m : [])
      if (p.stats) setStats(p.stats)
      setLoading(false)
    }).catch(() => setLoading(false))
  }, [])

  const radarData = GPAT_SUBJECTS.map(s => {
    const sm = masteries.filter(m => m.subject === s.id)
    const avg = sm.length ? Math.round(sm.reduce((a, m) => a + m.masteryScore, 0) / sm.length) : 0
    return { subject: s.icon + " " + s.name.split(" ")[0], mastery: avg }
  })

  const bySubject = GPAT_SUBJECTS.map(s => ({
    ...s,
    concepts: masteries.filter(m => m.subject === s.id).sort((a, b) => a.masteryScore - b.masteryScore),
  }))

  return (
    <LearnShell>
      <div className="p-8 max-w-3xl">
        {/* Profile header */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 mb-6 flex items-center gap-5">
          <div className="w-20 h-20 rounded-full flex items-center justify-center text-3xl font-bold text-white flex-shrink-0"
            style={{ background: brandColor }}>
            {session?.user?.name?.charAt(0) || "S"}
          </div>
          <div className="flex-1 min-w-0">
            <h1 className="text-2xl font-bold">{session?.user?.name}</h1>
            <div className="flex flex-wrap gap-3 text-sm text-slate-500 mt-1">
              <span className="font-mono text-xs">🆔 {session?.user?.studentId}</span>
            </div>
            <div className="flex gap-6 mt-4">
              {[
                { label: "Sessions", value: stats.sessions },
                { label: "Lessons", value: stats.lessons },
                { label: "Mastered", value: stats.masteries },
                { label: "Day Streak", value: `🔥 ${(session?.user as { currentStreak?: number })?.currentStreak ?? 0}` },
              ].map(s => (
                <div key={s.label}>
                  <div className="text-xl font-bold" style={{ color: brandColor }}>{s.value}</div>
                  <div className="text-xs text-slate-400">{s.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-6 mb-6">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
            <h3 className="font-semibold text-sm mb-4">Mastery Radar</h3>
            <ResponsiveContainer width="100%" height={220}>
              <RadarChart data={radarData} margin={{ top: 10, right: 20, bottom: 10, left: 20 }}>
                <PolarGrid />
                <PolarAngleAxis dataKey="subject" fontSize={10} />
                <Tooltip formatter={(v) => [v + "%", "Mastery"]} />
                <Radar dataKey="mastery" fill={brandColor} fillOpacity={0.35} stroke={brandColor} strokeWidth={2} />
              </RadarChart>
            </ResponsiveContainer>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
            <h3 className="font-semibold text-sm mb-4">Mastery Distribution</h3>
            {loading ? <div className="h-32 bg-slate-100 animate-pulse rounded-lg" /> : (
              <div className="space-y-3">
                {["MASTERED","STRONG","DEVELOPING","WEAK","UNKNOWN"].map(level => {
                  const count = masteries.filter(m => m.masteryLevel === level).length
                  const pct = masteries.length ? Math.round(count / masteries.length * 100) : 0
                  return (
                    <div key={level} className="flex items-center gap-3">
                      <div className="w-20 text-xs font-medium" style={{ color: MC[level] }}>{level}</div>
                      <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
                        <div className="h-full rounded-full" style={{ width: pct + "%", background: MC[level] }} />
                      </div>
                      <div className="text-xs text-slate-400 w-8">{count}</div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </div>

        {/* By subject */}
        {bySubject.map(s => s.concepts.length > 0 && (
          <div key={s.id} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 mb-4">
            <h3 className="font-semibold text-sm mb-4 flex items-center gap-2">
              <span>{s.icon}</span> {s.name}
            </h3>
            <div className="space-y-2">
              {s.concepts.map(m => (
                <div key={m.conceptTag} className="flex items-center gap-3">
                  <div className="flex-1 text-xs text-slate-600 truncate">{m.conceptTag}</div>
                  <div className="w-28 h-1.5 bg-slate-100 rounded-full">
                    <div className="h-full rounded-full" style={{ width: m.masteryScore + "%", background: MC[m.masteryLevel] }} />
                  </div>
                  <div className="text-xs font-bold w-8 text-right" style={{ color: MC[m.masteryLevel] }}>{m.masteryScore}%</div>
                  <div className="text-xs text-slate-300 w-12 text-right">{m.passCount}✓ {m.failCount}✗</div>
                </div>
              ))}
            </div>
          </div>
        ))}

        {masteries.length === 0 && !loading && (
          <div className="text-center py-10 text-slate-400">
            <div className="text-4xl mb-3">📊</div>
            <p className="text-sm">No mastery data yet — take some quizzes to track your progress!</p>
          </div>
        )}
      </div>
    </LearnShell>
  )
}
