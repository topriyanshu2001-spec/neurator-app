export const dynamic = 'force-dynamic'
import { AdminShell } from "@/components/admin/AdminShell"

export default function ReviewQueuePage() {
  return (
    <AdminShell>
      <div className="p-8">
        <h1 className="text-2xl font-bold mb-6">Review Queue</h1>
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-6 text-center">
          <div className="text-4xl mb-3">🔍</div>
          <h3 className="font-semibold text-lg text-amber-800 mb-2">Review Queue</h3>
          <p className="text-amber-700 text-sm">Questions flagged during PDF extraction that couldn't be fully parsed will appear here for manual review.</p>
          <p className="text-amber-500 text-xs mt-3">No flagged questions at this time.</p>
        </div>
      </div>
    </AdminShell>
  )
}

