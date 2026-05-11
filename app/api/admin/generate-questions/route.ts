export const dynamic = 'force-dynamic'
import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { generateHarderQuestions, generateFallbackQuestions } from "@/lib/claude"

export async function POST(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session || session.user.role !== "SUPER_ADMIN") return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const { conceptTag, topicArea, subject, type, count } = await req.json()

  if (!conceptTag || !subject) return NextResponse.json({ error: "conceptTag and subject required" }, { status: 400 })

  let questions = null

  if (type === "fallback") {
    questions = await generateFallbackQuestions(conceptTag, topicArea || conceptTag, subject)
  } else {
    // Get existing questions for reference
    const existing = await prisma.question.findMany({
      where: { subject, conceptTag, isFallback: false },
      take: 3,
    })
    questions = await generateHarderQuestions(conceptTag, topicArea || conceptTag, subject, existing as Parameters<typeof generateHarderQuestions>[3], count || 5)
  }

  if (!questions) return NextResponse.json({ error: "AI generation failed" }, { status: 500 })

  // Save to DB
  const saved = []
  for (const q of questions) {
    try {
      const created = await prisma.question.create({
        data: {
          text: q.text,
          optionA: q.optionA,
          optionB: q.optionB,
          optionC: q.optionC,
          optionD: q.optionD,
          correctOption: q.correctOption,
          explanationCorrect: q.explanationCorrect,
          explanationA: q.explanationA,
          explanationB: q.explanationB,
          explanationC: q.explanationC,
          explanationD: q.explanationD,
          subject,
          conceptTag,
          topicArea: topicArea || conceptTag,
          difficulty: q.difficulty || 7,
          difficultyLabel: q.difficultyLabel || "TRAP",
          questionType: type === "fallback" ? "AI_GENERATED" : "AI_HARDER",
          isFallback: type === "fallback",
        },
      })
      saved.push(created)
    } catch (err) {
      console.error("Failed to save question:", err)
    }
  }

  return NextResponse.json({ saved, count: saved.length })
}
