export const dynamic = 'force-dynamic'
import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export async function GET() {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    include: { institute: { select: { name: true, primaryColor: true } }, batch: { select: { name: true } } },
  })

  const [sessions, lessons, masteries] = await Promise.all([
    prisma.quizSession.count({ where: { userId: session.user.id, status: "COMPLETED" } }),
    prisma.lesson.count({ where: { userId: session.user.id } }),
    prisma.conceptMastery.count({ where: { userId: session.user.id, masteryLevel: "MASTERED" } }),
  ])

  return NextResponse.json({ user, stats: { sessions, lessons, masteries } })
}
