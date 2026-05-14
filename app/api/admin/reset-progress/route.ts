import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
export const dynamic = "force-dynamic"
export async function POST(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session || session.user.role !== "SUPER_ADMIN") return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  const { userId } = await req.json()
  if (!userId) return NextResponse.json({ error: "userId required" }, { status: 400 })
  await prisma.quizAttempt.deleteMany({ where: { userId } })
  await prisma.quizSession.deleteMany({ where: { userId } })
  await prisma.conceptMastery.deleteMany({ where: { userId } })
  await prisma.lesson.deleteMany({ where: { userId } })
  await prisma.currentAffairsAttempt.deleteMany({ where: { userId } })
  await prisma.user.update({ where: { id: userId }, data: { currentStreak: 0, lastStreakDate: null } })
  return NextResponse.json({ success: true })
}