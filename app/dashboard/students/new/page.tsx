"use client"
import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import toast from "react-hot-toast"
import { DashboardShell } from "@/components/dashboard/DashboardShell"

export default function NewStudentPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [batches, setBatches] = useState<{ id: string; name: string }[]>([])
  const [form, setForm] = useState({ name: "", email: "", phone: "", batchId: "" })
  const [result, setResult] = useState<{ studentId: string; tempPassword: string } | null>(null)

  useEffect(() => {
    fetch("/api/dashboard/batches").then(r => r.json()).then(setBatches).catch(() => {})
  }, [])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    const res = await fetch("/api/dashboard/students", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    })
    const data = await res.json()
    if (!res.ok) { toast.error(data.error || "Failed"); setLoading(false); return }
    setResult({ studentId: data.student.studentId, tempPassword: data.tempPassword })
    toast.success("Student created!")
    setLoading(false)
  }

  return (
    <DashboardShell>
      <div className="p-8 max-w-lg">
        <h1 className="text-2xl font-bold mb-6">Add New Student</h1>
        {result ? (
          <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-6">
            <div className="text-lg font-semibold text-emerald-800 mb-4">✅ Student Created Successfully!</div>
            <div className="space-y-2 text-sm">
              <div><span className="font-medium">Student ID:</span> <code className="bg-white px-2 py-0.5 rounded font-mono">{result.studentId}</code></div>
              <div><span className="font-medium">Temp Password:</span> <code className="bg-white px-2 py-0.5 rounded font-mono">{result.tempPassword}</code></div>
            </div>
            <p className="text-xs text-emerald-600 mt-3">Student will be prompted to change password on first login.</p>
            <div className="flex gap-2 mt-4">
              <button onClick={() => { setResult(null); setForm({ name:"",email:"",phone:"",batchId:"" }) }}
                className="px-4 py-2 bg-emerald-600 text-white rounded-lg text-sm font-medium">Add Another</button>
              <button onClick={() => router.push("/dashboard/students")}
                className="px-4 py-2 border border-emerald-300 rounded-lg text-sm">View All Students</button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
            {[
              { label: "Full Name *", name: "name", placeholder: "Priya Sharma" },
              { label: "Email Address *", name: "email", placeholder: "student@email.com", type: "email" },
              { label: "Phone (optional)", name: "phone", placeholder: "9876543210" },
            ].map(f => (
              <div key={f.name}>
                <label className="block text-sm font-medium mb-1.5">{f.label}</label>
                <input
                  name={f.name} value={(form as unknown as Record<string, string>)[f.name]}
                  onChange={e => setForm(p => ({ ...p, [e.target.name]: e.target.value }))}
                  placeholder={f.placeholder} type={f.type || "text"}
                  required={f.label.includes("*")}
                  className="w-full border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2.5 text-sm bg-white dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            ))}
            <div>
              <label className="block text-sm font-medium mb-1.5">Assign to Batch</label>
              <select value={form.batchId} onChange={e => setForm(p => ({ ...p, batchId: e.target.value }))}
                className="w-full border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2.5 text-sm bg-white dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="">No batch (assign later)</option>
                {batches.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
              </select>
            </div>
            <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 text-xs text-amber-700">
              ⚡ Student ID and temporary password will be auto-generated
            </div>
            <div className="flex gap-3 pt-2">
              <button type="submit" disabled={loading}
                className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2.5 rounded-lg text-sm font-medium disabled:opacity-60"
              >
                {loading ? "Creating..." : "Create Student"}
              </button>
              <button type="button" onClick={() => router.back()}
                className="border border-slate-200 dark:border-slate-700 px-6 py-2.5 rounded-lg text-sm">Cancel</button>
            </div>
          </form>
        )}
      </div>
    </DashboardShell>
  )
}
