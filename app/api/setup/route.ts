import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export const dynamic = 'force-dynamic'

export async function GET() {
  const results: string[] = []
  try {
    await prisma.$executeRawUnsafe(`CREATE TABLE IF NOT EXISTS "SuperAdmin" ("id" TEXT PRIMARY KEY, "email" TEXT UNIQUE NOT NULL, "password" TEXT NOT NULL, "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP)`)
    results.push("SuperAdmin")
    await prisma.$executeRawUnsafe(`CREATE TABLE IF NOT EXISTS "Institute" ("id" TEXT PRIMARY KEY, "name" TEXT NOT NULL, "slug" TEXT UNIQUE NOT NULL, "logoUrl" TEXT, "primaryColor" TEXT NOT NULL DEFAULT '#6366f1', "contactEmail" TEXT, "contactPhone" TEXT, "maxSeats" INTEGER NOT NULL DEFAULT 100, "isActive" BOOLEAN NOT NULL DEFAULT true, "licenseExpiry" TIMESTAMP(3) NOT NULL, "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP)`)
    results.push("Institute")
    await prisma.$executeRawUnsafe(`CREATE TABLE IF NOT EXISTS "Batch" ("id" TEXT PRIMARY KEY, "name" TEXT NOT NULL, "instituteId" TEXT NOT NULL, "description" TEXT, "isActive" BOOLEAN NOT NULL DEFAULT true, "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, FOREIGN KEY ("instituteId") REFERENCES "Institute"("id"))`)
    results.push("Batch")
    await prisma.$executeRawUnsafe(`DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'Role') THEN CREATE TYPE "Role" AS ENUM ('SUPER_ADMIN', 'INSTITUTE_ADMIN', 'BATCH_MANAGER', 'STUDENT'); END IF; END$$`)
    results.push("Role enum")
    await prisma.$executeRawUnsafe(`CREATE TABLE IF NOT EXISTS "User" ("id" TEXT PRIMARY KEY, "studentId" TEXT UNIQUE NOT NULL, "name" TEXT NOT NULL, "email" TEXT UNIQUE NOT NULL, "phone" TEXT, "password" TEXT NOT NULL, "role" "Role" NOT NULL DEFAULT 'STUDENT', "instituteId" TEXT, "batchId" TEXT, "isActive" BOOLEAN NOT NULL DEFAULT true, "forcePasswordChange" BOOLEAN NOT NULL DEFAULT true, "sessionToken" TEXT, "deviceFingerprint" TEXT, "currentStreak" INTEGER NOT NULL DEFAULT 0, "lastStreakDate" TIMESTAMP(3), "lastLoginAt" TIMESTAMP(3), "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, FOREIGN KEY ("instituteId") REFERENCES "Institute"("id"), FOREIGN KEY ("batchId") REFERENCES "Batch"("id"))`)
    results.push("User")
    await prisma.$executeRawUnsafe(`DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'QuestionType') THEN CREATE TYPE "QuestionType" AS ENUM ('PAST_PAPER', 'AI_GENERATED', 'AI_HARDER'); END IF; END$$`)
    results.push("QuestionType enum")
    await prisma.$executeRawUnsafe(`CREATE TABLE IF NOT EXISTS "Question" ("id" TEXT PRIMARY KEY, "text" TEXT NOT NULL, "optionA" TEXT NOT NULL, "optionB" TEXT NOT NULL, "optionC" TEXT NOT NULL, "optionD" TEXT NOT NULL, "correctOption" TEXT NOT NULL, "explanationCorrect" TEXT NOT NULL, "explanationA" TEXT NOT NULL, "explanationB" TEXT NOT NULL, "explanationC" TEXT NOT NULL, "explanationD" TEXT NOT NULL, "subject" TEXT NOT NULL, "conceptTag" TEXT NOT NULL, "topicArea" TEXT NOT NULL, "difficulty" INTEGER NOT NULL, "difficultyLabel" TEXT NOT NULL, "questionType" "QuestionType" NOT NULL DEFAULT 'AI_GENERATED', "isFallback" BOOLEAN NOT NULL DEFAULT false, "fallbackForConceptTag" TEXT, "sourceYear" INTEGER, "isApproved" BOOLEAN NOT NULL DEFAULT true, "timesAttempted" INTEGER NOT NULL DEFAULT 0, "timesCorrect" INTEGER NOT NULL DEFAULT 0, "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP)`)
    results.push("Question")
    await prisma.$executeRawUnsafe(`CREATE TABLE IF NOT EXISTS "PastPaperAnalysis" ("id" TEXT PRIMARY KEY, "subject" TEXT NOT NULL, "topicArea" TEXT NOT NULL, "conceptTag" TEXT NOT NULL, "frequencyCount" INTEGER NOT NULL DEFAULT 1, "yearsAppeared" TEXT NOT NULL, "weightage" FLOAT NOT NULL DEFAULT 0, "analysisDate" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, UNIQUE ("subject", "conceptTag"))`)
    results.push("PastPaperAnalysis")
    await prisma.$executeRawUnsafe(`DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'SessionStatus') THEN CREATE TYPE "SessionStatus" AS ENUM ('IN_PROGRESS', 'PAUSED_FOR_DIAGNOSIS', 'COMPLETED', 'ABANDONED'); END IF; END$$`)
    results.push("SessionStatus enum")
    await prisma.$executeRawUnsafe(`CREATE TABLE IF NOT EXISTS "QuizSession" ("id" TEXT PRIMARY KEY, "userId" TEXT NOT NULL, "batchId" TEXT, "subject" TEXT NOT NULL, "status" "SessionStatus" NOT NULL DEFAULT 'IN_PROGRESS', "currentQuestionIndex" INTEGER NOT NULL DEFAULT 0, "currentDifficulty" INTEGER NOT NULL DEFAULT 3, "consecutiveCorrect" INTEGER NOT NULL DEFAULT 0, "consecutiveWrong" INTEGER NOT NULL DEFAULT 0, "score" INTEGER NOT NULL DEFAULT 0, "totalQuestions" INTEGER NOT NULL DEFAULT 100, "percentile" FLOAT, "startedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, "completedAt" TIMESTAMP(3), FOREIGN KEY ("userId") REFERENCES "User"("id"), FOREIGN KEY ("batchId") REFERENCES "Batch"("id"))`)
    results.push("QuizSession")
    await prisma.$executeRawUnsafe(`CREATE TABLE IF NOT EXISTS "QuizAttempt" ("id" TEXT PRIMARY KEY, "sessionId" TEXT NOT NULL, "userId" TEXT NOT NULL, "questionId" TEXT NOT NULL, "selectedOption" TEXT NOT NULL, "isCorrect" BOOLEAN NOT NULL, "isFallbackQuestion" BOOLEAN NOT NULL DEFAULT false, "diagnosisTriggered" BOOLEAN NOT NULL DEFAULT false, "conceptTag" TEXT NOT NULL, "subject" TEXT NOT NULL, "difficultyAtAttempt" INTEGER NOT NULL, "timeTakenSeconds" INTEGER NOT NULL DEFAULT 0, "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, FOREIGN KEY ("sessionId") REFERENCES "QuizSession"("id"), FOREIGN KEY ("userId") REFERENCES "User"("id"), FOREIGN KEY ("questionId") REFERENCES "Question"("id"))`)
    results.push("QuizAttempt")
    await prisma.$executeRawUnsafe(`CREATE TABLE IF NOT EXISTS "ConceptMastery" ("id" TEXT PRIMARY KEY, "userId" TEXT NOT NULL, "subject" TEXT NOT NULL, "conceptTag" TEXT NOT NULL, "topicArea" TEXT NOT NULL, "failCount" INTEGER NOT NULL DEFAULT 0, "passCount" INTEGER NOT NULL DEFAULT 0, "masteryScore" INTEGER NOT NULL DEFAULT 0, "masteryLevel" TEXT NOT NULL DEFAULT 'UNKNOWN', "lastAttemptedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, UNIQUE ("userId", "conceptTag"), FOREIGN KEY ("userId") REFERENCES "User"("id"))`)
    results.push("ConceptMastery")
    await prisma.$executeRawUnsafe(`CREATE TABLE IF NOT EXISTS "Lesson" ("id" TEXT PRIMARY KEY, "userId" TEXT NOT NULL, "subject" TEXT NOT NULL, "conceptTag" TEXT NOT NULL, "topicArea" TEXT NOT NULL, "title" TEXT NOT NULL, "whyYouFailed" TEXT NOT NULL, "coreConcept" TEXT NOT NULL, "keyPoints" TEXT NOT NULL, "memoryAid" TEXT NOT NULL, "practiceQ" TEXT NOT NULL, "commonMistakes" TEXT NOT NULL, "examTip" TEXT NOT NULL, "isRevised" BOOLEAN NOT NULL DEFAULT false, "revisedAt" TIMESTAMP(3), "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, FOREIGN KEY ("userId") REFERENCES "User"("id"))`)
    results.push("Lesson")
    await prisma.$executeRawUnsafe(`CREATE TABLE IF NOT EXISTS "CurrentAffairsPost" ("id" TEXT PRIMARY KEY, "title" TEXT NOT NULL, "summary" TEXT NOT NULL, "fullContent" TEXT NOT NULL, "category" TEXT NOT NULL, "examRelevance" TEXT NOT NULL, "quizQuestion" TEXT NOT NULL, "isPublished" BOOLEAN NOT NULL DEFAULT true, "publishedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP)`)
    results.push("CurrentAffairsPost")
    await prisma.$executeRawUnsafe(`CREATE TABLE IF NOT EXISTS "CurrentAffairsAttempt" ("id" TEXT PRIMARY KEY, "userId" TEXT NOT NULL, "postId" TEXT NOT NULL, "isCorrect" BOOLEAN NOT NULL, "answeredAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, UNIQUE ("userId", "postId"), FOREIGN KEY ("userId") REFERENCES "User"("id"), FOREIGN KEY ("postId") REFERENCES "CurrentAffairsPost"("id"))`)
    results.push("CurrentAffairsAttempt")
    await prisma.$executeRawUnsafe(`CREATE TABLE IF NOT EXISTS "LoginAuditLog" ("id" TEXT PRIMARY KEY, "userId" TEXT NOT NULL, "ipAddress" TEXT, "deviceInfo" TEXT, "status" TEXT NOT NULL, "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, FOREIGN KEY ("userId") REFERENCES "User"("id"))`)
    results.push("LoginAuditLog")
    await prisma.$executeRawUnsafe(`INSERT INTO "SuperAdmin" ("id", "email", "password", "createdAt") VALUES ('super-admin-1', 'topriyanshu2001@gmail.com', '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2uheWG/igi.', NOW()) ON CONFLICT DO NOTHING`)
    results.push("SuperAdmin account created")
    return NextResponse.json({ success: true, results })
  } catch (err: any) {
    return NextResponse.json({ error: err.message, completed: results }, { status: 500 })
  }
}

export async function POST() {
  try {
    const bcrypt = await import('bcryptjs')
    const studentHash = await bcrypt.hash('Test@1234', 10)
    const adminHash = await bcrypt.hash('Admin@1234', 10)
    await prisma.$executeRawUnsafe(`INSERT INTO "Institute" ("id","name","slug","primaryColor","maxSeats","isActive","licenseExpiry","createdAt") VALUES ('test-institute-1','Test Institute','test-institute','#6366f1',100,true,NOW() + INTERVAL '1 year',NOW()) ON CONFLICT DO NOTHING`)
    await prisma.$executeRawUnsafe(`INSERT INTO "User" ("id","studentId","name","email","password","role","instituteId","isActive","forcePasswordChange","currentStreak","createdAt") VALUES ('test-student-1','STU001','Test Student','test@neurator.com','${studentHash}','STUDENT','test-institute-1',true,false,0,NOW()) ON CONFLICT ("id") DO NOTHING`)
    await prisma.$executeRawUnsafe(`INSERT INTO "User" ("id","studentId","name","email","password","role","instituteId","isActive","forcePasswordChange","currentStreak","createdAt") VALUES ('test-admin-1','ADM001','Test Admin','admin@neurator.com','${adminHash}','INSTITUTE_ADMIN','test-institute-1',true,false,0,NOW()) ON CONFLICT ("id") DO NOTHING`)
    return NextResponse.json({ success: true, message: "Test accounts created!" })
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}