export const dynamic = 'force-dynamic'
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { getInstituteFilter } from "@/lib/utils"
import { DashboardShell } from "@/components/dashboard/DashboardShell"
import Link from "next/link"

export default async function DashboardHome() {
  const session = await getServerSession(authOptions)
  if (!session) return null

  const filter = getInstituteFilter(session)

  const [students, batches, sessions] = await Promise.all([
    prisma.user.count({ where: { ...filter, role: "STUDENT", isActive: true } }),
    prisma.batch.count({ where: filter }),
    prisma.quizSession.count({ where: { user: filter, startedAt: { gte: new Date(Date.now() - 86400000) } } }),
  ])

  const weakConcepts = await prisma.conceptMastery.groupBy({
    by: ["conceptTag", "subject"],
    where: { user: filter, masteryLevel: { in: ["WEAK", "DEVELOPING"] } },
    _avg: { masteryScore: true },
    _count: { userId: true },
    orderBy: { _avg: { masteryScore: "asc" } },
    take: 5,
  })

  const leaderboard = await prisma.user.findMany({
    where: { ...filter, role: "STUDENT" },
    orderBy: { currentStreak: "desc" },
    take: 5,
    select: { name: true, studentId: true, currentStreak: true },
  })

  const brandColor = session.user.institutePrimaryColor

  return (
    <DashboardShell>
      <div className="p-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold">Institute Dashboard</h1>
          <p className="text-slate-500 text-sm mt-1">Welcome back, {session.user.name}</p>
        </div>

        <div className="grid grid-cols-3 gap-4 mb-8">
          {[
            { label: "Total Students", value: students, icon: "🎓" },
            { label: "Sessions Today", value: sessions, icon: "⚡" },
            { label: "Batches", value: batches, icon: "👥" },
          ].map(s => (
            <div key={s.label} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
              <div className="text-2xl mb-2">{s.icon}</div>
              <div className="text-3xl font-bold" style={{ color: brandColor }}>{s.value}</div>
              <div className="text-sm text-slate-500 mt-1">{s.label}</div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-6">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
            <h3 className="font-semibold mb-4">🎯 Weakest Concepts</h3>
            {weakConcepts.length === 0 ? (
              <p className="text-sm text-slate-400">No data yet — students need to take quizzes first.</p>
            ) : weakConcepts.map(c => (
              <div key={c.conceptTag} className="flex justify-between items-center py-2 border-b border-slate-100 dark:border-slate-800 last:border-0">
                <div>
                  <div className="text-sm font-medium">{c.conceptTag}</div>
                  <div className="text-xs text-slate-400">{c.subject} · {c._count.userId} students affected</div>
                </div>
                <span className="text-xs font-semibold px-2 py-1 bg-rose-50 text-rose-600 rounded-md">
                  {Math.round(c._avg.masteryScore || 0)}%
                </span>
              </div>
            ))}
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
            <h3 className="font-semibold mb-4">🔥 Streak Leaderboard</h3>
            {leaderboard.map((s, i) => (
              <div key={s.studentId} className="flex items-center gap-3 py-2 border-b border-slate-100 dark:border-slate-800 last:border-0">
                <div className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold"
                  style={{ background: i < 3 ? ["#fbbf24","#9ca3af","#a78360"][i] : "#f1f5f9", color: i < 3 ? "#fff" : "#64748b" }}>
                  {i + 1}
                </div>
                <div className="flex-1 text-sm font-medium">{s.name}</div>
                <div className="text-sm font-semibold text-amber-500">🔥 {s.currentStreak}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-6 grid grid-cols-3 gap-4">
          {[
            { href: "/dashboard/students/new", label: "Add Student", icon: "➕" },
            { href: "/dashboard/students/upload", label: "Bulk Upload CSV", icon: "📤" },
            { href: "/dashboard/analytics", label: "View Analytics", icon: "📊" },
          ].map(a => (
            <Link key={a.href} href={a.href}
              className="flex items-center gap-3 p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl hover:border-indigo-300 transition-colors text-sm font-medium"
            >
              <span className="text-xl">{a.icon}</span>{a.label}
            </Link>
          ))}
        </div>
      </div>
    </DashboardShell>
  )
}
