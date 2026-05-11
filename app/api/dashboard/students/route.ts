export const dynamic = 'force-dynamic'
import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { getInstituteFilter } from "@/lib/utils"
import { generateStudentId } from "@/lib/studentId"
import bcrypt from "bcryptjs"

export async function GET(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session || !["INSTITUTE_ADMIN", "BATCH_MANAGER"].includes(session.user.role)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const { searchParams } = new URL(req.url)
  const batchId = searchParams.get("batchId")
  const instituteFilter = getInstituteFilter(session)

  const students = await prisma.user.findMany({
    where: { ...instituteFilter, role: "STUDENT", ...(batchId ? { batchId } : {}) },
    include: { batch: { select: { name: true } }, _count: { select: { quizSessions: true } } },
    orderBy: { createdAt: "asc" },
  })

  return NextResponse.json(students)
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session || !["INSTITUTE_ADMIN", "BATCH_MANAGER"].includes(session.user.role)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const { name, email, phone, batchId } = await req.json()
  if (!name || !email) return NextResponse.json({ error: "Name and email are required" }, { status: 400 })

  const instituteId = session.user.instituteId
  if (!instituteId) return NextResponse.json({ error: "No institute" }, { status: 400 })

  // Seat limit check
  const institute = await prisma.institute.findUnique({ where: { id: instituteId } })
  if (!institute) return NextResponse.json({ error: "Institute not found" }, { status: 404 })
  const count = await prisma.user.count({ where: { instituteId, role: "STUDENT", isActive: true } })
  if (count >= institute.maxSeats) {
    return NextResponse.json({ error: "Seat limit reached. Contact NeuraTutor to upgrade." }, { status: 400 })
  }

  const existing = await prisma.user.findUnique({ where: { email } })
  if (existing) return NextResponse.json({ error: "Email already registered" }, { status: 400 })

  const studentId = await generateStudentId(session.user.instituteSlug || "NTU", prisma)
  const tempPassword = Math.random().toString(36).slice(-8) + "A1"
  const hashed = await bcrypt.hash(tempPassword, 10)

  const student = await prisma.user.create({
    data: { studentId, name, email, phone, password: hashed, role: "STUDENT", instituteId, batchId: batchId || undefined, forcePasswordChange: true },
  })

  return NextResponse.json({ student, tempPassword })
}
