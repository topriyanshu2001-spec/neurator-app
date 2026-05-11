export const dynamic = 'force-dynamic'
import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { updateConceptMastery } from "@/lib/masteryEngine"
import { applyAdaptiveDifficulty } from "@/lib/questionEngine"
import { DIFFICULTY_LEVELS } from "@/lib/constants"

export async function POST(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const { sessionId, questionId, selectedOption, timeTakenSeconds } = await req.json()

  const [quizSession, question] = await Promise.all([
    prisma.quizSession.findUnique({ where: { id: sessionId } }),
    prisma.question.findUnique({ where: { id: questionId } }),
  ])

  if (!quizSession || !question) return NextResponse.json({ error: "Not found" }, { status: 404 })
  if (quizSession.userId !== session.user.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const isCorrect = selectedOption === question.correctOption

  // Save attempt
  await prisma.quizAttempt.create({
    data: {
      sessionId,
      userId: session.user.id,
      questionId,
      selectedOption,
      isCorrect,
      conceptTag: question.conceptTag,
      subject: question.subject,
      difficultyAtAttempt: quizSession.currentDifficulty,
      timeTakenSeconds: timeTakenSeconds || 0,
    },
  })

  // Update question stats
  await prisma.question.update({
    where: { id: questionId },
    data: { timesAttempted: { increment: 1 }, timesCorrect: { increment: isCorrect ? 1 : 0 } },
  })

  // Update concept mastery
  await updateConceptMastery(session.user.id, question.conceptTag, question.subject, question.topicArea, isCorrect, prisma)

  // Apply adaptive difficulty
  const { session: updatedSession, upgraded, downgraded } = await applyAdaptiveDifficulty(quizSession, isCorrect, prisma)

  const newLabel = DIFFICULTY_LEVELS.find(d => d.level === updatedSession.currentDifficulty)?.label || "TRAP"

  return NextResponse.json({
    isCorrect,
    correctOption: question.correctOption,
    explanationCorrect: question.explanationCorrect,
    explanationA: question.explanationA,
    explanationB: question.explanationB,
    explanationC: question.explanationC,
    explanationD: question.explanationD,
    upgraded,
    downgraded,
    newDifficulty: updatedSession.currentDifficulty,
    newDifficultyLabel: newLabel,
    consecutiveCorrect: updatedSession.consecutiveCorrect,
    sessionScore: updatedSession.score,
  })
}
