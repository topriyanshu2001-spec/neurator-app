import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
export const dynamic = "force-dynamic"
export async function GET(req: Request, { params }: { params: { id: string } }) {
  try {
    const institute = await prisma.institute.findUnique({ where: { id: params.id } })
    if (!institute) return NextResponse.json({ error: "Not found" }, { status: 404 })
    return NextResponse.json(institute)
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}
export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  try {
    const body = await req.json()
    const institute = await prisma.institute.update({
      where: { id: params.id },
      data: { name: body.name, slug: body.slug, primaryColor: body.primaryColor, contactEmail: body.contactEmail, contactPhone: body.contactPhone, maxSeats: parseInt(body.maxSeats), isActive: body.isActive },
    })
    return NextResponse.json(institute)
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}
