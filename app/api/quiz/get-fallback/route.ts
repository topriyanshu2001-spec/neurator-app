export const dynamic = 'force-dynamic'
import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { generateFallbackQuestions } from "@/lib/claude"

export async function POST(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const { conceptTag, subject, topicArea } = await req.json()

  // First, try DB
  let question = await prisma.question.findFirst({
    where: { conceptTag, subject, isFallback: true, isApproved: true },
    orderBy: { timesAttempted: "asc" },
  })

  // Generate if not found
  if (!question) {
    const generated = await generateFallbackQuestions(conceptTag, topicArea || conceptTag, subject)
    if (generated && generated.length > 0) {
      const q = generated[0]
      question = await prisma.question.create({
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
          difficulty: 2,
          difficultyLabel: "FOUNDATION",
          questionType: "AI_GENERATED",
          isFallback: true,
        },
      })
    }
  }

  if (!question) return NextResponse.json({ error: "No fallback question available" }, { status: 404 })

  return NextResponse.json(question)
}
