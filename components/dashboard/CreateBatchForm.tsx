"use client"
import { useState } from "react"
import { useRouter } from "next/navigation"
import toast from "react-hot-toast"

export function CreateBatchForm() {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [name, setName] = useState("")
  const [desc, setDesc] = useState("")
  const [loading, setLoading] = useState(false)

  async function handleCreate() {
    if (!name.trim()) return toast.error("Batch name required")
    setLoading(true)
    const res = await fetch("/api/dashboard/batches", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, description: desc }),
    })
    if (res.ok) {
      toast.success("Batch created!")
      setOpen(false); setName(""); setDesc("")
      router.refresh()
    } else {
      toast.error("Failed to create batch")
    }
    setLoading(false)
  }

  if (!open) return (
    <button onClick={() => setOpen(true)}
      className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg text-sm font-medium">
      + New Batch
    </button>
  )

  return (
    <div className="flex items-center gap-2">
      <input value={name} onChange={e => setName(e.target.value)} placeholder="Batch name"
        className="border border-slate-200 rounded-lg px-3 py-2 text-sm w-44 focus:outline-none focus:ring-2 focus:ring-indigo-500" />
      <input value={desc} onChange={e => setDesc(e.target.value)} placeholder="Description (optional)"
        className="border border-slate-200 rounded-lg px-3 py-2 text-sm w-44 focus:outline-none focus:ring-2 focus:ring-indigo-500" />
      <button onClick={handleCreate} disabled={loading}
        className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg text-sm font-medium disabled:opacity-60">
        {loading ? "..." : "Create"}
      </button>
      <button onClick={() => setOpen(false)} className="text-slate-400 hover:text-slate-600 px-2">✕</button>
    </div>
  )
}
