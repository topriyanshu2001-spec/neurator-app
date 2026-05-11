export const dynamic = 'force-dynamic'
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { getInstituteFilter } from "@/lib/utils"
import { DashboardShell } from "@/components/dashboard/DashboardShell"
import { CreateBatchForm } from "@/components/dashboard/CreateBatchForm"
import Link from "next/link"

export default async function BatchesPage() {
  const session = await getServerSession(authOptions)
  if (!session) return null

  const filter = getInstituteFilter(session)
  const batches = await prisma.batch.findMany({
    where: filter,
    include: { _count: { select: { users: true, sessions: true } } },
    orderBy: { createdAt: "asc" },
  })

  return (
    <DashboardShell>
      <div className="p-8">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold">Batches</h1>
          <CreateBatchForm />
        </div>

        <div className="grid grid-cols-2 gap-4">
          {batches.map(b => (
            <div key={b.id} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="font-semibold text-lg">{b.name}</h3>
                  {b.description && <p className="text-sm text-slate-400 mt-1">{b.description}</p>}
                </div>
                <span className={`px-2 py-1 rounded text-xs font-medium ${b.isActive ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-500"}`}>
                  {b.isActive ? "Active" : "Inactive"}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-3 mb-4">
                <div className="bg-slate-50 dark:bg-slate-800 rounded-lg p-3 text-center">
                  <div className="text-xl font-bold" style={{ color: session.user.institutePrimaryColor }}>{b._count.users}</div>
                  <div className="text-xs text-slate-400 mt-0.5">Students</div>
                </div>
                <div className="bg-slate-50 dark:bg-slate-800 rounded-lg p-3 text-center">
                  <div className="text-xl font-bold" style={{ color: session.user.institutePrimaryColor }}>{b._count.sessions}</div>
                  <div className="text-xs text-slate-400 mt-0.5">Sessions</div>
                </div>
              </div>
              <Link href={`/dashboard/batches/${b.id}`}
                className="block w-full text-center py-2 rounded-lg text-sm font-medium text-white"
                style={{ background: session.user.institutePrimaryColor }}>
                View Analytics →
              </Link>
            </div>
          ))}
          {batches.length === 0 && (
            <div className="col-span-2 text-center py-12 text-slate-400">
              No batches yet. Create your first batch above.
            </div>
          )}
        </div>
      </div>
    </DashboardShell>
  )
}
