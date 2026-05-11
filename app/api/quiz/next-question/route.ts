export const dynamic = 'force-dynamic'
import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { selectNextQuestion } from "@/lib/questionEngine"

export async function POST(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const { sessionId } = await req.json()

  const quizSession = await prisma.quizSession.findUnique({
    where: { id: sessionId },
    include: { attempts: { select: { questionId: true, conceptTag: true, isCorrect: true } } },
  })

  if (!quizSession) return NextResponse.json({ error: "Session not found" }, { status: 404 })
  if (quizSession.userId !== session.user.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const question = await selectNextQuestion(quizSession, session.user.id, quizSession.subject, prisma)

  if (!question) return NextResponse.json({ error: "No questions available", done: true }, { status: 404 })

  return NextResponse.json(question)
}
