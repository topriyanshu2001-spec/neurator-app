import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export const dynamic = "force-dynamic"

export async function POST(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session || session.user.role !== "SUPER_ADMIN") return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  try {
    const body = await req.json()

    if (body.pdfBase64) {
      const { pdfBase64, year, subject } = body
      const geminiRes = await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-3.1-flash-lite:generateContent?key=" + process.env.ANTHROPIC_API_KEY, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{
            parts: [
              { inline_data: { mime_type: "application/pdf", data: pdfBase64 } },
              { text: "Extract ALL MCQs from this GPAT " + year + " past paper. Return ONLY valid JSON array, no markdown, no explanation: [{\"text\":\"question text\",\"optionA\":\"...\",\"optionB\":\"...\",\"optionC\":\"...\",\"optionD\":\"...\",\"correctOption\":\"A\",\"conceptTag\":\"specific topic\",\"topicArea\":\"broad area\",\"difficulty\":5,\"difficultyLabel\":\"MODERATE\",\"explanationCorrect\":\"why correct\",\"explanationA\":\"about a\",\"explanationB\":\"about b\",\"explanationC\":\"about c\",\"explanationD\":\"about d\"}]" }
            ]
          }]
        })
      })

      const geminiData = await geminiRes.json()
      const raw = geminiData.candidates?.[0]?.content?.parts?.[0]?.text || "[]"
      let questions: any[] = []
      try { questions = JSON.parse(raw.replace(/```json|```/g, "").trim()) } catch { return NextResponse.json({ error: "AI could not parse questions", raw: raw.slice(0, 200) }, { status: 500 }) }

      let savedCount = 0
      for (const q of questions) {
        try {
          await prisma.question.create({
            data: {
              text: q.text, optionA: q.optionA, optionB: q.optionB, optionC: q.optionC, optionD: q.optionD,
              correctOption: q.correctOption, explanationCorrect: q.explanationCorrect || "",
              explanationA: q.explanationA || "", explanationB: q.explanationB || "",
              explanationC: q.explanationC || "", explanationD: q.explanationD || "",
              subject, conceptTag: q.conceptTag || "General", topicArea: q.topicArea || "General",
              difficulty: q.difficulty || 5, difficultyLabel: q.difficultyLabel || "MODERATE",
              questionType: "PAST_PAPER", isFallback: false, sourceYear: year,
            }
          })
          savedCount++
          await prisma.pastPaperAnalysis.upsert({
            where: { subject_conceptTag: { subject, conceptTag: q.conceptTag || "General" } },
            update: { frequencyCount: { increment: 1 }, yearsAppeared: { set: year.toString() } },
            create: { subject, topicArea: q.topicArea || "General", conceptTag: q.conceptTag || "General", frequencyCount: 1, yearsAppeared: year.toString(), weightage: 1.0 },
          })
        } catch { }
      }
      return NextResponse.json({ successCount: savedCount, total: questions.length })
    }

    const { questions, year, subject } = body
    if (!questions?.length) return NextResponse.json({ error: "No questions" }, { status: 400 })
    let savedCount = 0
    for (const q of questions) {
      try {
        await prisma.question.create({
          data: {
            text: q.text, optionA: q.optionA, optionB: q.optionB, optionC: q.optionC, optionD: q.optionD,
            correctOption: q.correctOption, explanationCorrect: q.explanationCorrect || "",
            explanationA: q.explanationA || "", explanationB: q.explanationB || "",
            explanationC: q.explanationC || "", explanationD: q.explanationD || "",
            subject, conceptTag: q.conceptTag || "General", topicArea: q.topicArea || "General",
            difficulty: q.difficulty || 5, difficultyLabel: q.difficultyLabel || "MODERATE",
            questionType: "PAST_PAPER", isFallback: false, sourceYear: year,
          }
        })
        savedCount++
      } catch { }
    }
    return NextResponse.json({ successCount: savedCount })
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}