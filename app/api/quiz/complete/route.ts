export const dynamic = 'force-dynamic'
import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export async function POST(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const { sessionId } = await req.json()

  const quizSession = await prisma.quizSession.findUnique({
    where: { id: sessionId },
    include: {
      attempts: {
        select: { conceptTag: true, subject: true, isCorrect: true, difficultyAtAttempt: true },
      },
    },
  })

  if (!quizSession || quizSession.userId !== session.user.id) {
    return NextResponse.json({ error: "Session not found" }, { status: 404 })
  }

  const totalAttempts = quizSession.attempts.length
  const correctCount = quizSession.attempts.filter(a => a.isCorrect).length
  const percentile = Math.round((correctCount / Math.max(totalAttempts, 1)) * 100)

  // Estimate GPAT percentile based on score
  const gpatPercentile =
    percentile >= 90 ? 95 :
    percentile >= 80 ? 85 :
    percentile >= 70 ? 75 :
    percentile >= 60 ? 60 :
    percentile >= 50 ? 45 : 30

  const completed = await prisma.quizSession.update({
    where: { id: sessionId },
    data: {
      status: "COMPLETED",
      completedAt: new Date(),
      percentile: gpatPercentile,
    },
  })

  // Update user streak
  const user = await prisma.user.findUnique({ where: { id: session.user.id } })
  if (user) {
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const yesterday = new Date(today)
    yesterday.setDate(yesterday.getDate() - 1)

    let newStreak = user.currentStreak
    if (user.lastStreakDate) {
      const lastDate = new Date(user.lastStreakDate)
      lastDate.setHours(0, 0, 0, 0)
      if (lastDate.getTime() === yesterday.getTime()) newStreak++
      else if (lastDate.getTime() < yesterday.getTime()) newStreak = 1
    } else {
      newStreak = 1
    }

    await prisma.user.update({
      where: { id: session.user.id },
      data: { currentStreak: newStreak, lastStreakDate: new Date() },
    })
  }

  return NextResponse.json({
    session: completed,
    score: correctCount,
    total: totalAttempts,
    percentile: gpatPercentile,
  })
}
