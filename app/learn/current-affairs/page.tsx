"use client"
import { useEffect, useState } from "react"
import { useSession } from "next-auth/react"
import { motion, AnimatePresence } from "framer-motion"
import toast from "react-hot-toast"
import { LearnShell } from "@/components/student/LearnShell"
import { format } from "date-fns"

interface Post {
  id: string; title: string; summary: string; fullContent: string; category: string
  examRelevance: string; quizQuestion: string; publishedAt: string; attempted: boolean
}
interface Quiz { question: string; optionA: string; optionB: string; optionC: string; optionD: string; correctOption: string; explanation: string }

const CAT_COLORS: Record<string, string> = {
  DRUG_APPROVAL: "#6366f1", RESEARCH: "#10b981", REGULATORY: "#f59e0b", INDUSTRY: "#3b82f6", SAFETY: "#ef4444"
}

const CATEGORIES = ["ALL", "DRUG_APPROVAL", "RESEARCH", "REGULATORY", "INDUSTRY", "SAFETY"]

export default function CurrentAffairsPage() {
  const { data: session } = useSession()
  const [posts, setPosts] = useState<Post[]>([])
  const [loading, setLoading] = useState(true)
  const [category, setCategory] = useState("ALL")
  const [expanded, setExpanded] = useState<string | null>(null)
  const [selected, setSelected] = useState<Record<string, string>>({})
  const [results, setResults] = useState<Record<string, { isCorrect: boolean; correctOption: string; explanation: string; newStreak?: number }>>({})
  const brandColor = session?.user?.institutePrimaryColor || "#6366f1"

  useEffect(() => {
    setLoading(true)
    const params = category !== "ALL" ? `?category=${category}` : ""
    fetch(`/api/current-affairs${params}`)
      .then(r => r.json())
      .then(d => { setPosts(Array.isArray(d) ? d : []); setLoading(false) })
      .catch(() => setLoading(false))
  }, [category])

  async function submitAnswer(postId: string, opt: string) {
    const res = await fetch(`/api/current-affairs/${postId}/attempt`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ selectedOption: opt }),
    })
    const data = await res.json()
    if (data.error === "Already attempted") { toast("Already answered this one!"); return }
    setResults(prev => ({ ...prev, [postId]: data }))
    setPosts(prev => prev.map(p => p.id === postId ? { ...p, attempted: true } : p))
    if (data.newStreak) toast.success(`🔥 Streak: ${data.newStreak} days!`, { duration: 3000 })
    if (data.isCorrect) toast.success("✅ Correct! +1 streak point")
    else toast.error("❌ Incorrect — check the explanation")
  }

  return (
    <LearnShell>
      <div className="p-8 max-w-3xl">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold">📰 Current Affairs</h1>
            <p className="text-slate-400 text-sm mt-1">Stay updated, earn streak points</p>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-amber-500">🔥 {(session?.user as { currentStreak?: number })?.currentStreak ?? 0}</div>
            <div className="text-xs text-slate-400">day streak</div>
          </div>
        </div>

        {/* Category filter */}
        <div className="flex flex-wrap gap-2 mb-6">
          {CATEGORIES.map(c => (
            <button key={c} onClick={() => setCategory(c)}
              className="px-3 py-1.5 rounded-full text-xs font-medium border transition-all"
              style={{
                borderColor: category === c ? (CAT_COLORS[c] || brandColor) : "#e2e8f0",
                background: category === c ? (CAT_COLORS[c] || brandColor) + "22" : "transparent",
                color: category === c ? (CAT_COLORS[c] || brandColor) : "#64748b"
              }}>
              {c === "ALL" ? "All" : c.replace("_", " ")}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="space-y-4">
            {[1,2,3].map(i => <div key={i} className="bg-white border border-slate-200 rounded-xl p-5 animate-pulse h-32" />)}
          </div>
        ) : posts.length === 0 ? (
          <div className="text-center py-16">
            <div className="text-5xl mb-4">📰</div>
            <h3 className="text-lg font-semibold mb-2">No posts yet</h3>
            <p className="text-slate-400 text-sm">Check back later for pharmacy current affairs!</p>
          </div>
        ) : (
          <div className="space-y-4">
            {posts.map(post => {
              const quiz: Quiz | null = (() => { try { return JSON.parse(post.quizQuestion) } catch { return null } })()
              const isExpanded = expanded === post.id
              const result = results[post.id]

              return (
                <div key={post.id} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
                  {/* Card header */}
                  <div className="p-5">
                    <div className="flex items-start justify-between gap-3 mb-3">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="px-2 py-0.5 rounded text-xs font-medium" style={{ background: (CAT_COLORS[post.category] || brandColor) + "22", color: CAT_COLORS[post.category] || brandColor }}>
                          {post.category.replace("_", " ")}
                        </span>
                        <span className="text-xs text-slate-400">{format(new Date(post.publishedAt), "dd MMM yyyy")}</span>
                        {post.attempted && <span className="text-xs px-2 py-0.5 bg-emerald-50 text-emerald-700 rounded font-medium">✅ Answered</span>}
                      </div>
                    </div>
                    <h3 className="font-bold text-base mb-2">{post.title}</h3>
                    <p className="text-sm text-slate-500 leading-relaxed">{post.summary}</p>

                    <div className="mt-3 p-3 bg-indigo-50 rounded-lg">
                      <span className="text-xs font-semibold text-indigo-700">📚 GPAT Relevance: </span>
                      <span className="text-xs text-indigo-700">{post.examRelevance}</span>
                    </div>

                    <button onClick={() => setExpanded(isExpanded ? null : post.id)}
                      className="mt-3 text-sm font-semibold" style={{ color: brandColor }}>
                      {isExpanded ? "Hide ↑" : "Read Full Article + Answer Quiz →"}
                    </button>
                  </div>

                  {/* Expanded content */}
                  <AnimatePresence>
                    {isExpanded && (
                      <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }}
                        className="border-t border-slate-100 dark:border-slate-800">
                        <div className="p-5">
                          <div className="text-sm leading-relaxed text-slate-700 dark:text-slate-300 mb-5 whitespace-pre-line">{post.fullContent}</div>

                          {quiz && (
                            <div className="bg-slate-50 dark:bg-slate-800 rounded-xl p-5">
                              <div className="text-xs font-bold text-slate-500 mb-3">🎯 DAILY QUIZ</div>
                              <p className="text-sm font-semibold mb-4">{quiz.question}</p>
                              <div className="space-y-2">
                                {["A","B","C","D"].map(opt => {
                                  const isSelected = selected[post.id] === opt
                                  const isAnswered = !!result
                                  const isCorrect = opt === quiz.correctOption
                                  const wasWrong = isAnswered && isSelected && !isCorrect
                                  return (
                                    <button key={opt}
                                      onClick={() => {
                                        if (!result && !post.attempted) {
                                          setSelected(p => ({ ...p, [post.id]: opt }))
                                          submitAnswer(post.id, opt)
                                        }
                                      }}
                                      disabled={!!result || post.attempted}
                                      className="w-full flex gap-3 items-start p-3 rounded-xl border text-sm text-left font-[inherit] transition-all"
                                      style={{
                                        borderColor: isAnswered ? (isCorrect ? "#10b981" : wasWrong ? "#ef4444" : "#e2e8f0") : "#e2e8f0",
                                        background: isAnswered ? (isCorrect ? "#f0fdf4" : wasWrong ? "#fef2f2" : "transparent") : isSelected ? (brandColor + "11") : "transparent",
                                        cursor: result || post.attempted ? "default" : "pointer",
                                      }}>
                                      <span className="font-bold text-xs mt-0.5">
                                        {isAnswered ? (isCorrect ? "✅" : wasWrong ? "❌" : "  ") : ""} {opt}.
                                      </span>
                                      {(quiz as unknown as Record<string, string>)[`option${opt}`]}
                                    </button>
                                  )
                                })}
                              </div>
                              {(result || post.attempted) && (
                                <motion.div initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }}
                                  className={`mt-4 p-4 rounded-xl ${result?.isCorrect ? "bg-emerald-50 border border-emerald-200" : "bg-rose-50 border border-rose-200"}`}>
                                  {result && (
                                    <>
                                      <div className={`font-semibold text-sm mb-1 ${result.isCorrect ? "text-emerald-800" : "text-rose-800"}`}>
                                       {result.isCorrect ? "✅ Correct!" : "❌ Incorrect."} Correct answer: {quiz.correctOption}. {(quiz as unknown as Record<string, string>)[`option${quiz.correctOption}`]}
                                      </div>
                                      <p className="text-xs text-slate-600">{result.explanation}</p>
                                      {result.isCorrect && <div className="text-amber-600 text-xs font-bold mt-2">🔥 +1 Streak Point Earned!</div>}
                                    </>
                                  )}
                                  {!result && post.attempted && <p className="text-sm text-slate-500">You've already answered this question.</p>}
                                </motion.div>
                              )}
                            </div>
                          )}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </LearnShell>
  )
}
