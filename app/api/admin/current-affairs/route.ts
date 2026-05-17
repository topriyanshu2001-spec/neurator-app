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

export async function POST(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session || session.user.role !== "SUPER_ADMIN") return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  try {
    const apiKey = process.env.NEWS_API_KEY
    const res = await fetch("https://newsapi.org/v2/everything?q=pharmacy+drug+FDA+medicine+GPAT&language=en&sortBy=publishedAt&pageSize=10&apiKey=" + apiKey)
    const data = await res.json()
    if (!data.articles?.length) return NextResponse.json({ error: "No articles found" }, { status: 500 })
    await prisma.currentAffairsPost.deleteMany({})
    let saved = 0
    for (const article of data.articles) {
      if (!article.title || !article.description) continue
      const geminiRes = await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-3.1-flash-lite:generateContent?key=" + process.env.ANTHROPIC_API_KEY, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ contents: [{ parts: [{ text: "Based on this pharmacy news, create GPAT exam content. Return ONLY valid JSON no markdown: {\"examRelevance\":\"2-3 sentences why relevant for GPAT\",\"fullContent\":\"4-5 sentence explanation\",\"quizQuestion\":\"MCQ question\",\"optionA\":\"...\",\"optionB\":\"...\",\"optionC\":\"...\",\"optionD\":\"...\",\"correctOption\":\"A\",\"explanation\":\"why correct\"}\n\nNews title: " + article.title + "\nDescription: " + article.description }] }] })
      })
      const geminiData = await geminiRes.json()
      const raw = geminiData.candidates?.[0]?.content?.parts?.[0]?.text || "{}"
      let enriched: any = {}
      try { enriched = JSON.parse(raw.replace(/```json|```/g, "").trim()) } catch { enriched = {} }
      await prisma.currentAffairsPost.create({
        data: {
          title: article.title,
          summary: article.description,
          fullContent: enriched.fullContent || article.description,
          category: "PHARMACY_NEWS",
          examRelevance: enriched.examRelevance || "Relevant to GPAT",
          quizQuestion: JSON.stringify({ question: enriched.quizQuestion || article.title, optionA: enriched.optionA || "Option A", optionB: enriched.optionB || "Option B", optionC: enriched.optionC || "Option C", optionD: enriched.optionD || "Option D", correctOption: enriched.correctOption || "A", explanation: enriched.explanation || "" }),
          isPublished: true,
          publishedAt: new Date(article.publishedAt),
        }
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
