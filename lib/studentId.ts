import { PrismaClient } from "@prisma/client"

export async function generateStudentId(
  instituteSlug: string,
  prisma: PrismaClient
): Promise<string> {
  const prefix = instituteSlug
    .toUpperCase()
    .replace(/[^A-Z]/g, "")
    .slice(0, 3)

  const year = new Date().getFullYear()

  const count = await prisma.user.count({
    where: {
      institute: { slug: instituteSlug },
      createdAt: {
        gte: new Date(`${year}-01-01`),
        lt: new Date(`${year + 1}-01-01`),
      },
    },
  })

  const sequence = String(count + 1).padStart(3, "0")
  return `${prefix}-${year}-${sequence}`
}

export function generateTempPassword(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789"
  let password = ""
  for (let i = 0; i < 8; i++) {
    password += chars.charAt(Math.floor(Math.random() * chars.length))
  }
  return password
}
