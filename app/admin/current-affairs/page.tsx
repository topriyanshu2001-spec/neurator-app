export const dynamic = 'force-dynamic'
"use client"
import { useEffect, useState } from "react"
import { AdminShell } from "@/components/admin/AdminShell"
import toast from "react-hot-toast"
import { format } from "date-fns"

interface Post {
  id: string; title: string; summary: string; category: string; isPublished: boolean; publishedAt: string; examRelevance: string
}

const CAT_COLORS: Record<string, string> = {
  DRUG_APPROVAL: "#6366f1", RESEARCH: "#10b981", REGULATORY: "#f59e0b", INDUSTRY: "#3b82f6", SAFETY: "#ef4444"
}

export default function AdminCurrentAffairsPage() {
  const [posts, setPosts] = useState<Post[]>([])
  const [loading, setLoading] = useState(true)
  const [generating, setGenerating] = useState(false)

  async function fetchPosts() {
    const res = await fetch("/api/admin/current-affairs")
    if (res.ok) setPosts(await res.json())
    setLoading(false)
  }

  useEffect(() => { fetchPosts() }, [])

  async function generatePost() {
    setGenerating(true)
    const res = await fetch("/api/admin/current-affairs", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ generate: true }),
    })
    if (res.ok) {
      toast.success("Post generated! Review and publish.")
      fetchPosts()
    } else toast.error("Generation failed")
    setGenerating(false)
  }

  async function togglePublish(post: Post) {
    const res = await fetch("/api/admin/current-affairs", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: post.id, isPublished: !post.isPublished }),
    })
    if (res.ok) { toast.success(post.isPublished ? "Post unpublished" : "Post published!"); fetchPosts() }
  }

  return (
    <AdminShell>
      <div className="p-8">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold">Current Affairs</h1>
          <button onClick={generatePost} disabled={generating}
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg text-sm font-medium disabled:opacity-60 flex items-center gap-2">
            {generating && <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />}
            {generating ? "Generating..." : "🤖 Generate Today's Post"}
          </button>
        </div>

        {loading ? <div className="text-slate-400 py-8 text-center">Loading...</div> : (
          <div className="space-y-3">
            {posts.map(p => (
              <div key={p.id} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="px-2 py-0.5 rounded text-xs font-medium" style={{ background: (CAT_COLORS[p.category] || "#6366f1") + "22", color: CAT_COLORS[p.category] || "#6366f1" }}>{p.category}</span>
                      <span className="text-xs text-slate-400">{format(new Date(p.publishedAt), "dd MMM yyyy")}</span>
                      <span className={`px-2 py-0.5 rounded text-xs font-medium ${p.isPublished ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"}`}>
                        {p.isPublished ? "Published" : "Draft"}
                      </span>
                    </div>
                    <h3 className="font-semibold text-sm mb-1">{p.title}</h3>
                    <p className="text-xs text-slate-400 line-clamp-2">{p.summary}</p>
                  </div>
                  <button onClick={() => togglePublish(p)}
                    className={`shrink-0 px-3 py-1.5 rounded-lg text-xs font-medium ${p.isPublished ? "bg-rose-50 text-rose-600 border border-rose-200" : "bg-emerald-50 text-emerald-700 border border-emerald-200"}`}>
                    {p.isPublished ? "Unpublish" : "Publish"}
                  </button>
                </div>
              </div>
            ))}
            {posts.length === 0 && <div className="text-center py-12 text-slate-400">No posts yet. Generate one above!</div>}
          </div>
        )}
      </div>
    </AdminShell>
  )
}

