import { AdminShell } from "@/components/admin/AdminShell"
import { prisma } from "@/lib/prisma"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { notFound } from "next/navigation"
import { format } from "date-fns"

export default async function InstituteDetailPage({ params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions)
  if (!session) return null

  const institute = await prisma.institute.findUnique({
    where: { id: params.id },
    include: { _count: { select: { users: true, batches: true } } },
  })
  if (!institute) notFound()

  const studentCount = await prisma.user.count({ where: { instituteId: institute.id, role: "STUDENT" } })
  const sessionCount = await prisma.quizSession.count({ where: { user: { instituteId: institute.id } } })

  return (
    <AdminShell>
      <div className="p-8 max-w-2xl">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-lg flex items-center justify-center text-white font-bold"
            style={{ background: institute.primaryColor }}>
            {institute.name.charAt(0)}
          </div>
          <div>
            <h1 className="text-2xl font-bold">{institute.name}</h1>
            <div className="text-sm text-slate-400 font-mono">{institute.slug}</div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 mb-6">
          {[
            { label: "Students", value: studentCount },
            { label: "Quiz Sessions", value: sessionCount },
            { label: "Max Seats", value: institute.maxSeats },
            { label: "License Expiry", value: format(institute.licenseExpiry, "dd MMM yyyy") },
          ].map(s => (
            <div key={s.label} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4">
              <div className="text-2xl font-bold" style={{ color: institute.primaryColor }}>{s.value}</div>
              <div className="text-sm text-slate-400 mt-1">{s.label}</div>
            </div>
          ))}
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
          <h3 className="font-semibold mb-4">Institute Details</h3>
          <div className="space-y-3 text-sm">
            {[
              ["Contact Email", institute.contactEmail || "—"],
              ["Contact Phone", institute.contactPhone || "—"],
              ["Brand Color", institute.primaryColor],
              ["Status", institute.isActive ? "Active" : "Inactive"],
              ["Created", format(institute.createdAt, "dd MMM yyyy")],
            ].map(([label, value]) => (
              <div key={label as string} className="flex justify-between py-2 border-b border-slate-100 dark:border-slate-800 last:border-0">
                <span className="text-slate-500">{label}</span>
                <span className="font-medium">{value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </AdminShell>
  )
}
