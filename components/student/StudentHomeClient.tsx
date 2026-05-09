"use client"
import { useRouter } from "next/navigation"
import { RadarChart, Radar, PolarGrid, PolarAngleAxis, ResponsiveContainer, Tooltip } from "recharts"
import { GPAT_SUBJECTS } from "@/lib/constants"

interface SubjectData {
  id: string; name: string; icon: string; color: string; bg: string
  masteryAvg: number; weakestConcept: string; activeSessionId: string | null; questionsAnswered: number
}
interface Mastery { conceptTag: string; masteryScore: number; masteryLevel: string; failCount: number; subject: string }

function masteryColor(s: number) {
  if (s >= 80) return "#10b981"; if (s >= 60) return "#3b82f6"; if (s >= 40) return "#f59e0b"; if (s > 0) return "#ef4444"; return "#9ca3af"
}
function masteryLabel(s: number) {
  if (s >= 80) return "MASTERED"; if (s >= 60) return "STRONG"; if (s >= 40) return "DEVELOPING"; if (s > 0) return "WEAK"; return "NOT STARTED"
}

export function StudentHomeClient({ user, subjectData, masteries, weakConcepts, recentPosts, brandColor }: {
  user: { name: string; studentId: string; instituteName: string; currentStreak: number } | null
  subjectData: SubjectData[]
  masteries: Mastery[]
  weakConcepts: Mastery[]
  recentPosts: { id: string; title: string; category: string; summary: string }[]
  brandColor: string
}) {
  const router = useRouter()
  const radarData = subjectData.map(s => ({ subject: s.icon + " " + s.name.split(" ")[0], mastery: s.masteryAvg }))

  return (
    <div className="p-8 space-y-6 max-w-5xl">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold">Welcome back, {user?.name?.split(" ")[0] || "Student"} 👋</h1>
        <div className="flex flex-wrap gap-4 text-sm text-slate-500 mt-1">
          {user?.studentId && <span>🆔 {user.studentId}</span>}
          {user?.instituteName && <span>🏫 {user.instituteName}</span>}
          <span className="font-semibold" style={{ color: "#f59e0b" }}>🔥 {user?.currentStreak || 0} day streak</span>
        </div>
      </div>

      {/* Subject cards */}
      <div className="grid grid-cols-2 gap-4">
        {subjectData.map(s => (
          <div key={s.id} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 relative overflow-hidden">
            <div className="absolute top-0 left-0 right-0 h-1 rounded-t-xl" style={{ background: s.color }} />
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-3">
                <span className="text-3xl">{s.icon}</span>
                <div>
                  <div className="font-semibold text-sm leading-tight">{s.name}</div>
                  <div className="text-xs text-slate-400 mt-0.5">Weakest: {s.weakestConcept}</div>
                </div>
              </div>
              <div className="w-12 h-12 rounded-full border-2 flex items-center justify-center text-xs font-bold flex-shrink-0"
                style={{ borderColor: masteryColor(s.masteryAvg), color: masteryColor(s.masteryAvg) }}>
                {s.masteryAvg}%
              </div>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium px-2 py-0.5 rounded" style={{ background: masteryColor(s.masteryAvg) + "22", color: masteryColor(s.masteryAvg) }}>
                {masteryLabel(s.masteryAvg)}
              </span>
              <button onClick={() => router.push(`/learn/quiz/${s.id}`)}
                className="text-sm font-medium px-4 py-1.5 rounded-lg text-white"
                style={{ background: s.color }}>
                {s.activeSessionId ? "Continue →" : "Start Quiz →"}
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Radar + Weak concepts */}
      <div className="grid grid-cols-2 gap-6">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
          <h3 className="font-semibold mb-4 text-sm">Subject Mastery Radar</h3>
          <ResponsiveContainer width="100%" height={200}>
            <RadarChart data={radarData} margin={{ top: 10, right: 20, bottom: 10, left: 20 }}>
              <PolarGrid />
              <PolarAngleAxis dataKey="subject" fontSize={10} />
              <Tooltip formatter={(v) => [v + "%", "Mastery"]} />
              <Radar dataKey="mastery" fill={brandColor} fillOpacity={0.35} stroke={brandColor} strokeWidth={2} />
            </RadarChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
          <h3 className="font-semibold mb-4 text-sm">🎯 Needs Attention</h3>
          {weakConcepts.length === 0 ? (
            <div className="text-center py-6">
              <div className="text-3xl mb-2">🎉</div>
              <p className="text-sm text-slate-400">No weak areas yet! Start a quiz to track your mastery.</p>
            </div>
          ) : (
            <div className="space-y-2">
              {weakConcepts.map(m => (
                <div key={m.conceptTag} className="flex items-center justify-between py-2 border-b border-slate-100 dark:border-slate-800 last:border-0">
                  <div>
                    <div className="text-sm font-medium">{m.conceptTag}</div>
                    <div className="text-xs text-slate-400">{m.failCount} failures</div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold px-2 py-0.5 rounded" style={{ background: masteryColor(m.masteryScore) + "22", color: masteryColor(m.masteryScore) }}>
                      {m.masteryScore}%
                    </span>
                    <button onClick={() => router.push("/learn/lectures")} className="text-xs text-indigo-600 hover:underline">Review</button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Current affairs preview */}
      {recentPosts.length > 0 && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-sm">📰 Today's Current Affairs</h3>
            <button onClick={() => router.push("/learn/current-affairs")} className="text-xs text-indigo-600 hover:underline">View All →</button>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {recentPosts.map(p => (
              <div key={p.id} className="bg-slate-50 dark:bg-slate-800 rounded-lg p-3 cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
                onClick={() => router.push("/learn/current-affairs")}>
                <span className="text-xs font-medium px-2 py-0.5 rounded bg-indigo-50 text-indigo-600 mb-2 inline-block">{p.category}</span>
                <div className="text-sm font-medium line-clamp-2">{p.title}</div>
                <button className="text-xs font-semibold mt-2" style={{ color: brandColor }}>Answer Daily Quiz →</button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
