export const dynamic = 'force-dynamic'
import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { getInstituteFilter } from "@/lib/utils"

export async function GET() {
  const session = await getServerSession(authOptions)
  if (!session || !["INSTITUTE_ADMIN", "BATCH_MANAGER"].includes(session.user.role)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }
  const instituteFilter = getInstituteFilter(session)
  const batches = await prisma.batch.findMany({
    where: instituteFilter,
    include: { _count: { select: { users: true, sessions: true } } },
    orderBy: { createdAt: "asc" },
  })
  return NextResponse.json(batches)
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session || !["INSTITUTE_ADMIN", "BATCH_MANAGER"].includes(session.user.role)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }
  const { name, description } = await req.json()
  const instituteId = session.user.instituteId
  if (!instituteId) return NextResponse.json({ error: "No institute" }, { status: 400 })
  const batch = await prisma.batch.create({ data: { name, description, instituteId } })
  return NextResponse.json(batch)
}
