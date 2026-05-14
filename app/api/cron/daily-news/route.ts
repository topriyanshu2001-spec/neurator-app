import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
export const dynamic = "force-dynamic"
export async function GET(req: Request) {
  try {
    const apiKey = process.env.NEWS_API_KEY
    const res = await fetch("https://newsapi.org/v2/everything?q=pharmacy+drug+FDA+medicine&language=en&sortBy=publishedAt&pageSize=10&apiKey=" + apiKey)
    const data = await res.json()
    if (!data.articles) return NextResponse.json({ error: "No articles" }, { status: 500 })
    await prisma.currentAffairsPost.deleteMany({})
    let saved = 0
    for (const article of data.articles) {
      if (!article.title || !article.description) continue
      const geminiRes = await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-3.1-flash-lite:generateContent?key=" + process.env.ANTHROPIC_API_KEY, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ contents: [{ parts: [{ text: "Based on this pharmacy news, create a GPAT exam relevant current affairs post. Return ONLY JSON: {\"examRelevance\":\"why this matters for GPAT\",\"quizQuestion\":\"MCQ question text\",\"optionA\":\"...\",\"optionB\":\"...\",\"optionC\":\"...\",\"optionD\":\"...\",\"correctOption\":\"A\",\"explanation\":\"...\"}\n\nNews: " + article.title + "\n" + article.description }] }] })
      })
      const geminiData = await geminiRes.json()
      const raw = geminiData.candidates?.[0]?.content?.parts?.[0]?.text || "{}"
      const clean = raw.replace(/```json|```/g, "").trim()
      const enriched = JSON.parse(clean)
      await prisma.currentAffairsPost.create({
        data: {
          title: article.title,
          summary: article.description || article.title,
          fullContent: article.content || article.description || article.title,
          category: "PHARMACY_NEWS",
          examRelevance: enriched.examRelevance || "Relevant to GPAT",
          quizQuestion: JSON.stringify({
            question: enriched.quizQuestion || article.title,
            optionA: enriched.optionA || "Option A",
            optionB: enriched.optionB || "Option B",
            optionC: enriched.optionC || "Option C",
            optionD: enriched.optionD || "Option D",
            correctOption: enriched.correctOption || "A",
            explanation: enriched.explanation || ""
          }),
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
