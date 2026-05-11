export const dynamic = 'force-dynamic'
import { AdminShell } from "@/components/admin/AdminShell"
import { prisma } from "@/lib/prisma"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { format } from "date-fns"

export default async function AdminsPage() {
  const session = await getServerSession(authOptions)
  if (!session) return null

  const admins = await prisma.user.findMany({
    where: { role: { in: ["INSTITUTE_ADMIN", "BATCH_MANAGER"] } },
    include: { institute: { select: { name: true } } },
    orderBy: { createdAt: "desc" },
  })

  return (
    <AdminShell>
      <div className="p-8">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold">Institute Admins</h1>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 dark:bg-slate-800">
              <tr>
                {["Name", "Email", "Institute", "Role", "Created", "Status"].map(h => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {admins.map(a => (
                <tr key={a.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                  <td className="px-4 py-3 font-medium">{a.name}</td>
                  <td className="px-4 py-3 text-slate-500 text-xs">{a.email}</td>
                  <td className="px-4 py-3 text-slate-500">{a.institute?.name || "—"}</td>
                  <td className="px-4 py-3">
                    <span className="px-2 py-0.5 rounded text-xs font-medium bg-blue-50 text-blue-700">{a.role.replace("_", " ")}</span>
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-400">{format(a.createdAt, "dd MMM yyyy")}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-0.5 rounded text-xs font-medium ${a.isActive ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-500"}`}>
                      {a.isActive ? "Active" : "Inactive"}
                    </span>
                  </td>
                </tr>
              ))}
              {admins.length === 0 && (
                <tr><td colSpan={6} className="px-4 py-8 text-center text-slate-400">No institute admins yet.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </AdminShell>
  )
}

