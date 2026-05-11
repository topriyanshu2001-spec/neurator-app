export const dynamic = 'force-dynamic'
import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { getInstituteFilter } from "@/lib/utils"

export async function GET() {
  const session = await getServerSession(authOptions)
  if (!session || !["INSTITUTE_ADMIN", "BATCH_MANAGER"].includes(session.user.role)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const instituteFilter = getInstituteFilter(session)

  // Get all students in this institute
  const students = await prisma.user.findMany({
    where: { ...instituteFilter, role: "STUDENT" },
    select: { id: true, name: true, studentId: true, currentStreak: true, batchId: true },
  })
  const studentIds = students.map(s => s.id)

  // Concept masteries for heatmap
  const masteries = await prisma.conceptMastery.findMany({
    where: { userId: { in: studentIds } },
    select: { userId: true, conceptTag: true, subject: true, masteryScore: true, masteryLevel: true, failCount: true },
  })

  // Top failing concepts
  const topFailing = await prisma.conceptMastery.groupBy({
    by: ["conceptTag", "subject"],
    where: { userId: { in: studentIds } },
    _avg: { masteryScore: true },
    _sum: { failCount: true },
    _count: { userId: true },
    orderBy: { _sum: { failCount: "desc" } },
    take: 10,
  })

  // Daily active students (last 14 days)
  const dailyActive = []
  for (let i = 13; i >= 0; i--) {
    const date = new Date()
    date.setDate(date.getDate() - i)
    const dayStart = new Date(date.setHours(0, 0, 0, 0))
    const dayEnd = new Date(date.setHours(23, 59, 59, 999))
    const count = await prisma.quizSession.count({
      where: { userId: { in: studentIds }, startedAt: { gte: dayStart, lte: dayEnd } },
    })
    dailyActive.push({ date: dayStart.toISOString().slice(0, 10), count })
  }

  // Streak leaderboard
  const leaderboard = await prisma.user.findMany({
    where: { ...instituteFilter, role: "STUDENT" },
    select: { name: true, studentId: true, currentStreak: true },
    orderBy: { currentStreak: "desc" },
    take: 10,
  })

  return NextResponse.json({ students, masteries, topFailing, dailyActive, leaderboard })
}
