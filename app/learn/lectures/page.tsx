"use client"
import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { useSession } from "next-auth/react"
import { LearnShell } from "@/components/student/LearnShell"
import { GPAT_SUBJECTS } from "@/lib/constants"

interface Lesson {
  id: string; title: string; subject: string; conceptTag: string; topicArea: string
  masteryScore: number; masteryLevel: string; failCount: number; isRevised: boolean; createdAt: string
}

const MASTERY_COLORS: Record<string, { bg: string; text: string }> = {
  MASTERED: { bg: "#ecfdf5", text: "#059669" },
  STRONG: { bg: "#eff6ff", text: "#3b82f6" },
  DEVELOPING: { bg: "#fffbeb", text: "#d97706" },
  WEAK: { bg: "#fef2f2", text: "#ef4444" },
  UNKNOWN: { bg: "#f1f5f9", text: "#64748b" },
}

export default function LectureHallPage() {
  const { data: session } = useSession()
  const router = useRouter()
  const [lessons, setLessons] = useState<Lesson[]>([])
  const [loading, setLoading] = useState(true)
  const [subject, setSubject] = useState("ALL")
  const [masteryFilter, setMasteryFilter] = useState("ALL")
  const [sort, setSort] = useState("recent")
  const brandColor = session?.user?.institutePrimaryColor || "#6366f1"

  useEffect(() => {
    setLoading(true)
    const params = new URLSearchParams()
    if (subject !== "ALL") params.set("subject", subject)
    if (masteryFilter !== "ALL") params.set("masteryLevel", masteryFilter)
    fetch(`/api/lectures?${params}`)
      .then(r => r.json())
      .then(d => { setLessons(Array.isArray(d) ? d : []); setLoading(false) })
      .catch(() => setLoading(false))
  }, [subject, masteryFilter])

  const sorted = [...lessons].sort((a, b) => {
    if (sort === "recent") return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    if (sort === "weakest") return a.masteryScore - b.masteryScore
    if (sort === "fails") return b.failCount - a.failCount
    return 0
  })

  const stats = {
    total: lessons.length,
    mastered: lessons.filter(l => l.masteryLevel === "MASTERED").length,
    needWork: lessons.filter(l => l.masteryLevel === "WEAK" || l.masteryLevel === "DEVELOPING").length,
  }

  return (
    <LearnShell>
      <div className="p-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold">📚 Lecture Hall</h1>
            <p className="text-slate-400 text-sm mt-1">Your personalized AI-generated lessons</p>
          </div>
          <div className="flex gap-6 text-center">
            {[["Total Lessons", stats.total], ["Mastered", stats.mastered], ["Need Work", stats.needWork]].map(([l, v]) => (
              <div key={l as string}>
                <div className="text-2xl font-bold" style={{ color: brandColor }}>{v}</div>
                <div className="text-xs text-slate-400">{l}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap gap-3 mb-6">
          {/* Subject tabs */}
          <div className="flex gap-1 bg-slate-100 dark:bg-slate-800 rounded-xl p-1">
            {[{ id: "ALL", name: "All", icon: "📚" }, ...GPAT_SUBJECTS].map(s => (
              <button key={s.id} onClick={() => setSubject(s.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${subject === s.id ? "bg-white dark:bg-slate-700 shadow-sm" : "text-slate-500 hover:text-slate-700"}`}>
                {"icon" in s ? s.icon : ""} {"name" in s ? s.name.split(" ")[0] : "All"}
              </button>
            ))}
          </div>

          <select value={masteryFilter} onChange={e => setMasteryFilter(e.target.value)}
            className="border border-slate-200 rounded-lg px-3 py-1.5 text-xs bg-white dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500">
            <option value="ALL">All Mastery Levels</option>
            {["WEAK","DEVELOPING","STRONG","MASTERED"].map(m => <option key={m} value={m}>{m}</option>)}
          </select>

          <select value={sort} onChange={e => setSort(e.target.value)}
            className="border border-slate-200 rounded-lg px-3 py-1.5 text-xs bg-white dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500">
            <option value="recent">Most Recent</option>
            <option value="weakest">Weakest First</option>
            <option value="fails">Most Failed</option>
          </select>
        </div>

        {loading ? (
          <div className="grid grid-cols-3 gap-4">
            {[1,2,3,4,5,6].map(i => (
              <div key={i} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 animate-pulse">
                <div className="h-4 bg-slate-200 rounded mb-3 w-3/4" />
                <div className="h-3 bg-slate-100 rounded mb-2" />
                <div className="h-3 bg-slate-100 rounded w-1/2" />
              </div>
            ))}
          </div>
        ) : sorted.length === 0 ? (
          <div className="text-center py-16">
            <div className="text-5xl mb-4">📚</div>
            <h3 className="text-lg font-semibold mb-2">No lessons yet</h3>
            <p className="text-slate-400 text-sm mb-4">Take a quiz and answer questions wrong — the AI will generate personalized lessons for you!</p>
            <button onClick={() => router.push("/learn")}
              className="px-6 py-2.5 rounded-xl text-white font-medium text-sm" style={{ background: brandColor }}>
              Start a Quiz →
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-4">
            {sorted.map(l => {
              const mc = MASTERY_COLORS[l.masteryLevel] || MASTERY_COLORS.UNKNOWN
              const subj = GPAT_SUBJECTS.find(s => s.id === l.subject)
              return (
                <div key={l.id}
                  className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 cursor-pointer hover:shadow-md transition-shadow relative"
                  onClick={() => router.push(`/learn/lectures/${l.id}`)}>
                  {l.isRevised && <div className="absolute top-3 right-3 text-emerald-500 text-xs font-medium">✓ Revised</div>}
                  <div className="flex items-start justify-between mb-3">
                    <span className="px-2 py-0.5 rounded text-xs font-medium" style={{ background: (subj?.color || brandColor) + "22", color: subj?.color || brandColor }}>
                      {subj?.icon} {subj?.name.split(" ")[0] || l.subject}
                    </span>
                    <div className="w-10 h-10 rounded-full border-2 flex items-center justify-center text-xs font-bold flex-shrink-0"
                      style={{ borderColor: mc.text, color: mc.text }}>{l.masteryScore}%</div>
                  </div>
                  <div className="font-semibold text-sm mb-1">{l.conceptTag}</div>
                  <div className="text-xs text-slate-400 line-clamp-2 mb-3">{l.title}</div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs px-2 py-0.5 rounded font-medium" style={{ background: mc.bg, color: mc.text }}>{l.masteryLevel}</span>
                    {l.failCount > 3 && <span className="text-xs px-2 py-0.5 rounded bg-rose-50 text-rose-600 font-medium">⚠️ {l.failCount}× failed</span>}
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </LearnShell>
  )
}
