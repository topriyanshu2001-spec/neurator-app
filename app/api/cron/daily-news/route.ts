import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
export const dynamic = "force-dynamic"
export async function GET() {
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
        body: JSON.stringify({ contents: [{ parts: [{ text: "Based on this pharmacy news, create a GPAT exam relevant current affairs post. Return ONLY valid JSON, no markdown: {\"examRelevance\":\"why this matters for GPAT in 2-3 sentences\",\"fullContent\":\"detailed explanation in 4-5 sentences\",\"quizQuestion\":\"MCQ question text\",\"optionA\":\"option a text\",\"optionB\":\"option b text\",\"optionC\":\"option c text\",\"optionD\":\"option d text\",\"correctOption\":\"A\",\"explanation\":\"why correct answer is right\"}\n\nNews: " + article.title + "\n" + article.description }] }] })
      })
      const geminiData = await geminiRes.json()
      const raw = geminiData.candidates?.[0]?.content?.parts?.[0]?.text || "{}"
      const clean = raw.replace(/```json|```/g, "").trim()
      let enriched: any = {}
      try { enriched = JSON.parse(clean) } catch { enriched = {} }
      await prisma.currentAffairsPost.create({
        data: {
          title: article.title,
          summary: article.description || article.title,
          fullContent: enriched.fullContent || article.description || article.title,
          category: "PHARMACY_NEWS",
          examRelevance: enriched.examRelevance || "Relevant to GPAT",
          quizQuestion: JSON.stringify({
            question: enriched.quizQuestion || "What is the significance of this news?",
            optionA: enriched.optionA || "Option A",
            optionB: enriched.optionB || "Option B",
            optionC: enriched.optionC || "Option C",
            optionD: enriched.optionD || "Option D",
            correctOption: enriched.correctOption || "A",
            explanation: enriched.explanation || ""
          }),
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
