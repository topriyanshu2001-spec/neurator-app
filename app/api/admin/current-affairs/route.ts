export const dynamic = 'force-dynamic'
import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { generateCurrentAffairs } from "@/lib/claude"

export async function GET() {
  const session = await getServerSession(authOptions)
  if (!session || session.user.role !== "SUPER_ADMIN") return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const posts = await prisma.currentAffairsPost.findMany({ orderBy: { createdAt: "desc" } })
  return NextResponse.json(posts)
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session || session.user.role !== "SUPER_ADMIN") return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const body = await req.json()

  if (body.generate) {
    // Generate using Claude
    const item = await generateCurrentAffairs()
    if (!item) return NextResponse.json({ error: "AI generation failed" }, { status: 500 })

    const post = await prisma.currentAffairsPost.create({
      data: {
        title: item.title,
        summary: item.summary,
        fullContent: item.fullContent,
        category: item.category,
        examRelevance: item.examRelevance,
        quizQuestion: JSON.stringify(item.quizQuestion),
        isPublished: false, // Admin previews first
      },
    })
    return NextResponse.json(post)
  }

  // Manual create / update
  const { id, ...data } = body
  if (id) {
    const updated = await prisma.currentAffairsPost.update({ where: { id }, data })
    return NextResponse.json(updated)
  }
  const post = await prisma.currentAffairsPost.create({ data: { ...data, quizQuestion: JSON.stringify(data.quizQuestion) } })
  return NextResponse.json(post)
}

export async function PATCH(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session || session.user.role !== "SUPER_ADMIN") return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const { id, isPublished } = await req.json()
  const post = await prisma.currentAffairsPost.update({ where: { id }, data: { isPublished } })
  return NextResponse.json(post)
}
