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
  // Dynamic import to avoid SSR issues
  const pdfParse = (await import("pdf-parse")).default
  const data = await pdfParse(buffer)
  let text = data.text

  // PREPROCESSING PIPELINE
  // 1. Remove page numbers
  text = text.replace(/^\d+$/gm, "")

  // 2. Remove common headers/footers
  text = text.replace(/GPAT|NTA|Page\s+\d+\s+of\s+\d+/gi, "")

  // 3. Remove answer key sections
  const answerKeyIndex = text.search(/answer\s*key/i)
  if (answerKeyIndex > -1) {
    text = text.slice(0, answerKeyIndex)
  }

  // 4. Normalize whitespace
  text = text.replace(/[ \t]{2,}/g, " ").replace(/\n{3,}/g, "\n\n").trim()

  // 5. Split by question number patterns
  const questionChunks = text.split(/(?=^Q?\s*\d+[\.\)]\s)/m)
  const alternativeChunks = text.split(/(?=^\(\d+\)\s)/m)
  const chunks = questionChunks.length > alternativeChunks.length ? questionChunks : alternativeChunks

  // 6. Filter short chunks
  const validChunks = chunks.filter((c) => c.trim().length >= 30)
  const skipCount = chunks.length - validChunks.length

  // 7. Rejoin and send to Claude
  const cleanedText = validChunks.join("\n\n")

  const questions = await extractQuestionsFromPDF(cleanedText, year, subject)

  return {
    questions: questions || [],
    successCount: questions?.length || 0,
    skipCount,
    rawText: cleanedText,
  }
}
