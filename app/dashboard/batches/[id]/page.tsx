export const dynamic = 'force-dynamic'
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { DashboardShell } from "@/components/dashboard/DashboardShell"
import { notFound } from "next/navigation"

export default async function BatchDetailPage({ params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions)
  if (!session) return null

  const batch = await prisma.batch.findFirst({
    where: { id: params.id, instituteId: session.user.instituteId || undefined },
    include: {
      users: { select: { id: true, name: true, studentId: true, currentStreak: true, _count: { select: { quizSessions: true } } } },
      _count: { select: { sessions: true } },
    },
  })
  if (!batch) notFound()

  return (
    <DashboardShell>
      <div className="p-8">
        <h1 className="text-2xl font-bold mb-2">{batch.name}</h1>
        <p className="text-slate-400 text-sm mb-6">{batch.description || "No description"}</p>

        <div className="grid grid-cols-2 gap-4 mb-6">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4">
            <div className="text-2xl font-bold" style={{ color: session.user.institutePrimaryColor }}>{batch.users.length}</div>
            <div className="text-sm text-slate-400 mt-1">Students</div>
          </div>
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4">
            <div className="text-2xl font-bold" style={{ color: session.user.institutePrimaryColor }}>{batch._count.sessions}</div>
            <div className="text-sm text-slate-400 mt-1">Total Sessions</div>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 dark:bg-slate-800">
              <tr>
                {["Student ID", "Name", "Sessions", "Streak"].map(h => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {batch.users.map(s => (
                <tr key={s.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                  <td className="px-4 py-3 font-mono text-xs" style={{ color: session.user.institutePrimaryColor }}>{s.studentId}</td>
                  <td className="px-4 py-3 font-medium">{s.name}</td>
                  <td className="px-4 py-3">{s._count.quizSessions}</td>
                  <td className="px-4 py-3">{s.currentStreak > 0 ? `🔥${s.currentStreak}` : "—"}</td>
                </tr>
              ))}
              {batch.users.length === 0 && (
                <tr><td colSpan={4} className="px-4 py-8 text-center text-slate-400">No students in this batch yet.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </DashboardShell>
  )
}
