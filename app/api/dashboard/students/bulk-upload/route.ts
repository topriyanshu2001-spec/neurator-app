export const dynamic = 'force-dynamic'
import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { processBulkCSV } from "@/lib/csvParser"

export async function POST(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session || !["INSTITUTE_ADMIN", "BATCH_MANAGER"].includes(session.user.role)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const instituteId = session.user.instituteId
  const instituteSlug = session.user.instituteSlug
  if (!instituteId || !instituteSlug) return NextResponse.json({ error: "No institute" }, { status: 400 })

  const formData = await req.formData()
  const file = formData.get("file") as File
  const batchId = formData.get("batchId") as string | null

  if (!file) return NextResponse.json({ error: "CSV file required" }, { status: 400 })

  const csvContent = await file.text()
  const result = await processBulkCSV(csvContent, instituteId, instituteSlug, batchId || undefined, prisma)

  return NextResponse.json(result)
}
