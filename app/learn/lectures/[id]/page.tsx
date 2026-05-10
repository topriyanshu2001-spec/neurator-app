"use client"
import { useEffect, useState, useRef } from "react"
import { useParams, useRouter } from "next/navigation"
import { useSession } from "next-auth/react"
import { motion } from "framer-motion"
import toast from "react-hot-toast"
import { LearnShell } from "@/components/student/LearnShell"
import { Watermark } from "@/components/shared/Watermark"
import { GPAT_SUBJECTS } from "@/lib/constants"

interface Lesson {
  id: string; title: string; subject: string; conceptTag: string; topicArea: string
  whyYouFailed: string; coreConcept: string; keyPoints: string
  memoryAid: string; practiceQ: string; commonMistakes: string; examTip: string
  isRevised: boolean; createdAt: string
}

interface PracticeQ {
  question: string; optionA: string; optionB: string; optionC: string; optionD: string; correct: string; explanation: string
}

export default function LessonDetailPage() {
  const { id } = useParams<{ id: string }>()
  const { data: session } = useSession()
  const router = useRouter()
  const brandColor = session?.user?.institutePrimaryColor || "#6366f1"

  const [lesson, setLesson] = useState<Lesson | null>(null)
  const [loading, setLoading] = useState(true)
  const [speaking, setSpeaking] = useState(false)
  const [speed, setSpeed] = useState(1)
  const [practiceSelected, setPracticeSelected] = useState<string | null>(null)
  const utterRef = useRef<SpeechSynthesisUtterance | null>(null)

  useEffect(() => {
    fetch(`/api/lectures/${id}`)
      .then(r => r.json())
      .then(d => { setLesson(d); setLoading(false) })
      .catch(() => { toast.error("Lesson not found"); router.push("/learn/lectures") })
    return () => { window.speechSynthesis?.cancel() }
  }, [id])

  function parseSafe(val: string, fallback: unknown) {
    try { return JSON.parse(val) } catch { return fallback }
  }

  const keyPoints: string[] = lesson ? parseSafe(lesson.keyPoints, lesson.keyPoints?.split("\n").filter(Boolean) || []) : []
  const practiceQ: PracticeQ | null = lesson ? parseSafe(lesson.practiceQ, null) : null
  const subj = GPAT_SUBJECTS.find(s => s.id === lesson?.subject)

  function readLesson() {
    if (speaking) { window.speechSynthesis.cancel(); setSpeaking(false); return }
    if (!lesson) return
    const kp = Array.isArray(keyPoints) ? keyPoints.join(". ") : ""
    const text = `${lesson.title}. Why you failed. ${lesson.whyYouFailed}. Core concept. ${lesson.coreConcept}. Key points. ${kp}. Memory aid. ${lesson.memoryAid}. Exam tip. ${lesson.examTip}`
    const utter = new SpeechSynthesisUtterance(text)
    utter.rate = speed; utter.pitch = 1
    utter.onend = () => setSpeaking(false)
    utterRef.current = utter
    window.speechSynthesis.speak(utter)
    setSpeaking(true)
  }

  async function markRevised() {
    await fetch(`/api/lectures/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ isRevised: !lesson?.isRevised }) })
    setLesson(l => l ? { ...l, isRevised: !l.isRevised } : l)
    toast.success(lesson?.isRevised ? "Marked as unrevised" : "✅ Marked as revised!")
  }

  if (loading) return (
    <LearnShell>
      <div className="p-8 max-w-2xl">
        {[1,2,3,4].map(i => <div key={i} className={`h-${i === 1 ? 8 : 24} bg-slate-200 rounded-xl mb-4 animate-pulse`} />)}
      </div>
    </LearnShell>
  )
  if (!lesson) return null

  const sections = [
    { title: "❌ WHY YOU FAILED", content: lesson.whyYouFailed, bg: "#fef2f2", border: "#fca5a5", titleColor: "#dc2626" },
    { title: "📖 THE CORE CONCEPT", content: lesson.coreConcept, bg: "#eff6ff", border: "#93c5fd", titleColor: "#1d4ed8" },
    { title: "🧠 MEMORY AID", content: lesson.memoryAid, bg: "#f5f3ff", border: "#c4b5fd", titleColor: "#7c3aed" },
    { title: "⚠️ COMMON MISTAKES", content: lesson.commonMistakes, bg: "#fff7ed", border: "#fdba74", titleColor: "#ea580c" },
    { title: "💡 EXAM TIP", content: lesson.examTip, bg: "#f0fdf4", border: "#86efac", titleColor: "#15803d" },
  ]

  return (
    <LearnShell>
      <Watermark />
      <div className="max-w-2xl mx-auto p-6">
        {/* Header */}
        <button onClick={() => router.push("/learn/lectures")} className="text-slate-400 hover:text-slate-600 text-sm mb-4 flex items-center gap-1">
          ← Back to Lecture Hall
        </button>

        <div className="rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 mb-4">
          <div className="p-5 text-white" style={{ background: brandColor }}>
            <div className="flex items-center gap-2 mb-2">
              {subj && <span className="text-xs opacity-70">{subj.icon} {subj.name}</span>}
              <span className="text-xs opacity-70">·</span>
              <span className="text-xs opacity-70">{lesson.conceptTag}</span>
            </div>
            <h1 className="text-xl font-bold">{lesson.title}</h1>

            {/* Audio controls */}
            <div className="flex items-center gap-3 mt-4">
              <button onClick={readLesson}
                className="flex items-center gap-2 px-4 py-2 bg-white/20 hover:bg-white/30 rounded-lg text-sm font-medium transition-colors">
                {speaking ? "⏸ Pause" : "🎧 Listen"}
              </button>
              <button onClick={() => { window.speechSynthesis?.cancel(); setSpeaking(false) }}
                className="px-3 py-2 bg-white/10 hover:bg-white/20 rounded-lg text-sm">⏹</button>
              <div className="flex gap-1 ml-2">
                {[0.75, 1, 1.25, 1.5].map(s => (
                  <button key={s} onClick={() => { setSpeed(s); if (speaking && utterRef.current) { utterRef.current.rate = s } }}
                    className={`px-2 py-1 rounded text-xs ${speed === s ? "bg-white/30 font-bold" : "bg-white/10"}`}>{s}×</button>
                ))}
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 p-5 space-y-4">
            {sections.map((s, i) => (
              <motion.div key={s.title} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }}
                className="rounded-xl p-4 border" style={{ background: s.bg, borderColor: s.border }}>
                <div className="text-xs font-bold mb-2" style={{ color: s.titleColor }}>{s.title}</div>
                <p className="text-sm leading-relaxed text-slate-800">{s.content}</p>
              </motion.div>
            ))}

            {/* Key points */}
            {keyPoints.length > 0 && (
              <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}
                className="rounded-xl p-4 border bg-amber-50 border-amber-200">
                <div className="text-xs font-bold text-amber-700 mb-3">⭐ KEY POINTS</div>
                <ul className="space-y-2">
                  {(Array.isArray(keyPoints) ? keyPoints : [String(keyPoints)]).map((p, i) => (
                    <li key={i} className="flex gap-2 text-sm text-slate-800">
                      <span className="text-amber-500 font-bold mt-0.5">•</span>{p}
                    </li>
                  ))}
                </ul>
              </motion.div>
            )}

            {/* Practice Q */}
            {practiceQ && (
              <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.42 }}
                className="rounded-xl p-4 border bg-slate-50 border-slate-200">
                <div className="text-xs font-bold text-slate-500 mb-3">🎯 SELF-TEST — Practice Question</div>
                <p className="text-sm font-medium mb-3">{practiceQ.question}</p>
                <div className="space-y-2">
                  {["A","B","C","D"].map(opt => (
                    <button key={opt} onClick={() => !practiceSelected && setPracticeSelected(opt)} disabled={!!practiceSelected}
                      className="w-full flex gap-2 items-start p-2.5 rounded-lg border text-xs text-left font-[inherit] transition-all"
                      style={{
                        borderColor: practiceSelected ? (opt === practiceQ.correct ? "#10b981" : practiceSelected === opt ? "#ef4444" : "#e2e8f0") : "#e2e8f0",
                        background: practiceSelected ? (opt === practiceQ.correct ? "#f0fdf4" : practiceSelected === opt ? "#fef2f2" : "transparent") : "transparent",
                      }}>
                      <span className="font-bold">{practiceSelected ? (opt === practiceQ.correct ? "✅ " : practiceSelected === opt ? "❌ " : "   ") : ""}{opt}.</span>
                      {(practiceQ as unknown as Record<string, string>)[`option${opt}`]}
                    </button>
                  ))}
                </div>
                {practiceSelected && (
                  <div className="mt-3 p-3 bg-blue-50 rounded-lg text-xs text-blue-800">
                    <strong>Explanation: </strong>{practiceQ.explanation}
                  </div>
                )}
              </motion.div>
            )}
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-3">
          <button onClick={markRevised}
            className={`flex-1 py-3 rounded-xl font-semibold text-sm border-2 transition-colors ${lesson.isRevised ? "border-emerald-500 text-emerald-600 bg-emerald-50" : "border-slate-200 text-slate-600"}`}>
            {lesson.isRevised ? "✅ Revised" : "Mark as Revised"}
          </button>
          <button onClick={() => router.push("/learn")}
            className="flex-1 py-3 rounded-xl font-semibold text-sm text-white" style={{ background: brandColor }}>
            Continue Learning →
          </button>
        </div>
      </div>
    </LearnShell>
  )
}
