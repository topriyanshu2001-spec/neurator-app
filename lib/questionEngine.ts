import { PrismaClient, QuizSession } from "@prisma/client"
import { GPAT_SUBJECTS, getDifficultyRange, getTopicArea } from "./constants"
import { generateFillGapQuestion } from "./claude"

export async function selectNextQuestion(
  session: QuizSession,
  userId: string,
  subject: string,
  prisma: PrismaClient
) {
  const subjectData = GPAT_SUBJECTS.find((s) => s.id === subject)
  if (!subjectData) return null

  const allConcepts = subjectData.coreTopics

  const attempted = await prisma.quizAttempt.findMany({
    where: { sessionId: session.id },
    select: { conceptTag: true, isCorrect: true, questionId: true },
  })

  const masteries = await prisma.conceptMastery.findMany({
    where: { userId, subject },
  })

  const threeDaysAgo = new Date(Date.now() - 3 * 24 * 60 * 60 * 1000)

  const conceptPriorities = allConcepts.map((concept) => {
    const mastery = masteries.find((m) => m.conceptTag === concept)
    const recentAttempt = attempted.find((a) => a.conceptTag === concept)

    let score: number
    if (recentAttempt && !recentAttempt.isCorrect) score = 100
    else if (mastery?.masteryLevel === "WEAK") score = 80
    else if (!mastery) score = 60
    else if (mastery.masteryLevel === "DEVELOPING") score = 40
    else if (mastery.lastAttemptedAt < threeDaysAgo) score = 30
    else score = 20

    return { concept, score }
  })

  const sorted = conceptPriorities.sort((a, b) => b.score - a.score)
  const selectedConcept = sorted[0].concept

  const diffRange = getDifficultyRange(session.currentDifficulty)
  const alreadyUsedIds = attempted.map((a) => a.questionId)

  let question = await prisma.question.findFirst({
    where: {
      subject,
      conceptTag: selectedConcept,
      difficulty: { gte: diffRange[0], lte: diffRange[1] },
      isFallback: false,
      isApproved: true,
      id: { notIn: alreadyUsedIds },
    },
    orderBy: { timesAttempted: "desc" },
  })

  // Widen search if nothing found
  if (!question) {
    question = await prisma.question.findFirst({
      where: {
        subject,
        isFallback: false,
        isApproved: true,
        id: { notIn: alreadyUsedIds },
      },
      orderBy: { timesAttempted: "asc" },
    })
  }

  // Generate via Claude if still no question
  if (!question) {
    const topicArea = getTopicArea(selectedConcept, subject)
    const generated = await generateFillGapQuestion(
      selectedConcept,
      topicArea,
      subject,
      session.currentDifficulty * 2 + 1 // map 1-4 to rough 1-10
    )
    if (generated) {
      question = await prisma.question.create({ data: generated })
    }
  }

  return question
}

export async function applyAdaptiveDifficulty(
  session: QuizSession,
  isCorrect: boolean,
  prisma: PrismaClient
): Promise<{ session: QuizSession; upgraded: boolean; downgraded: boolean }> {
  let newConsecutiveCorrect = isCorrect ? session.consecutiveCorrect + 1 : 0
  let newConsecutiveWrong = isCorrect ? 0 : (session as QuizSession & { consecutiveWrong: number }).consecutiveWrong + 1
  let newDifficulty = session.currentDifficulty
  let upgraded = false
  let downgraded = false

  if (isCorrect && newConsecutiveCorrect >= 20) {
    newDifficulty = Math.min(4, session.currentDifficulty + 1)
    newConsecutiveCorrect = 0
    upgraded = newDifficulty !== session.currentDifficulty
  }

  if (!isCorrect && newConsecutiveWrong >= 3) {
    newDifficulty = Math.max(1, session.currentDifficulty - 1)
    newConsecutiveWrong = 0
    downgraded = newDifficulty !== session.currentDifficulty
  }

  const updated = await prisma.quizSession.update({
    where: { id: session.id },
    data: {
      consecutiveCorrect: newConsecutiveCorrect,
      consecutiveWrong: newConsecutiveWrong,
      currentDifficulty: newDifficulty,
      score: { increment: isCorrect ? 1 : 0 },
      currentQuestionIndex: { increment: 1 },
    },
  })

  return { session: updated, upgraded, downgraded }
}
