import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
export const dynamic = "force-dynamic"
export async function GET() {
  const posts = await prisma.currentAffairsPost.findMany({
    where: { isPublished: true },
    orderBy: { publishedAt: "desc" },
  })
  return NextResponse.json(posts)
}
