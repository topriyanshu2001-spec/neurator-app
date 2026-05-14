import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
export const dynamic = "force-dynamic"
export async function POST(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  const { postId, isCorrect } = await req.json()
  try {
    await prisma.currentAffairsAttempt.upsert({
      where: { userId_postId: { userId: session.user.id, postId } },
      update: { isCorrect },
      create: { userId: session.user.id, postId, isCorrect }
    })
    return NextResponse.json({ success: true })
  } catch { return NextResponse.json({ success: false }) }
}
