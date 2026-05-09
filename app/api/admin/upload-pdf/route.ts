import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { parsePDFAndExtractQuestions } from "@/lib/pdfParser"

export async function POST(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session || session.user.role !== "SUPER_ADMIN") return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  try {
    const formData = await req.formData()
    const file = formData.get("file") as File
    const year = parseInt(formData.get("year") as string)
    const subject = formData.get("subject") as string

    if (!file || !year || !subject) return NextResponse.json({ error: "File, year, and subject are required" }, { status: 400 })

    const buffer = Buffer.from(await file.arrayBuffer())
    const { questions, successCount, skipCount } = await parsePDFAndExtractQuestions(buffer, year, subject)

    // Save extracted questions
    let savedCount = 0
    const reviewItems: { rawText: string; reason: string }[] = []

    for (const q of questions) {
      try {
        await prisma.question.create({
          data: {
            text: q.text,
            optionA: q.optionA,
            optionB: q.optionB,
            optionC: q.optionC,
            optionD: q.optionD,
            correctOption: q.correctOption,
            explanationCorrect: q.explanationCorrect,
            explanationA: q.explanationA,
            explanationB: q.explanationB,
            explanationC: q.explanationC,
            explanationD: q.explanationD,
            subject: q.subject || subject,
            conceptTag: q.conceptTag,
            topicArea: q.topicArea,
            difficulty: q.difficulty,
            difficultyLabel: q.difficultyLabel || "MODERATE",
            questionType: "PAST_PAPER",
            isFallback: false,
            sourceYear: year,
          },
        })
        savedCount++

        // Update frequency analysis
        await prisma.pastPaperAnalysis.upsert({
          where: { subject_conceptTag: { subject: q.subject || subject, conceptTag: q.conceptTag } },
          update: {
            frequencyCount: { increment: 1 },
            yearsAppeared: { set: year.toString() },
          },
          create: {
            subject: q.subject || subject,
            topicArea: q.topicArea,
            conceptTag: q.conceptTag,
            frequencyCount: 1,
            yearsAppeared: year.toString(),
            weightage: 1.0,
          },
        })
      } catch {
        reviewItems.push({ rawText: q.text, reason: "Save failed" })
      }
    }

    return NextResponse.json({
      successCount: savedCount,
      skipCount: skipCount + reviewItems.length,
      reviewCount: reviewItems.length,
    })
  } catch (err) {
    console.error("PDF upload error:", err)
    return NextResponse.json({ error: "PDF processing failed" }, { status: 500 })
  }
}
