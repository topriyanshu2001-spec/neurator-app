export const dynamic = "force-dynamic"
import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
export async function GET() {
  const session = await getServerSession(authOptions)
  if (!session || session.user.role !== "SUPER_ADMIN") return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  const posts = await prisma.currentAffairsPost.findMany({ orderBy: { createdAt: "desc" } })
  return NextResponse.json(posts)
}
export async function POST() {
  const session = await getServerSession(authOptions)
  if (!session || session.user.role !== "SUPER_ADMIN") return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  try {
    const geminiRes = await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-3.1-flash-lite:generateContent?key=" + process.env.ANTHROPIC_API_KEY, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ contents: [{ parts: [{ text: "Generate 10 recent pharmacy current affairs for GPAT 2025-2026. Include real drug approvals, FDA/CDSCO news, new medicines, research. Return ONLY valid JSON array no markdown: [{\"title\":\"...\",\"summary\":\"2-3 sentences\",\"fullContent\":\"4-5 sentences\",\"category\":\"DRUG_APPROVAL\",\"examRelevance\":\"why for GPAT\",\"quizQuestion\":\"MCQ question\",\"optionA\":\"...\",\"optionB\":\"...\",\"optionC\":\"...\",\"optionD\":\"...\",\"correctOption\":\"A\",\"explanation\":\"...\"}]" }] }] })
    })
    const data = await geminiRes.json()
    const raw = data.candidates?.[0]?.content?.parts?.[0]?.text || "[]"
    const articles = JSON.parse(raw.replace(/```json|```/g, "").trim())
    await prisma.currentAffairsAttempt.deleteMany({})
    await prisma.currentAffairsPost.deleteMany({})
    let saved = 0
    for (const a of articles) {
      await prisma.currentAffairsPost.create({
        data: { title: a.title, summary: a.summary, fullContent: a.fullContent, category: a.category || "PHARMACY_NEWS", examRelevance: a.examRelevance, quizQuestion: JSON.stringify({ question: a.quizQuestion, optionA: a.optionA, optionB: a.optionB, optionC: a.optionC, optionD: a.optionD, correctOption: a.correctOption, explanation: a.explanation }), isPublished: true, publishedAt: new Date() }
      })
      saved++
    }
    return NextResponse.json({ success: true, saved })
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}
export async function PATCH(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session || session.user.role !== "SUPER_ADMIN") return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  const { id, isPublished } = await req.json()
  const post = await prisma.currentAffairsPost.update({ where: { id }, data: { isPublished } })
  return NextResponse.json(post)
}