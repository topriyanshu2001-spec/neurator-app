import { extractQuestionsFromPDF } from "./claude"

export interface PDFParseResult {
  questions: ReturnType<typeof extractQuestionsFromPDF> extends Promise<infer T> ? NonNullable<T> : never
  successCount: number
  skipCount: number
  rawText: string
}

export async function parsePDFAndExtractQuestions(
  buffer: Buffer,
  year: number,
  subject: string
): Promise<PDFParseResult> {
  const pdfParse = (await import("pdf-parse")).default
  const data = await pdfParse(buffer)
  let text = data.text

  // Basic cleanup
  text = text.replace(/GPAT|NTA|Page\s+\d+\s+of\s+\d+/gi, "")
  const answerKeyIndex = text.search(/answer\s*key/i)
  if (answerKeyIndex > -1) text = text.slice(0, answerKeyIndex)
  text = text.replace(/[ \t]{2,}/g, " ").replace(/\n{3,}/g, "\n\n").trim()

  // Send full text directly to AI
  const questions = await extractQuestionsFromPDF(text, year, subject)

  return {
    questions: questions || [],
    successCount: questions?.length || 0,
    skipCount: 0,
    rawText: text,
  }
}
