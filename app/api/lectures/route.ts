export const dynamic = 'force-dynamic'
import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export async function GET(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const { searchParams } = new URL(req.url)
  const subject = searchParams.get("subject")
  const masteryLevel = searchParams.get("masteryLevel")

  const lessons = await prisma.lesson.findMany({
    where: {
      userId: session.user.id,
      ...(subject && subject !== "ALL" ? { subject } : {}),
    },
    orderBy: { createdAt: "desc" },
  })

  // Enrich with mastery
  const enriched = await Promise.all(
    lessons.map(async l => {
      const mastery = await prisma.conceptMastery.findUnique({
        where: { userId_conceptTag: { userId: session.user.id, conceptTag: l.conceptTag } },
      })
      return { ...l, masteryScore: mastery?.masteryScore || 0, masteryLevel: mastery?.masteryLevel || "UNKNOWN", failCount: mastery?.failCount || 0 }
    })
  )

  const filtered = masteryLevel
    ? enriched.filter(l => l.masteryLevel === masteryLevel)
    : enriched

  return NextResponse.json(filtered)
}
