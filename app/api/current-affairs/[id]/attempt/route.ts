export const dynamic = 'force-dynamic'
import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export async function POST(req: Request, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const { selectedOption } = await req.json()
  const postId = params.id

  const post = await prisma.currentAffairsPost.findUnique({ where: { id: postId } })
  if (!post) return NextResponse.json({ error: "Not found" }, { status: 404 })

  const existing = await prisma.currentAffairsAttempt.findUnique({
    where: { userId_postId: { userId: session.user.id, postId } },
  })
  if (existing) return NextResponse.json({ error: "Already attempted", isCorrect: existing.isCorrect })

  const quiz = JSON.parse(post.quizQuestion)
  const isCorrect = selectedOption === quiz.correctOption

  await prisma.currentAffairsAttempt.create({
    data: { userId: session.user.id, postId, isCorrect },
  })

  // Update streak if correct
  let streakUpdate = {}
  if (isCorrect) {
    const user = await prisma.user.findUnique({ where: { id: session.user.id } })
    if (user) {
      const today = new Date(); today.setHours(0, 0, 0, 0)
      const yesterday = new Date(today); yesterday.setDate(yesterday.getDate() - 1)

      let newStreak = user.currentStreak
      if (user.lastStreakDate) {
        const last = new Date(user.lastStreakDate); last.setHours(0, 0, 0, 0)
        if (last.getTime() === today.getTime()) { /* no change */ }
        else if (last.getTime() === yesterday.getTime()) newStreak++
        else newStreak = 1
      } else newStreak = 1

      await prisma.user.update({
        where: { id: session.user.id },
        data: { currentStreak: newStreak, lastStreakDate: new Date() },
      })
      streakUpdate = { newStreak, streakUpdated: true }
    }
  }

  return NextResponse.json({ isCorrect, correctOption: quiz.correctOption, explanation: quiz.explanation, ...streakUpdate })
}
