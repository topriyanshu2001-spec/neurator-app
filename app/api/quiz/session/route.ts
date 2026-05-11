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

  // Get active session
  const activeSession = await prisma.quizSession.findFirst({
    where: { userId: session.user.id, subject: subject || undefined, status: { in: ["IN_PROGRESS", "PAUSED_FOR_DIAGNOSIS"] } },
    include: { attempts: { select: { questionId: true, conceptTag: true, isCorrect: true } } },
    orderBy: { startedAt: "desc" },
  })

  return NextResponse.json(activeSession)
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const { subject } = await req.json()
  if (!subject) return NextResponse.json({ error: "Subject required" }, { status: 400 })

  // Abandon existing sessions for this subject
  await prisma.quizSession.updateMany({
    where: { userId: session.user.id, subject, status: "IN_PROGRESS" },
    data: { status: "ABANDONED" },
  })

  const newSession = await prisma.quizSession.create({
    data: { userId: session.user.id, subject, batchId: (session.user as any).batchId as string | undefined },
  })

  return NextResponse.json(newSession)
}

export async function PATCH(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const { sessionId, ...data } = await req.json()
  const updated = await prisma.quizSession.update({ where: { id: sessionId }, data })
  return NextResponse.json(updated)
}
