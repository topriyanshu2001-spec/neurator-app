"use client"
import { useEffect, useState, useRef, useCallback } from "react"
import { useRouter, useParams } from "next/navigation"
import { useSession } from "next-auth/react"
import { motion, AnimatePresence } from "framer-motion"
import toast from "react-hot-toast"
import { Watermark } from "@/components/shared/Watermark"
import { GPAT_SUBJECTS, getDifficultyLabel, getDifficultyColor } from "@/lib/constants"

type QuizState = "LOADING" | "QUESTION" | "ANSWERING" | "CORRECT" | "WRONG_XRAY" | "DIAGNOSIS" | "FALLBACK" | "LESSON_LOADING" | "LESSON" | "COMPLETE"

interface Question {
  id: string; text: string; optionA: string; optionB: string; optionC: string; optionD: string
  correctOption: string; conceptTag: string; subject: string; difficulty: number; difficultyLabel: string
  explanationCorrect: string; explanationA: string; explanationB: string; explanationC: string; explanationD: string
}

interface Lesson {
  title: string; whyYouFailed: string; coreConcept: string; keyPoints: string[] | string
  memoryAid: string; commonMistakes: string; examTip: string
  practiceQ: { question: string; optionA: string; optionB: string; optionC: string; optionD: string; correct: string; explanation: string } | string
}

export default function QuizPage() {
  const { subject: subjectId } = useParams<{ subject: string }>()
  const { data: session } = useSession()
  const router = useRouter()
  const brandColor = session?.user?.institutePrimaryColor || "#6366f1"
  const subject = GPAT_SUBJECTS.find(s => s.id === subjectId)

  const [state, setState] = useState<QuizState>("LOADING")
  const [sessionId, setSessionId] = useState<string | null>(null)
  const [question, setQuestion] = useState<Question | null>(null)
  const [selected, setSelected] = useState<string | null>(null)
  const [result, setResult] = useState<{
    isCorrect: boolean; correctOption: string; explanationCorrect: string
    explanationA: string; explanationB: string; explanationC: string; explanationD: string
    upgraded: boolean; downgraded: boolean; newDifficultyLabel: string; consecutiveCorrect: number; sessionScore: number
  } | null>(null)
  const [fallbackQ, setFallbackQ] = useState<Question | null>(null)
  const [fallbackSelected, setFallbackSelected] = useState<string | null>(null)
  const [fallbackPassed, setFallbackPassed] = useState<boolean | null>(null)
  const [lesson, setLesson] = useState<Lesson | null>(null)
  const [practiceSelected, setPracticeSelected] = useState<string | null>(null)
  const [qIndex, setQIndex] = useState(0)
  const [score, setScore] = useState(0)
  const [difficulty, setDifficulty] = useState(3)
  const [timeLeft, setTimeLeft] = useState(90)
  const timerRef = useRef<NodeJS.Timeout | null>(null)

  const startTimer = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current)
    setTimeLeft(90)
    timerRef.current = setInterval(() => {
      setTimeLeft(t => {
        if (t <= 1) { clearInterval(timerRef.current!); handleTimeout(); return 0 }
        return t - 1
      })
    }, 1000)
  }, [])

  function stopTimer() { if (timerRef.current) clearInterval(timerRef.current) }

  useEffect(() => {
    if (!subjectId) return
    fetch("/api/quiz/session", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ subject: subjectId }) })
      .then(r => r.json())
      .then(s => { setSessionId(s.id); loadNextQuestion(s.id) })
      .catch(() => toast.error("Failed to start quiz"))
  }, [subjectId])

  async function loadNextQuestion(sid: string) {
    setState("LOADING")
    const res = await fetch("/api/quiz/next-question", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ sessionId: sid }) })
    if (!res.ok || res.status === 404) { setState("COMPLETE"); return }
    const q = await res.json()
    if (q.done) { setState("COMPLETE"); return }
    setQuestion(q); setSelected(null); setState("QUESTION"); startTimer()
  }

  async function handleTimeout() {
    stopTimer()
    if (!sessionId || !question) return
    await submitAnswer("TIMEOUT")
  }

  async function submitAnswer(opt: string) {
    stopTimer()
    setState("ANSWERING")
    const res = await fetch("/api/quiz/submit-answer", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sessionId, questionId: question!.id, selectedOption: opt === "TIMEOUT" ? "X" : opt, timeTakenSeconds: 90 - timeLeft }),
    })
    const data = await res.json()
    setResult(data)
    setScore(data.sessionScore)
    setDifficulty(data.newDifficulty || difficulty)
    setQIndex(i => i + 1)
    if (data.isCorrect) setState("CORRECT")
    else { setSelected(opt === "TIMEOUT" ? null : opt); setState("WRONG_XRAY") }
    if (data.upgraded) toast.success(`🔥 Difficulty upgraded to ${data.newDifficultyLabel}!`, { duration: 3000 })
  }

  async function startDiagnosis() {
    setState("DIAGNOSIS")
    const res = await fetch("/api/quiz/get-fallback", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ conceptTag: question!.conceptTag, subject: question!.subject, topicArea: question!.conceptTag }),
    })
    if (res.ok) setFallbackQ(await res.json())
    setState("FALLBACK")
  }

  async function handleFallbackAnswer(opt: string) {
    setFallbackSelected(opt)
    const passed = opt === fallbackQ?.correctOption
    setFallbackPassed(passed)
  }

  async function generateLesson() {
    setState("LESSON_LOADING")
    const res = await fetch("/api/quiz/generate-lesson", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        conceptTag: question!.conceptTag, subject: question!.subject, topicArea: question!.conceptTag,
        wrongOption: selected, correctOption: question!.correctOption,
        wrongOptionText: selected ? (question as unknown as Record<string, string>)[`option${selected}`] : "No answer",
        correctOptionText: (question as unknown as Record<string, string>)[`option${question!.correctOption}`],
        questionText: question!.text,
        fallbackResult: fallbackPassed ? "PASSED" : "FAILED",
        failCount: 1, masteryScore: 0,
      }),
    })
    const data = await res.json()
    if (res.ok) {
      const l = data.lesson
      if (typeof l.keyPoints === "string") { try { l.keyPoints = JSON.parse(l.keyPoints) } catch { l.keyPoints = [l.keyPoints] } }
      if (typeof l.practiceQ === "string") { try { l.practiceQ = JSON.parse(l.practiceQ) } catch {} }
      setLesson(l); setState("LESSON")
    } else { toast.error("Lesson generation failed"); nextQuestion() }
  }

  function nextQuestion() {
    setSelected(null); setResult(null); setFallbackQ(null); setFallbackSelected(null)
    setFallbackPassed(null); setLesson(null); setPracticeSelected(null)
    if (qIndex >= 10) { setState("COMPLETE"); return }
    if (sessionId) loadNextQuestion(sessionId)
  }

  const timerColor = timeLeft > 30 ? brandColor : timeLeft > 10 ? "#f59e0b" : "#ef4444"
  const keyPoints = lesson ? (Array.isArray(lesson.keyPoints) ? lesson.keyPoints : [lesson.keyPoints]) : []
  const practiceQ = lesson?.practiceQ && typeof lesson.practiceQ === "object" ? lesson.practiceQ : null

  if (!subject) return <div className="p-8 text-center">Unknown subject</div>

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <Watermark />
      {/* Header */}
      <div className="sticky top-0 z-10 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-6 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button onClick={() => { stopTimer(); router.push("/learn") }} className="text-slate-400 hover:text-slate-600 text-sm border border-slate-200 px-3 py-1 rounded-lg">← Exit</button>
          <span className="font-semibold text-sm">{subject.icon} {subject.name}</span>
        </div>
        <div className="flex items-center gap-4 text-sm">
          <span className="font-semibold" style={{ color: brandColor }}>✓ {score} correct</span>
          <span className="text-slate-400">Q{qIndex + 1} of 10</span>
          <span className="px-2 py-0.5 rounded text-xs font-semibold" style={{ background: getDifficultyColor(difficulty) + "22", color: getDifficultyColor(difficulty) }}>
            {getDifficultyLabel(difficulty)}
          </span>
        </div>
      </div>

      <div className="max-w-2xl mx-auto p-6">
        <AnimatePresence mode="wait">
          {/* LOADING */}
          {state === "LOADING" && (
            <motion.div key="loading" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex items-center justify-center h-64">
              <div className="text-center"><div className="w-10 h-10 border-2 border-t-transparent rounded-full animate-spin mx-auto mb-3" style={{ borderColor: brandColor + "44", borderTopColor: brandColor }} /><p className="text-slate-400 text-sm">Loading question...</p></div>
            </motion.div>
          )}

          {/* QUESTION */}
          {(state === "QUESTION" || state === "ANSWERING") && question && (
            <motion.div key="question" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
              {/* Timer */}
              <div className="mb-4">
                <div className="flex justify-between text-xs text-slate-400 mb-1.5">
                  <span>{question.conceptTag}</span>
                  <span className="font-semibold" style={{ color: timerColor }}>{timeLeft}s</span>
                </div>
                <div className="h-1.5 bg-slate-200 rounded-full overflow-hidden">
                  <div className="h-full rounded-full transition-all duration-1000" style={{ width: (timeLeft / 90 * 100) + "%", background: timerColor }} />
                </div>
              </div>
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 mb-3">
                <p className="text-base font-medium leading-relaxed mb-6">{question.text}</p>
                <div className="space-y-2">
                  {["A","B","C","D"].map(opt => (
                    <motion.button key={opt} whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.99 }}
                      onClick={() => { if (state === "QUESTION") { setSelected(opt); setState("ANSWERING") } else setSelected(opt) }}
                      className="w-full flex gap-3 items-start p-4 rounded-xl border-2 text-sm text-left transition-all font-[inherit]"
                      style={{ borderColor: selected === opt ? brandColor : "#e2e8f0", background: selected === opt ? brandColor + "11" : "white" }}>
                      <span className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0"
                        style={{ background: selected === opt ? brandColor : "#f1f5f9", color: selected === opt ? "#fff" : "#64748b" }}>{opt}</span>
                      {(question as unknown as Record<string, string>)[`option${opt}`]}
                    </motion.button>
                  ))}
                </div>
                {state === "ANSWERING" && (
                  <motion.button initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }}
                    onClick={() => submitAnswer(selected!)}
                    className="w-full mt-4 py-3 rounded-xl text-white font-semibold text-sm" style={{ background: brandColor }}>
                    Confirm Answer →
                  </motion.button>
                )}
              </div>
            </motion.div>
          )}

          {/* CORRECT */}
          {state === "CORRECT" && result && (
            <motion.div key="correct" initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }}>
              <div className="bg-emerald-50 border-2 border-emerald-200 rounded-2xl p-6 text-center mb-4">
                <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 300 }} className="text-5xl mb-3">✅</motion.div>
                <h3 className="text-xl font-bold text-emerald-800 mb-2">Correct!</h3>
                {result.consecutiveCorrect >= 3 && <p className="text-emerald-600 text-sm font-semibold mb-3">🔥 {result.consecutiveCorrect} in a row!</p>}
              </div>
              <div className="bg-white border border-slate-200 rounded-xl p-4 mb-4">
                <div className="text-xs font-semibold text-emerald-600 mb-2">WHY IT'S CORRECT:</div>
                <p className="text-sm leading-relaxed">{result.explanationCorrect}</p>
              </div>
              <button onClick={nextQuestion} className="w-full py-3 rounded-xl text-white font-semibold" style={{ background: brandColor }}>
                Next Question →
              </button>
            </motion.div>
          )}

          {/* WRONG X-RAY */}
          {state === "WRONG_XRAY" && result && question && (
            <motion.div key="wrong" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-3">
              <div className="text-base font-semibold text-rose-600 mb-2">🔍 X-Ray Analysis</div>
              {selected && (
                <div className="bg-rose-50 border border-rose-200 rounded-xl p-4">
                  <div className="text-xs font-bold text-rose-600 mb-2">❌ YOUR ANSWER: {selected}. {(question as unknown as Record<string, string>)[`option${selected}`]}</div>
                  <p className="text-sm text-rose-800">{(result as unknown as Record<string, string>)[`explanation${selected}`]}</p>
                </div>
              )}
              {!selected && <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-amber-800 text-sm">⏰ Time ran out!</div>}
              <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4">
                <div className="text-xs font-bold text-emerald-700 mb-2">✅ CORRECT: {result.correctOption}. {(question as unknown as Record<string, string>)[`option${result.correctOption}`]}</div>
                <p className="text-sm text-emerald-800">{result.explanationCorrect}</p>
              </div>
              <div className="bg-white border border-slate-200 rounded-xl p-4">
                <div className="text-xs font-bold text-slate-500 mb-3">WHY EACH OPTION:</div>
                <div className="space-y-2">
                  {["A","B","C","D"].map(opt => (
                    <div key={opt} className={`flex gap-2 p-2.5 rounded-lg text-xs ${result.correctOption === opt ? "bg-emerald-50" : "bg-slate-50"}`}>
                      <span className="font-bold flex-shrink-0">{result.correctOption === opt ? "✅" : "❌"} {opt}.</span>
                      <span>{(question as unknown as Record<string, string>)[`option${opt}`]} — {(result as unknown as Record<string, string>)[`explanation${opt}`]}</span>
                    </div>
                  ))}
                </div>
              </div>
              <button onClick={startDiagnosis} className="w-full py-3 rounded-xl text-white font-semibold text-sm" style={{ background: brandColor }}>
                🔬 Diagnose My Knowledge Gap →
              </button>
            </motion.div>
          )}

          {/* DIAGNOSIS */}
          {state === "DIAGNOSIS" && (
            <motion.div key="diag" className="text-center py-16">
              <div className="text-5xl mb-4" style={{ animation: "pulse 1.5s infinite" }}>🔬</div>
              <h3 className="text-lg font-semibold mb-2">Diagnosing your knowledge gap on</h3>
              <span className="px-3 py-1.5 rounded-lg text-sm font-medium" style={{ background: brandColor + "22", color: brandColor }}>{question?.conceptTag}</span>
            </motion.div>
          )}

          {/* FALLBACK */}
          {state === "FALLBACK" && fallbackQ && (
            <motion.div key="fallback" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
                <div className="font-semibold text-amber-800 text-sm mb-1">Foundation Check: {question?.conceptTag}</div>
                <p className="text-amber-700 text-xs">Answer this basic question to identify exactly where the gap is</p>
              </div>
              <div className="bg-white border border-slate-200 rounded-2xl p-5">
                <p className="text-sm font-medium mb-4">{fallbackQ.text}</p>
                <div className="space-y-2">
                  {["A","B","C","D"].map(opt => (
                    <button key={opt} onClick={() => !fallbackSelected && handleFallbackAnswer(opt)} disabled={!!fallbackSelected}
                      className="w-full flex gap-3 items-center p-3 rounded-xl border text-sm text-left font-[inherit] transition-all"
                      style={{
                        borderColor: fallbackSelected ? (opt === fallbackQ.correctOption ? "#10b981" : fallbackSelected === opt ? "#ef4444" : "#e2e8f0") : "#e2e8f0",
                        background: fallbackSelected ? (opt === fallbackQ.correctOption ? "#f0fdf4" : fallbackSelected === opt ? "#fef2f2" : "white") : "white",
                      }}>
                      <span className="font-bold text-xs">{fallbackSelected ? (opt === fallbackQ.correctOption ? "✅" : fallbackSelected === opt ? "❌" : "") : ""} {opt}.</span>
                      {(fallbackQ as unknown as Record<string, string>)[`option${opt}`]}
                    </button>
                  ))}
                </div>
                {fallbackPassed !== null && (
                  <motion.div initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} className={`mt-4 p-4 rounded-xl ${fallbackPassed ? "bg-emerald-50 border border-emerald-200" : "bg-rose-50 border border-rose-200"}`}>
                    <p className={`font-semibold text-sm mb-1 ${fallbackPassed ? "text-emerald-800" : "text-rose-800"}`}>
                      {fallbackPassed ? "✅ Your fundamentals are solid!" : "🎯 Found it! Foundation gap detected."}
                    </p>
                    <p className="text-xs" style={{ color: fallbackPassed ? "#065f46" : "#991b1b" }}>
                      {fallbackPassed ? "This was a tricky application question. Generating your personalized lesson..." : `Your foundational understanding of ${question?.conceptTag} needs to be rebuilt. Generating lesson from basics...`}
                    </p>
                    <button onClick={generateLesson}
                      className="mt-3 w-full py-2.5 rounded-xl text-white font-semibold text-sm" style={{ background: brandColor }}>
                      📚 Generate My Prescription Lesson
                    </button>
                  </motion.div>
                )}
              </div>
            </motion.div>
          )}

          {/* LESSON LOADING */}
          {state === "LESSON_LOADING" && (
            <motion.div key="lesson-loading" className="text-center py-16">
              <div className="w-12 h-12 border-2 border-t-transparent rounded-full animate-spin mx-auto mb-4" style={{ borderColor: brandColor + "44", borderTopColor: brandColor }} />
              <p className="font-semibold">Generating your personalized lesson with AI…</p>
              <p className="text-sm text-slate-400 mt-1">This takes about 10-15 seconds</p>
            </motion.div>
          )}

          {/* LESSON */}
          {state === "LESSON" && lesson && (
            <motion.div key="lesson" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-3">
              <div className="rounded-2xl overflow-hidden border border-slate-200">
                <div className="p-5 text-white" style={{ background: brandColor }}>
                  <div className="text-xs opacity-70 mb-1">📋 PERSONALIZED PRESCRIPTION LESSON</div>
                  <h2 className="text-lg font-bold">{lesson.title || `Mastering ${question?.conceptTag}`}</h2>
                </div>
                <div className="bg-white dark:bg-slate-900 p-5 space-y-4">
                  {[
                    { bg: "#fef2f2", border: "#fca5a5", titleColor: "#dc2626", title: "❌ WHY YOU FAILED", content: lesson.whyYouFailed },
                    { bg: "#eff6ff", border: "#93c5fd", titleColor: "#1d4ed8", title: "📖 THE CORE CONCEPT", content: lesson.coreConcept },
                    { bg: "#f5f3ff", border: "#c4b5fd", titleColor: "#7c3aed", title: "🧠 MEMORY AID", content: lesson.memoryAid },
                    { bg: "#fffbeb", border: "#fcd34d", titleColor: "#d97706", title: "💡 EXAM TIP", content: lesson.examTip },
                  ].map(s => (
                    <motion.div key={s.title} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}
                      className="rounded-xl p-4 border" style={{ background: s.bg, borderColor: s.border }}>
                      <div className="text-xs font-bold mb-2" style={{ color: s.titleColor }}>{s.title}</div>
                      <p className="text-sm leading-relaxed text-slate-800">{s.content}</p>
                    </motion.div>
                  ))}

                  {keyPoints.length > 0 && (
                    <div className="rounded-xl p-4 border bg-amber-50 border-amber-200">
                      <div className="text-xs font-bold text-amber-700 mb-2">⭐ KEY POINTS</div>
                      <ul className="space-y-1.5">
                        {keyPoints.map((p, i) => <li key={i} className="text-sm text-slate-800 flex gap-2"><span className="text-amber-500 mt-0.5">•</span>{p}</li>)}
                      </ul>
                    </div>
                  )}

                  {practiceQ && (
                    <div className="rounded-xl p-4 border bg-slate-50 border-slate-200">
                      <div className="text-xs font-bold text-slate-500 mb-3">🎯 QUICK CHECK</div>
                      <p className="text-sm font-medium mb-3">{practiceQ.question}</p>
                      <div className="space-y-2">
                        {["A","B","C","D"].map(opt => (
                          <button key={opt} onClick={() => !practiceSelected && setPracticeSelected(opt)} disabled={!!practiceSelected}
                            className="w-full flex gap-2 items-center p-2.5 rounded-lg border text-xs text-left font-[inherit]"
                            style={{ borderColor: practiceSelected ? (opt === practiceQ.correct ? "#10b981" : practiceSelected === opt ? "#ef4444" : "#e2e8f0") : "#e2e8f0", background: practiceSelected ? (opt === practiceQ.correct ? "#f0fdf4" : practiceSelected === opt ? "#fef2f2" : "white") : "white" }}>
                            <span className="font-bold">{practiceSelected ? (opt === practiceQ.correct ? "✅" : practiceSelected === opt ? "❌" : "") : ""}{opt}.</span>
                            {(practiceQ as unknown as Record<string, string>)[`option${opt}`]}
                          </button>
                        ))}
                      </div>
                      {practiceSelected && <div className="mt-3 p-3 bg-blue-50 rounded-lg text-xs text-blue-800"><strong>Explanation: </strong>{practiceQ.explanation}</div>}
                    </div>
                  )}
                </div>
              </div>
              <button onClick={nextQuestion} className="w-full py-3 rounded-xl text-white font-semibold" style={{ background: brandColor }}>
                ✅ Got it — Continue Quiz
              </button>
            </motion.div>
          )}

          {/* COMPLETE */}
          {state === "COMPLETE" && (
            <motion.div key="complete" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
              className="text-center py-8">
              <div className="text-6xl mb-4">🎉</div>
              <h2 className="text-2xl font-bold mb-2">{subject.name} Complete!</h2>
              <div className="text-5xl font-black mb-1" style={{ color: brandColor }}>{score}/{qIndex}</div>
              <p className="text-slate-400 mb-6">{Math.round(score / Math.max(qIndex, 1) * 100)}% accuracy</p>
              <div className="h-3 bg-slate-200 rounded-full mb-8 overflow-hidden">
                <div className="h-full rounded-full transition-all duration-1000" style={{ width: Math.round(score / Math.max(qIndex, 1) * 100) + "%", background: brandColor }} />
              </div>
              <div className="flex gap-3 justify-center flex-wrap">
                <button onClick={() => router.push("/learn")} className="px-6 py-3 rounded-xl text-white font-semibold" style={{ background: brandColor }}>Back to Dashboard</button>
                <button onClick={() => router.push("/learn/lectures")} className="px-6 py-3 rounded-xl border border-slate-200 font-semibold text-sm">View Lecture Hall</button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      <style>{`@keyframes pulse{0%,100%{opacity:1}50%{opacity:0.5}}`}</style>
    </div>
  )
}
