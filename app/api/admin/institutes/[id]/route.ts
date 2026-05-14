import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
export const dynamic = "force-dynamic"
export async function GET(req: Request, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions)
  if (!session || session.user.role !== "SUPER_ADMIN") return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  const institute = await prisma.institute.findUnique({ where: { id: params.id } })
  if (!institute) return NextResponse.json({ error: "Not found" }, { status: 404 })
  return NextResponse.json(institute)
}
export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions)
  if (!session || session.user.role !== "SUPER_ADMIN") return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  const body = await req.json()
  const institute = await prisma.institute.update({
    where: { id: params.id },
    data: { name: body.name, slug: body.slug, primaryColor: body.primaryColor, contactEmail: body.contactEmail, contactPhone: body.contactPhone, maxSeats: parseInt(body.maxSeats), isActive: body.isActive },
  })
  return NextResponse.json(institute)
}
