import { PrismaClient } from "@prisma/client"

export function calculateMastery(
  passCount: number,
  failCount: number
): { score: number; level: string } {
  if (passCount + failCount === 0) return { score: 0, level: "UNKNOWN" }
  const score = Math.round((passCount / (passCount + failCount)) * 100)
  const level =
    score >= 80 ? "MASTERED" : score >= 60 ? "STRONG" : score >= 40 ? "DEVELOPING" : score > 0 ? "WEAK" : "UNKNOWN"
  return { score, level }
}

export async function updateConceptMastery(
  userId: string,
  conceptTag: string,
  subject: string,
  topicArea: string,
  isCorrect: boolean,
  prisma: PrismaClient
): Promise<void> {
  const existing = await prisma.conceptMastery.findUnique({
    where: { userId_conceptTag: { userId, conceptTag } },
  })

  const newPassCount = (existing?.passCount || 0) + (isCorrect ? 1 : 0)
  const newFailCount = (existing?.failCount || 0) + (isCorrect ? 0 : 1)
  const { score, level } = calculateMastery(newPassCount, newFailCount)

  await prisma.conceptMastery.upsert({
    where: { userId_conceptTag: { userId, conceptTag } },
    update: {
      passCount: newPassCount,
      failCount: newFailCount,
      masteryScore: score,
      masteryLevel: level,
      lastAttemptedAt: new Date(),
    },
    create: {
      userId,
      subject,
      conceptTag,
      topicArea,
      passCount: newPassCount,
      failCount: newFailCount,
      masteryScore: score,
      masteryLevel: level,
    },
  })
}
