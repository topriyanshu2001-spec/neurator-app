export const dynamic = 'force-dynamic'
import { prisma } from "@/lib/prisma"
import { AdminShell } from "@/components/admin/AdminShell"
import Link from "next/link"
import { format } from "date-fns"

export default async function InstitutesPage() {
  const institutes = await prisma.institute.findMany({
    include: { _count: { select: { users: true, batches: true } } },
    orderBy: { createdAt: "desc" },
  })

  return (
    <AdminShell>
      <div className="p-8">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold">Institutes</h1>
          <Link href="/admin/institutes/new"
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg text-sm font-medium"
          >
            + New Institute
          </Link>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 dark:bg-slate-800">
              <tr>
                {["Name", "Slug", "Students", "Max Seats", "Status", "License Expiry", "Actions"].map(h => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {institutes.map(i => (
                <tr key={i.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                  <td className="px-4 py-3 font-medium">{i.name}</td>
                  <td className="px-4 py-3 text-slate-400 font-mono text-xs">{i.slug}</td>
                  <td className="px-4 py-3">{i._count.users}</td>
                  <td className="px-4 py-3">{i.maxSeats}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-1 rounded-md text-xs font-medium ${i.isActive ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-500"}`}>
                      {i.isActive ? "Active" : "Inactive"}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-sm text-slate-400">{format(i.licenseExpiry, "dd MMM yyyy")}</td>
                  <td className="px-4 py-3">
                    <Link href={`/admin/institutes/${i.id}`} className="text-indigo-600 hover:text-indigo-700 text-xs font-medium">Edit →</Link>
                  </td>
                </tr>
              ))}
              {institutes.length === 0 && (
                <tr><td colSpan={7} className="px-4 py-8 text-center text-slate-400 text-sm">No institutes yet. Create one to get started.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </AdminShell>
  )
}

