export const dynamic = 'force-dynamic'
import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export async function GET() {
  const session = await getServerSession(authOptions)
  if (!session || session.user.role !== "SUPER_ADMIN") return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  const institutes = await prisma.institute.findMany({
    include: { _count: { select: { users: true, batches: true } } },
    orderBy: { createdAt: "desc" },
  })
  return NextResponse.json(institutes)
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session || session.user.role !== "SUPER_ADMIN") return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const { name, slug, primaryColor, contactEmail, contactPhone, maxSeats, licenseMonths } = await req.json()
  if (!name || !slug) return NextResponse.json({ error: "Name and slug are required" }, { status: 400 })

  const existing = await prisma.institute.findUnique({ where: { slug } })
  if (existing) return NextResponse.json({ error: "Slug already exists" }, { status: 400 })

  const licenseExpiry = new Date()
  licenseExpiry.setMonth(licenseExpiry.getMonth() + (licenseMonths || 12))

  const institute = await prisma.institute.create({
    data: { name, slug, primaryColor: primaryColor || "#6366f1", contactEmail, contactPhone, maxSeats: maxSeats || 100, licenseExpiry },
  })
  return NextResponse.json(institute)
}

export async function PUT(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session || session.user.role !== "SUPER_ADMIN") return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const { id, ...data } = await req.json()
  const institute = await prisma.institute.update({ where: { id }, data })
  return NextResponse.json(institute)
}
