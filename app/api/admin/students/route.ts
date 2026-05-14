import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
export const dynamic = "force-dynamic"
export async function GET() {
  const session = await getServerSession(authOptions)
  if (!session || session.user.role !== "SUPER_ADMIN") return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  const students = await prisma.user.findMany({
    where: { role: "STUDENT" },
    include: { institute: { select: { name: true } } },
    orderBy: { createdAt: "desc" },
  })
  return NextResponse.json(students)
}