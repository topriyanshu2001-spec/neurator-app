import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export const dynamic = 'force-dynamic'

export async function POST(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session || session.user.role !== "SUPER_ADMIN") return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  try {
    const { questions, year, subject } = await req.json()
    if (!questions?.length) return NextResponse.json({ error: "No questions provided" }, { status: 400 })
    let savedCount = 0
    for (const q of questions) {
      try {
        await prisma.question.create({
          data: {
            text: q.text, optionA: q.optionA, optionB: q.optionB, optionC: q.optionC, optionD: q.optionD,
            correctOption: q.correctOption, explanationCorrect: q.explanationCorrect || "", explanationA: q.explanationA || "",
            explanationB: q.explanationB || "", explanationC: q.explanationC || "", explanationD: q.explanationD || "",
            subject: subject, conceptTag: q.conceptTag || "General", topicArea: q.topicArea || "General",
            difficulty: q.difficulty || 5, difficultyLabel: q.difficultyLabel || "MODERATE",
            questionType: "PAST_PAPER", isFallback: false, sourceYear: year,
          },
        })
        savedCount++
        await prisma.pastPaperAnalysis.upsert({
          where: { subject_conceptTag: { subject, conceptTag: q.conceptTag || "General" } },
          update: { frequencyCount: { increment: 1 }, yearsAppeared: { set: year.toString() } },
          create: { subject, topicArea: q.topicArea || "General", conceptTag: q.conceptTag || "General", frequencyCount: 1, yearsAppeared: year.toString(), weightage: 1.0 },
        })
      } catch { }
    }
    return NextResponse.json({ successCount: savedCount })
  } catch (err) {
    return NextResponse.json({ error: "Failed to save questions" }, { status: 500 })
  }
}
