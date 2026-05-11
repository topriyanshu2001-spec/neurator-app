import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export const dynamic = 'force-dynamic'

export async function GET() {
  const results = []
  try {
    await prisma.$executeRawUnsafe(`CREATE TABLE IF NOT EXISTS "SuperAdmin" ("id" TEXT PRIMARY KEY, "email" TEXT UNIQUE NOT NULL, "password" TEXT NOT NULL, "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP)`)
    results.push("✅ SuperAdmin")

    await prisma.$executeRawUnsafe(`CREATE TABLE IF NOT EXISTS "Institute" ("id" TEXT PRIMARY KEY, "name" TEXT NOT NULL, "slug" TEXT UNIQUE NOT NULL, "logoUrl" TEXT, "primaryColor" TEXT NOT NULL DEFAULT '#6366f1', "contactEmail" TEXT, "contactPhone" TEXT, "maxSeats" INTEGER NOT NULL DEFAULT 100, "isActive" BOOLEAN NOT NULL DEFAULT true, "licenseExpiry" TIMESTAMP(3) NOT NULL, "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP)`)
    results.push("✅ Institute")

    await prisma.$executeRawUnsafe(`CREATE TABLE IF NOT EXISTS "Batch" ("id" TEXT PRIMARY KEY, "name" TEXT NOT NULL, "instituteId" TEXT NOT NULL, "description" TEXT, "isActive" BOOLEAN NOT NULL DEFAULT true, "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, FOREIGN KEY ("instituteId") REFERENCES "Institute"("id"))`)
    results.push("✅ Batch")

    await prisma.$executeRawUnsafe(`DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'Role') THEN CREATE TYPE "Role" AS ENUM ('SUPER_ADMIN', 'INSTITUTE_ADMIN', 'BATCH_MANAGER', 'STUDENT'); END IF; END$$`)
    results.push("✅ Role enum")

    await prisma.$executeRawUnsafe(`CREATE TABLE IF NOT EXISTS "User" ("id" TEXT PRIMARY KEY, "studentId" TEXT UNIQUE NOT NULL, "name" TEXT NOT NULL, "email" TEXT UNIQUE NOT NULL, "phone" TEXT, "password" TEXT NOT NULL, "role" "Role" NOT NULL DEFAULT 'STUDENT', "instituteId" TEXT, "batchId" TEXT, "isActive" BOOLEAN NOT NULL DEFAULT true, "forcePasswordChange" BOOLEAN NOT NULL DEFAULT true, "sessionToken" TEXT, "deviceFingerprint" TEXT, "currentStreak" INTEGER NOT NULL DEFAULT 0, "lastStreakDate" TIMESTAMP(3), "lastLoginAt" TIMESTAMP(3), "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, FOREIGN KEY ("instituteId") REFERENCES "Institute"("id"), FOREIGN KEY ("batchId") REFERENCES "Batch"("id"))`)
    results.push("✅ User")

    await prisma.$executeRawUnsafe(`DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'QuestionType') THEN CREATE TYPE "QuestionType" AS ENUM ('PAST_PAPER', 'AI_GENERATED', 'AI_HARDER'); END IF; END$$`)
    results.push("✅ QuestionType enum")

    await prisma.$executeRawUnsafe(`CREATE TABLE IF NOT EXISTS "Question" ("id" TEXT PRIMARY KEY, "text" TEXT NOT NULL, "optionA" TEXT NOT NULL, "optionB" TEXT NOT NULL, "optionC" TEXT NOT NULL, "optionD" TEXT NOT NULL, "correctOption" TEXT NOT NULL, "explanationCorrect" TEXT NOT NULL, "explanationA" TEXT NOT NULL, "explanationB" TEXT NOT NULL, "explanationC" TEXT NOT NULL, "explanationD" TEXT NOT NULL, "subject" TEXT NOT NULL, "conceptTag" TEXT NOT NULL, "topicArea" TEXT NOT NULL, "difficulty" INTEGER NOT NULL, "difficultyLabel" TEXT NOT NULL, "questionType" "QuestionType" NOT NULL DEFAULT 'AI_GENERATED', "isFallback" BOOLEAN NOT NULL DEFAULT false, "fallbackForConceptTag" TEXT, "sourceYear" INTEGER, "isApproved" BOOLEAN NOT NULL DEFAULT true, "timesAttempted" INTEGER NOT NULL DEFAULT 0, "timesCorrect" INTEGER NOT NULL DEFAULT 0, "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP)`)
    results.push("✅ Question")

    await prisma.$executeRawUnsafe(`CREATE TABLE IF NOT EXISTS "PastPaperAnalysis" ("id" TEXT PRIMARY KEY, "subject" TEXT NOT NULL, "topicArea" TEXT NOT NULL, "conceptTag" TEXT NOT NULL, "frequencyCount" INTEGER NOT NULL DEFAULT 1, "yearsAppeared" TEXT NOT NULL, "weightage" FLOAT NOT NULL DEFAULT 0, "analysisDate" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, UNIQUE ("subject", "conceptTag"))`)
    results.push("✅ PastPaperAnalysis")
