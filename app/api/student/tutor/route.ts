import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
export const dynamic = "force-dynamic"
export async function POST(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  const { message, image } = await req.json()
  const parts: any[] = []
  if (image) parts.push({ inlineData: { mimeType: "image/jpeg", data: image } })
  parts.push({ text: "You are an expert GPAT tutor. Answer clearly without any markdown formatting - no asterisks, no hashtags, no bold, no bullet symbols. Use plain numbered lists and plain text only. Answer this pharmacy question completely with step by step explanation and exam tips.\n\nQuestion: " + message })
  const res = await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-3.1-flash-lite:generateContent?key=" + process.env.ANTHROPIC_API_KEY, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ contents: [{ parts }] })
  })
  const data = await res.json()
  let reply = data.candidates?.[0]?.content?.parts?.[0]?.text || "Sorry I could not answer that."
  reply = reply.replace(/\*\*/g, "").replace(/\*/g, "").replace(/#{1,6}\s/g, "").replace(/---/g, "").replace(/___/g, "").trim()
  return NextResponse.json({ reply })
}