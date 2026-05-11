export const dynamic = 'force-dynamic'
import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { generatePrescriptionLesson } from "@/lib/claude"
import { updateConceptMastery } from "@/lib/masteryEngine"

export async function POST(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const params = await req.json()

  const lesson = await generatePrescriptionLesson(params)

  if (!lesson) return NextResponse.json({ error: "Lesson generation failed" }, { status: 500 })

  // Auto-save lesson to Lecture Hall
  const mastery = await prisma.conceptMastery.findUnique({
    where: { userId_conceptTag: { userId: session.user.id, conceptTag: params.conceptTag } },
  })

  const savedLesson = await prisma.lesson.create({
    data: {
      userId: session.user.id,
      subject: params.subject,
      conceptTag: params.conceptTag,
      topicArea: params.topicArea || params.conceptTag,
      title: lesson.title,
      whyYouFailed: lesson.whyYouFailed,
      coreConcept: lesson.coreConcept,
      keyPoints: JSON.stringify(lesson.keyPoints),
      memoryAid: lesson.memoryAid,
      practiceQ: JSON.stringify(lesson.practiceQ),
      commonMistakes: lesson.commonMistakes,
      examTip: lesson.examTip,
    },
  })

  return NextResponse.json({ lesson, savedLessonId: savedLesson.id })
}
