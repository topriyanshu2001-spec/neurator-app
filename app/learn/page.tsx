export const dynamic = 'force-dynamic'
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { LearnShell } from "@/components/student/LearnShell"
import { StudentHomeClient } from "@/components/student/StudentHomeClient"
import { GPAT_SUBJECTS } from "@/lib/constants"

export default async function StudentHome() {
  const session = await getServerSession(authOptions)
  if (!session) return null

  const [masteries, activeSessions, recentPosts, user] = await Promise.all([
    prisma.conceptMastery.findMany({ where: { userId: session.user.id } }),
    prisma.quizSession.findMany({
      where: { userId: session.user.id, status: "IN_PROGRESS" },
      select: { subject: true, id: true, currentQuestionIndex: true },
    }),
    prisma.currentAffairsPost.findMany({ where: { isPublished: true }, orderBy: { publishedAt: "desc" }, take: 2 }),
    prisma.user.findUnique({ where: { id: session.user.id }, include: { institute: { select: { name: true } } } }),
  ])

  const subjectData = GPAT_SUBJECTS.map(s => {
    const sMasteries = masteries.filter(m => m.subject === s.id)
    const avg = sMasteries.length
      ? Math.round(sMasteries.reduce((a, m) => a + m.masteryScore, 0) / sMasteries.length)
      : 0
    const weakest = sMasteries.sort((a, b) => a.masteryScore - b.masteryScore)[0]
    const activeSession = activeSessions.find(se => se.subject === s.id)
    return {
      ...s, masteryAvg: avg,
      weakestConcept: weakest?.conceptTag || s.coreTopics[0],
      activeSessionId: activeSession?.id || null,
      questionsAnswered: activeSession?.currentQuestionIndex || 0,
    }
  })

  const weakConcepts = masteries
    .filter(m => m.masteryLevel === "WEAK" || m.masteryLevel === "DEVELOPING")
    .sort((a, b) => a.masteryScore - b.masteryScore)
    .slice(0, 5)

  return (
    <LearnShell>
      <StudentHomeClient
        user={user ? { name: user.name, studentId: user.studentId, instituteName: user.institute?.name || "NeuraTutor", currentStreak: user.currentStreak } : null}
        subjectData={subjectData as any}
        masteries={masteries}
        weakConcepts={weakConcepts}
        recentPosts={recentPosts.map(p => ({ id: p.id, title: p.title, category: p.category, summary: p.summary }))}
        brandColor={session.user.institutePrimaryColor}
      />
    </LearnShell>
  )
}
