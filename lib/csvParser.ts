import Papa from "papaparse"
import bcrypt from "bcryptjs"
import { PrismaClient } from "@prisma/client"
import { generateStudentId, generateTempPassword } from "./studentId"

interface CSVRow {
  name?: string
  Name?: string
  email?: string
  Email?: string
  phone?: string
  Phone?: string
}

interface ValidStudent {
  name: string
  email: string
  phone?: string
  studentId: string
  tempPassword: string
  hashedPassword: string
}

interface BulkUploadResult {
  success: ValidStudent[]
  errors: Array<{ row: number; reason: string }>
  downloadableCSV: string
}

export async function processBulkCSV(
  csvContent: string,
  instituteId: string,
  instituteSlug: string,
  batchId: string | undefined,
  prisma: PrismaClient
): Promise<BulkUploadResult> {
  const result = Papa.parse<CSVRow>(csvContent, {
    header: true,
    skipEmptyLines: true,
    transformHeader: (h) => h.trim(),
  })

  const rows = result.data
  const successList: ValidStudent[] = []
  const errors: Array<{ row: number; reason: string }> = []

  // Get existing emails
  const allEmails = rows.map((r) => (r.email || r.Email || "").toLowerCase()).filter(Boolean)
  const existingUsers = await prisma.user.findMany({
    where: { email: { in: allEmails } },
    select: { email: true },
  })
  const existingEmailSet = new Set(existingUsers.map((u) => u.email.toLowerCase()))

  for (let i = 0; i < rows.length; i++) {
    const row = rows[i]
    const rowNum = i + 2 // 1-indexed + header row

    const name = (row.name || row.Name || "").trim()
    const email = (row.email || row.Email || "").trim().toLowerCase()
    const phone = (row.phone || row.Phone || "").trim()

    if (!name || name.length < 2) {
      errors.push({ row: rowNum, reason: "Name is required (min 2 characters)" })
      continue
    }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      errors.push({ row: rowNum, reason: "Invalid email address" })
      continue
    }
    if (phone && !/^\d{10}$/.test(phone)) {
      errors.push({ row: rowNum, reason: "Phone must be 10 digits if provided" })
      continue
    }
    if (existingEmailSet.has(email)) {
      errors.push({ row: rowNum, reason: `Email ${email} already exists` })
      continue
    }

    const studentId = await generateStudentId(instituteSlug, prisma)
    const tempPassword = generateTempPassword()
    const hashedPassword = await bcrypt.hash(tempPassword, 10)

    successList.push({
      name,
      email,
      phone: phone || undefined,
      studentId,
      tempPassword,
      hashedPassword,
    })

    existingEmailSet.add(email) // prevent duplicate in same batch
  }

  // Insert in transaction
  if (successList.length > 0) {
    await prisma.$transaction(
      successList.map((s) =>
        prisma.user.create({
          data: {
            studentId: s.studentId,
            name: s.name,
            email: s.email,
            phone: s.phone,
            password: s.hashedPassword,
            role: "STUDENT",
            instituteId,
            batchId: batchId || undefined,
            forcePasswordChange: true,
          },
        })
      )
    )
  }

  const headerLine = "Name,Email,StudentID,TempPassword"
  const csvRows = successList.map(
    (s) => `"${s.name}","${s.email}","${s.studentId}","${s.tempPassword}"`
  )
  const downloadableCSV = [headerLine, ...csvRows].join("\n")

  return { success: successList, errors, downloadableCSV }
}
