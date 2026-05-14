"use client"
import { useState, useEffect } from "react"
import { useRouter, useParams } from "next/navigation"
import toast from "react-hot-toast"
import { AdminShell } from "@/components/admin/AdminShell"

export default function EditInstitutePage() {
  const router = useRouter()
  const params = useParams()
  const id = params.id as string
  const [loading, setLoading] = useState(false)
  const [fetching, setFetching] = useState(true)
  const [form, setForm] = useState({ name: "", slug: "", primaryColor: "#6366f1", contactEmail: "", contactPhone: "", maxSeats: 100, isActive: true })

  useEffect(() => {
    if (!id) return
    fetch("/api/admin/institutes/" + id)
      .then(r => r.json())
      .then(data => { setForm(data); setFetching(false) })
  }, [id])

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const { name, value, type, checked } = e.target
    setForm(f => ({ ...f, [name]: type === "checkbox" ? checked : value }))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    const res = await fetch("/api/admin/institutes/" + id, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    })
    const data = await res.json()
    if (!res.ok) { toast.error(data.error || "Failed to update"); setLoading(false); return }
    toast.success("Institute updated!")
    router.push("/admin/institutes")
  }

  if (fetching) return <AdminShell><div className="p-8">Loading...</div></AdminShell>

  return (
    <AdminShell>
      <div className="p-8 max-w-2xl">
        <h1 className="text-2xl font-bold mb-6">Edit Institute</h1>
        <form onSubmit={handleSubmit} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
          {[
            { label: "Institute Name", name: "name", placeholder: "GPAT Gurukul Academy", required: true },
            { label: "Slug", name: "slug", placeholder: "gpat-gurukul", required: true },
            { label: "Contact Email", name: "contactEmail", placeholder: "contact@institute.com", type: "email" },
            { label: "Contact Phone", name: "contactPhone", placeholder: "9876543210" },
          ].map(f => (
            <div key={f.name}>
              <label className="block text-sm font-medium mb-1">{f.label}</label>
              <input name={f.name} value={(form as any)[f.name] || ""} onChange={handleChange}
                placeholder={f.placeholder} type={f.type || "text"} required={f.required}
                className="w-full border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white dark:bg-slate-800" />
            </div>
          ))}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Brand Color</label>
              <input type="color" name="primaryColor" value={form.primaryColor} onChange={handleChange}
                className="w-full h-10 rounded-lg border border-slate-200 cursor-pointer" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Max Seats</label>
              <input type="number" name="maxSeats" value={form.maxSeats} onChange={handleChange}
                className="w-full border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white dark:bg-slate-800" />
            </div>
          </div>
          <div className="flex items-center gap-2">
            <input type="checkbox" name="isActive" checked={form.isActive} onChange={handleChange} id="isActive" />
            <label htmlFor="isActive" className="text-sm font-medium">Active</label>
          </div>
          <div className="flex gap-3 pt-2">
            <button type="submit" disabled={loading}
              className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2.5 rounded-lg text-sm font-medium disabled:opacity-60">
              {loading ? "Saving..." : "Save Changes"}
            </button>
            <button type="button" onClick={() => router.back()}
              className="border border-slate-200 dark:border-slate-700 px-6 py-2.5 rounded-lg text-sm">Cancel</button>
          </div>
        </form>
      </div>
    </AdminShell>
  )
}
