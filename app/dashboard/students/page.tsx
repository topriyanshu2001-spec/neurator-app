export const dynamic = 'force-dynamic'
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { getInstituteFilter } from "@/lib/utils"
import { DashboardShell } from "@/components/dashboard/DashboardShell"
import Link from "next/link"

export default async function StudentsPage() {
  const session = await getServerSession(authOptions)
  if (!session) return null

  const filter = getInstituteFilter(session)
  const students = await prisma.user.findMany({
    where: { ...filter, role: "STUDENT" },
    include: { batch: { select: { name: true } }, _count: { select: { quizSessions: true } } },
    orderBy: { createdAt: "asc" },
  })

  return (
    <DashboardShell>
      <div className="p-8">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold">Students ({students.length})</h1>
          <div className="flex gap-2">
            <Link href="/dashboard/students/new"
              className="px-4 py-2 rounded-lg text-sm font-medium text-white"
              style={{ background: session.user.institutePrimaryColor || "#6366f1" }}
            >
              + Add Student
            </Link>
            <Link href="/dashboard/students/upload"
              className="px-4 py-2 rounded-lg text-sm font-medium border border-slate-200 dark:border-slate-700"
            >
              ⬆️ Bulk CSV
            </Link>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 dark:bg-slate-800">
              <tr>
                {["ID", "Name", "Email", "Batch", "Sessions", "Streak", "Status", "Actions"].map(h => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {students.map(s => (
                <tr key={s.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                  <td className="px-4 py-3 font-mono text-xs" style={{ color: session.user.institutePrimaryColor }}>{s.studentId}</td>
                  <td className="px-4 py-3 font-medium">{s.name}</td>
                  <td className="px-4 py-3 text-slate-500 text-xs">{s.email}</td>
                  <td className="px-4 py-3 text-xs">{s.batch?.name || "—"}</td>
                  <td className="px-4 py-3">{s._count.quizSessions}</td>
                  <td className="px-4 py-3">{s.currentStreak > 0 ? `🔥${s.currentStreak}` : "—"}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-1 rounded text-xs font-medium ${s.isActive ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-500"}`}>
                      {s.isActive ? "Active" : "Inactive"}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <Link href={`/dashboard/students/${s.id}`} className="text-xs font-medium hover:underline" style={{ color: session.user.institutePrimaryColor }}>
                      View →
                    </Link>
                  </td>
                </tr>
              ))}
              {students.length === 0 && (
                <tr><td colSpan={8} className="px-4 py-8 text-center text-slate-400 text-sm">
                  No students yet. <Link href="/dashboard/students/new" className="text-indigo-600 underline">Add your first student</Link>
                </td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </DashboardShell>
  )
}
