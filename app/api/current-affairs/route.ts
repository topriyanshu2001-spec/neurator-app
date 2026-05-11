export const dynamic = 'force-dynamic'
import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export async function GET(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const { searchParams } = new URL(req.url)
  const category = searchParams.get("category")

  const posts = await prisma.currentAffairsPost.findMany({
    where: { isPublished: true, ...(category && category !== "ALL" ? { category } : {}) },
    orderBy: { publishedAt: "desc" },
  })

  // Check which ones user has already attempted
  const attempts = await prisma.currentAffairsAttempt.findMany({
    where: { userId: session.user.id, postId: { in: posts.map(p => p.id) } },
  })
  const attemptedIds = new Set(attempts.map(a => a.postId))

  return NextResponse.json(posts.map(p => ({ ...p, attempted: attemptedIds.has(p.id) })))
}
