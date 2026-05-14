"use client"
import { useState, useEffect } from "react"
import { AdminShell } from "@/components/admin/AdminShell"
import toast from "react-hot-toast"

export default function AdminStudentsPage() {
  const [students, setStudents] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [resetting, setResetting] = useState<string | null>(null)
  const [search, setSearch] = useState("")

  useEffect(() => {
    fetch("/api/admin/students")
      .then(r => r.json())
      .then(data => { setStudents(data); setLoading(false) })
  }, [])

  async function resetProgress(userId: string, name: string) {
    if (!confirm("Reset all progress for " + name + "? This cannot be undone!")) return
    setResetting(userId)
    const res = await fetch("/api/admin/reset-progress", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId })
    })
    if (res.ok) toast.success("Progress reset for " + name)
    else toast.error("Failed to reset")
    setResetting(null)
  }

  const filtered = students.filter(s =>
    s.name.toLowerCase().includes(search.toLowerCase()) ||
    s.email.toLowerCase().includes(search.toLowerCase()) ||
    s.studentId.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <AdminShell>
      <div className="p-8">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold">All Students</h1>
          <input value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Search name, email, ID..."
            className="border border-slate-200 rounded-lg px-3 py-2 text-sm w-64 focus:outline-none focus:ring-2 focus:ring-indigo-500" />
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 dark:bg-slate-800">
              <tr>
                {["Student ID", "Name", "Email", "Institute", "Streak", "Status", "Reset"].map(h => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {loading && <tr><td colSpan={7} className="px-4 py-8 text-center text-slate-400">Loading...</td></tr>}
              {!loading && filtered.map((s: any) => (
                <tr key={s.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                  <td className="px-4 py-3 font-mono text-xs">{s.studentId}</td>
                  <td className="px-4 py-3 font-medium">{s.name}</td>
                  <td className="px-4 py-3 text-slate-500 text-xs">{s.email}</td>
                  <td className="px-4 py-3 text-slate-500 text-xs">{s.institute?.name || "Direct"}</td>
                  <td className="px-4 py-3">{s.currentStreak} days</td>
                  <td className="px-4 py-3">
                    <span className={"px-2 py-0.5 rounded text-xs font-medium " + (s.isActive ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-500")}>
                      {s.isActive ? "Active" : "Inactive"}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <button onClick={() => resetProgress(s.id, s.name)} disabled={resetting === s.id}
                      className="px-3 py-1 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded text-xs font-medium disabled:opacity-50">
                      {resetting === s.id ? "Resetting..." : "Reset"}
                    </button>
                  </td>
                </tr>
              ))}
              {!loading && filtered.length === 0 && (
                <tr><td colSpan={7} className="px-4 py-8 text-center text-slate-400">No students found.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </AdminShell>
  )
}