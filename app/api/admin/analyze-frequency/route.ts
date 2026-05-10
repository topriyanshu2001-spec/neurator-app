export const dynamic = 'force-dynamic'
import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export async function GET(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session || session.user.role !== "SUPER_ADMIN") return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const { searchParams } = new URL(req.url)
  const subject = searchParams.get("subject")

  const where = subject ? { subject } : {}
  const analyses = await prisma.pastPaperAnalysis.findMany({
    where,
    orderBy: { frequencyCount: "desc" },
  })

  // Enrich with question counts
  const enriched = await Promise.all(
    analyses.map(async a => {
      const qCount = await prisma.question.count({ where: { conceptTag: a.conceptTag, subject: a.subject, isFallback: false } })
      const fbCount = await prisma.question.count({ where: { conceptTag: a.conceptTag, subject: a.subject, isFallback: true } })
      const aiHarderCount = await prisma.question.count({ where: { conceptTag: a.conceptTag, subject: a.subject, questionType: "AI_HARDER" } })
      return { ...a, questionCount: qCount, fallbackCount: fbCount, aiHarderCount }
    })
  )

  return NextResponse.json(enriched)
}

