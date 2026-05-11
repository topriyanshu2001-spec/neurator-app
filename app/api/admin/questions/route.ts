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
  const conceptTag = searchParams.get("conceptTag")
  const isFallback = searchParams.get("isFallback")
  const page = parseInt(searchParams.get("page") || "1")
  const limit = 20

  const where: Record<string, unknown> = {}
  if (subject) where.subject = subject
  if (conceptTag) where.conceptTag = { contains: conceptTag, mode: "insensitive" }
  if (isFallback !== null && isFallback !== "") where.isFallback = isFallback === "true"

  const [questions, total] = await Promise.all([
    prisma.question.findMany({ where, skip: (page - 1) * limit, take: limit, orderBy: { createdAt: "desc" } }),
    prisma.question.count({ where }),
  ])

  return NextResponse.json({ questions, total, pages: Math.ceil(total / limit) })
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session || session.user.role !== "SUPER_ADMIN") return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const body = await req.json()
  const question = await prisma.question.create({ data: body })
  return NextResponse.json(question)
}

export async function PUT(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session || session.user.role !== "SUPER_ADMIN") return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const { id, ...data } = await req.json()
  const question = await prisma.question.update({ where: { id }, data })
  return NextResponse.json(question)
}

export async function DELETE(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session || session.user.role !== "SUPER_ADMIN") return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const { searchParams } = new URL(req.url)
  const id = searchParams.get("id")
  if (!id) return NextResponse.json({ error: "ID required" }, { status: 400 })
  await prisma.question.delete({ where: { id } })
  return NextResponse.json({ success: true })
}
