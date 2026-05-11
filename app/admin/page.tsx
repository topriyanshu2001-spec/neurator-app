export const dynamic = 'force-dynamic'
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { AdminShell } from "@/components/admin/AdminShell"

export default async function AdminDashboard() {
  const session = await getServerSession(authOptions)
  if (!session) return null

  const [institutes, users, questions, sessions] = await Promise.all([
    prisma.institute.count(),
    prisma.user.count({ where: { role: "STUDENT" } }),
    prisma.question.count(),
    prisma.quizSession.count({ where: { startedAt: { gte: new Date(Date.now() - 86400000) } } }),
  ])

  const topFailing = await prisma.conceptMastery.groupBy({
    by: ["conceptTag", "subject"],
    _avg: { masteryScore: true },
    _sum: { failCount: true },
    orderBy: { _sum: { failCount: "desc" } },
    take: 5,
  })

  return (
    <AdminShell>
      <div className="p-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Platform Overview</h1>
          <p className="text-slate-500 text-sm mt-1">NeuraTutor Super Admin Dashboard</p>
        </div>

        {/* Stats grid */}
        <div className="grid grid-cols-4 gap-4 mb-8">
          {[
            { label: "Total Institutes", value: institutes, icon: "🏫", color: "text-indigo-600" },
            { label: "Total Students", value: users, icon: "🎓", color: "text-emerald-600" },
            { label: "Questions in Bank", value: questions, icon: "❓", color: "text-amber-600" },
            { label: "Sessions Today", value: sessions, icon: "📊", color: "text-rose-600" },
          ].map(s => (
            <div key={s.label} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
              <div className="text-2xl mb-2">{s.icon}</div>
              <div className={`text-3xl font-bold ${s.color}`}>{s.value}</div>
              <div className="text-sm text-slate-500 mt-1">{s.label}</div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-6">
          {/* Top failing concepts */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
            <h3 className="font-semibold text-slate-900 dark:text-white mb-4">Top Failing Concepts</h3>
            {topFailing.length === 0 ? (
              <p className="text-sm text-slate-400">No data yet. Seed the database first.</p>
            ) : (
              topFailing.map(c => (
                <div key={c.conceptTag} className="flex items-center justify-between py-2.5 border-b border-slate-100 dark:border-slate-800 last:border-0">
                  <div>
                    <div className="text-sm font-medium">{c.conceptTag}</div>
                    <div className="text-xs text-slate-400">{c.subject}</div>
                  </div>
                  <span className="text-xs font-semibold px-2 py-1 bg-rose-50 text-rose-600 rounded-md">
                    {c._sum.failCount} fails
                  </span>
                </div>
              ))
            )}
          </div>

          {/* Quick actions */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
            <h3 className="font-semibold text-slate-900 dark:text-white mb-4">Quick Actions</h3>
            <div className="space-y-2">
              {[
                { href: "/admin/institutes/new", label: "Create New Institute", icon: "🏫" },
                { href: "/admin/question-bank/upload", label: "Upload Past Paper PDF", icon: "📤" },
                { href: "/admin/question-bank/generate", label: "Generate AI Questions", icon: "🤖" },
                { href: "/admin/current-affairs", label: "Generate Today's Affairs", icon: "📰" },
              ].map(a => (
                <a key={a.href} href={a.href}
                  className="flex items-center gap-3 p-3 rounded-lg bg-slate-50 dark:bg-slate-800 hover:bg-indigo-50 dark:hover:bg-slate-700 transition-colors text-sm font-medium"
                >
                  <span>{a.icon}</span>{a.label}
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </AdminShell>
  )
}

