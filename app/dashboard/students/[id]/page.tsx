export const dynamic = 'force-dynamic'
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { DashboardShell } from "@/components/dashboard/DashboardShell"
import { notFound } from "next/navigation"
import { format } from "date-fns"

export default async function StudentDetailPage({ params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions)
  if (!session) return null

  const student = await prisma.user.findUnique({
    where: { id: params.id, instituteId: session.user.instituteId || undefined },
    include: { batch: true },
  })
  if (!student) notFound()

  const [masteries, sessions, lessons] = await Promise.all([
    prisma.conceptMastery.findMany({ where: { userId: student.id }, orderBy: { masteryScore: "asc" } }),
    prisma.quizSession.findMany({ where: { userId: student.id, status: "COMPLETED" }, orderBy: { completedAt: "desc" }, take: 10 }),
    prisma.lesson.count({ where: { userId: student.id } }),
  ])

  const masteryByLevel = {
    MASTERED: masteries.filter(m => m.masteryLevel === "MASTERED").length,
    STRONG: masteries.filter(m => m.masteryLevel === "STRONG").length,
    DEVELOPING: masteries.filter(m => m.masteryLevel === "DEVELOPING").length,
    WEAK: masteries.filter(m => m.masteryLevel === "WEAK").length,
  }

  const colorMap: Record<string, string> = { MASTERED: "#10b981", STRONG: "#3b82f6", DEVELOPING: "#f59e0b", WEAK: "#ef4444", UNKNOWN: "#9ca3af" }

  return (
    <DashboardShell>
      <div className="p-8 max-w-4xl">
        {/* Header */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 mb-6 flex items-center gap-5">
          <div className="w-16 h-16 rounded-full flex items-center justify-center text-2xl font-bold text-white"
            style={{ background: session.user.institutePrimaryColor }}>
            {student.name.charAt(0)}
          </div>
          <div className="flex-1">
            <h1 className="text-2xl font-bold">{student.name}</h1>
            <div className="flex gap-4 text-sm text-slate-500 mt-1">
              <span>🆔 {student.studentId}</span>
              <span>📧 {student.email}</span>
              {student.batch && <span>👥 {student.batch.name}</span>}
            </div>
          </div>
          <div className="text-right">
            <div className="text-2xl font-bold text-amber-500">🔥 {student.currentStreak}</div>
            <div className="text-xs text-slate-400">day streak</div>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-4 gap-4 mb-6">
          {[
            { label: "Quiz Sessions", value: sessions.length },
            { label: "Lessons Generated", value: lessons },
            { label: "Concepts Mastered", value: masteryByLevel.MASTERED },
            { label: "Need Attention", value: masteryByLevel.WEAK },
          ].map(s => (
            <div key={s.label} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 text-center">
              <div className="text-2xl font-bold" style={{ color: session.user.institutePrimaryColor }}>{s.value}</div>
              <div className="text-xs text-slate-500 mt-1">{s.label}</div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-6">
          {/* Concept Mastery */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
            <h3 className="font-semibold mb-4">Concept Mastery</h3>
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {masteries.length === 0 ? (
                <p className="text-sm text-slate-400">No quiz data yet.</p>
              ) : masteries.map(m => (
                <div key={m.conceptTag} className="flex items-center gap-3">
                  <div className="flex-1 text-sm truncate">{m.conceptTag}</div>
                  <div className="w-24 h-1.5 bg-slate-100 rounded-full">
                    <div className="h-full rounded-full" style={{ width: m.masteryScore + "%", background: colorMap[m.masteryLevel] }} />
                  </div>
                  <div className="text-xs font-medium w-8 text-right" style={{ color: colorMap[m.masteryLevel] }}>{m.masteryScore}%</div>
                </div>
              ))}
            </div>
          </div>

          {/* Recent Sessions */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
            <h3 className="font-semibold mb-4">Recent Quiz Sessions</h3>
            <div className="space-y-2">
              {sessions.length === 0 ? (
                <p className="text-sm text-slate-400">No completed sessions yet.</p>
              ) : sessions.map(s => (
                <div key={s.id} className="flex items-center justify-between py-2 border-b border-slate-100 dark:border-slate-800 last:border-0">
                  <div>
                    <div className="text-sm font-medium">{s.subject.replace("_", " ")}</div>
                    <div className="text-xs text-slate-400">{s.completedAt ? format(s.completedAt, "dd MMM, hh:mm a") : "—"}</div>
                  </div>
                  <div className="text-sm font-semibold" style={{ color: session.user.institutePrimaryColor }}>
                    {s.score}/{s.totalQuestions}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </DashboardShell>
  )
}
