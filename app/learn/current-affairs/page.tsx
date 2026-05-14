"use client"
import { useState, useEffect } from "react"
import toast from "react-hot-toast"

interface Post {
  id: string
  title: string
  summary: string
  fullContent: string
  category: string
  examRelevance: string
  quizQuestion: string
  publishedAt: string
}

export default function CurrentAffairsPage() {
  const [posts, setPosts] = useState<Post[]>([])
  const [loading, setLoading] = useState(true)
  const [selected, setSelected] = useState<Post | null>(null)
  const [selectedOption, setSelectedOption] = useState<string | null>(null)
  const [submitted, setSubmitted] = useState(false)

  useEffect(() => {
    fetch("/api/current-affairs")
      .then(r => r.json())
      .then(data => { setPosts(data); setLoading(false) })
  }, [])

  function openPost(post: Post) {
    setSelected(post)
    setSelectedOption(null)
    setSubmitted(false)
  }

  function getQuiz(post: Post) {
    try { return JSON.parse(post.quizQuestion) } catch { return null }
  }

  async function submitAnswer(post: Post, option: string) {
    setSelectedOption(option)
    setSubmitted(true)
    const quiz = getQuiz(post)
    const isCorrect = quiz?.correctOption === option
    await fetch("/api/current-affairs/attempt", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ postId: post.id, isCorrect })
    })
    if (isCorrect) toast.success("Correct!")
    else toast.error("Wrong! See explanation below.")
  }

  if (loading) return <div className="p-8 text-center text-slate-400">Loading current affairs...</div>

  if (selected) {
    const quiz = getQuiz(selected)
    return (
      <div className="max-w-2xl mx-auto p-6">
        <button onClick={() => setSelected(null)} className="text-indigo-600 text-sm mb-4 hover:underline">Back to all news</button>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6">
          <span className="px-2 py-0.5 rounded text-xs font-medium bg-indigo-50 text-indigo-600 mb-3 inline-block">{selected.category}</span>
          <h1 className="text-xl font-bold mb-3">{selected.title}</h1>
          <p className="text-slate-600 dark:text-slate-300 text-sm mb-4">{selected.fullContent}</p>
          <div className="bg-indigo-50 dark:bg-indigo-900/20 rounded-xl p-4 mb-6">
            <div className="text-xs font-semibold text-indigo-600 mb-1">GPAT Relevance</div>
            <p className="text-sm text-slate-700 dark:text-slate-300">{selected.examRelevance}</p>
          </div>
          {quiz && (
            <div className="border border-slate-200 dark:border-slate-700 rounded-xl p-4">
              <div className="text-sm font-semibold mb-3">Practice Question</div>
              <p className="text-sm mb-4">{quiz.question}</p>
              <div className="space-y-2">
                {["A","B","C","D"].map(opt => {
                  const text = quiz["option" + opt]
                  const isCorrect = quiz.correctOption === opt
                  const isSelected = selectedOption === opt
                  let bg = "bg-slate-50 dark:bg-slate-800 hover:bg-indigo-50 border border-slate-200 dark:border-slate-700"
                  if (submitted && isSelected && isCorrect) bg = "bg-emerald-50 border border-emerald-400 text-emerald-800"
                  else if (submitted && isSelected && !isCorrect) bg = "bg-rose-50 border border-rose-400 text-rose-800"
                  else if (submitted && isCorrect) bg = "bg-emerald-50 border border-emerald-400 text-emerald-800"
                  return (
                    <button key={opt} disabled={submitted} onClick={() => submitAnswer(selected, opt)}
                      className={"w-full text-left px-4 py-3 rounded-lg text-sm transition-colors " + bg}>
                      <span className="font-semibold mr-2">{opt}.</span>{text}
                    </button>
                  )
                })}
              </div>
              {submitted && (
                <div className="mt-4 p-3 bg-slate-50 dark:bg-slate-800 rounded-lg text-sm text-slate-600 dark:text-slate-300">
                  <span className="font-semibold">Explanation: </span>{quiz.explanation}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto p-6">
      <h1 className="text-2xl font-bold mb-6">Current Affairs</h1>
      {posts.length === 0 && <div className="text-center py-12 text-slate-400">No current affairs available yet.</div>}
      <div className="space-y-3">
        {posts.map(p => (
          <button key={p.id} onClick={() => openPost(p)}
            className="w-full text-left bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 hover:border-indigo-300 transition-colors">
            <div className="flex items-center gap-2 mb-2">
              <span className="px-2 py-0.5 rounded text-xs font-medium bg-indigo-50 text-indigo-600">{p.category}</span>
              <span className="text-xs text-slate-400">{new Date(p.publishedAt).toLocaleDateString()}</span>
            </div>
            <h3 className="font-semibold text-sm mb-1">{p.title}</h3>
            <p className="text-xs text-slate-400 line-clamp-2">{p.summary}</p>
            <div className="mt-2 text-xs text-indigo-600 font-medium">Read & Practice Quiz</div>
          </button>
        ))}
      </div>
    </div>
  )
}
