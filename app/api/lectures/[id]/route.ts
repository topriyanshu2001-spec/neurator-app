export const dynamic = 'force-dynamic'
import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export async function GET(req: Request, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const lesson = await prisma.lesson.findFirst({
    where: { id: params.id, userId: session.user.id },
  })

  if (!lesson) return NextResponse.json({ error: "Not found" }, { status: 404 })

  return NextResponse.json(lesson)
}

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const { isRevised } = await req.json()

  const lesson = await prisma.lesson.update({
    where: { id: params.id },
    data: { isRevised, revisedAt: isRevised ? new Date() : null },
  })

  return NextResponse.json(lesson)
}
