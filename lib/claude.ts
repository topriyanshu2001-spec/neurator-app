import { GoogleGenerativeAI } from "@google/generative-ai"

const client = new GoogleGenerativeAI(process.env.ANTHROPIC_API_KEY || "")
const MODEL = "gemini-3.1-flash-lite"

function stripJsonFences(text: string): string {
  return text
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim()
}

async function generate(prompt: string, maxTokens = 4096): Promise<string> {
  const model = client.getGenerativeModel({
    model: MODEL,
    generationConfig: { maxOutputTokens: maxTokens },
  })
  const result = await model.generateContent(prompt)
  return result.response.text()
}

export interface ExtractedQuestion {
  questionNumber?: number
  text: string
  optionA: string
  optionB: string
  optionC: string
  optionD: string
  correctOption: string
  conceptTag: string
  topicArea: string
  difficulty: number
  difficultyLabel: string
  explanationCorrect: string
  explanationA: string
  explanationB: string
  explanationC: string
  explanationD: string
  subject: string
  questionType: string
  isFallback: boolean
  sourceYear?: number
}

export interface PrescriptionLesson {
  title: string
  whyYouFailed: string
  coreConcept: string
  keyPoints: string[]
  memoryAid: string
  practiceQ: {
    question: string
    optionA: string
    optionB: string
    optionC: string
    optionD: string
    correct: string
    explanation: string
  }
  commonMistakes: string
  examTip: string
}

export interface CurrentAffairsItem {
  title: string
  category: string
  summary: string
  fullContent: string
  examRelevance: string
  quizQuestion: {
    question: string
    optionA: string
    optionB: string
    optionC: string
    optionD: string
    correctOption: string
    explanation: string
  }
}

export async function extractQuestionsFromPDF(
  text: string,
  year: number,
  subject: string
): Promise<ExtractedQuestion[] | null> {
  try {
    const raw = await generate(`You are a GPAT exam expert. Extract every MCQ from this GPAT ${year} paper for the subject: ${subject}.
IMPORTANT: Return ONLY valid JSON array, no markdown, no preamble, no explanation outside JSON.
For EACH question return exactly this structure:
{
  "questionNumber": number,
  "text": "question text",
  "optionA": "option A text",
  "optionB": "option B text",
  "optionC": "option C text",
  "optionD": "option D text",
  "correctOption": "A or B or C or D",
  "conceptTag": "specific micro-concept being tested",
  "topicArea": "broader category",
  "difficulty": 5,
  "difficultyLabel": "MODERATE",
  "explanationCorrect": "why the correct answer is right (3-4 sentences)",
  "explanationA": "why A is correct OR incorrect (2 sentences)",
  "explanationB": "why B is correct OR incorrect (2 sentences)",
  "explanationC": "why C is correct OR incorrect (2 sentences)",
  "explanationD": "why D is correct OR incorrect (2 sentences)"
}
Paper text:
${text.slice(0, 12000)}`)
    const questions: ExtractedQuestion[] = JSON.parse(stripJsonFences(raw))
    return questions.map((q) => ({ ...q, subject, questionType: "PAST_PAPER", isFallback: false, sourceYear: year }))
  } catch (err) {
    console.error("extractQuestionsFromPDF error:", err)
    return null
  }
}

export async function generateHarderQuestions(
  conceptTag: string,
  topicArea: string,
  subject: string,
  existingQuestions: ExtractedQuestion[],
  count = 5
): Promise<ExtractedQuestion[] | null> {
  try {
    const refs = existingQuestions.slice(0, 3).map((q) => q.text).join("\n---\n")
    const raw = await generate(`You are an expert GPAT question setter.
Concept: ${conceptTag}, Subject: ${subject}, Topic: ${topicArea}
Reference past paper questions:
${refs}
Generate ${count} NEW TRAP-to-ELITE level MCQs harder than these.
Return ONLY valid JSON array (no markdown, no preamble):
[{"text":"...","optionA":"...","optionB":"...","optionC":"...","optionD":"...","correctOption":"A","conceptTag":"${conceptTag}","topicArea":"${topicArea}","subject":"${subject}","difficulty":8,"difficultyLabel":"TRAP","explanationCorrect":"...","explanationA":"...","explanationB":"...","explanationC":"...","explanationD":"...","isFallback":false,"questionType":"AI_HARDER"}]`)
    return JSON.parse(stripJsonFences(raw)) as ExtractedQuestion[]
  } catch (err) {
    console.error("generateHarderQuestions error:", err)
    return null
  }
}

export async function generateFallbackQuestions(
  conceptTag: string,
  topicArea: string,
  subject: string
): Promise<ExtractedQuestion[] | null> {
  try {
    const raw = await generate(`Generate 2 FOUNDATION-level questions for concept "${conceptTag}" in ${subject}.
Return ONLY valid JSON array (no markdown, no preamble):
[{"text":"...","optionA":"...","optionB":"...","optionC":"...","optionD":"...","correctOption":"A","conceptTag":"${conceptTag}","topicArea":"${topicArea}","subject":"${subject}","difficulty":2,"difficultyLabel":"FOUNDATION","explanationCorrect":"...","explanationA":"...","explanationB":"...","explanationC":"...","explanationD":"...","isFallback":true,"questionType":"AI_GENERATED"}]`)
    return JSON.parse(stripJsonFences(raw)) as ExtractedQuestion[]
  } catch (err) {
    console.error("generateFallbackQuestions error:", err)
    return null
  }
}

export async function generateFillGapQuestion(
  conceptTag: string,
  topicArea: string,
  subject: string,
  difficulty: number
): Promise<ExtractedQuestion | null> {
  try {
    const diffLabel = difficulty <= 3 ? "FOUNDATION" : difficulty <= 5 ? "MODERATE" : difficulty <= 7 ? "TRAP" : "ELITE"
    const raw = await generate(`Generate 1 GPAT MCQ for concept "${conceptTag}", subject ${subject}, difficulty ${difficulty}/10.
Return ONLY a single valid JSON object (no markdown, no preamble):
{"text":"...","optionA":"...","optionB":"...","optionC":"...","optionD":"...","correctOption":"A","conceptTag":"${conceptTag}","topicArea":"${topicArea}","subject":"${subject}","difficulty":${difficulty},"difficultyLabel":"${diffLabel}","explanationCorrect":"...","explanationA":"...","explanationB":"...","explanationC":"...","explanationD":"...","isFallback":false,"questionType":"AI_GENERATED"}`, 1500)
    return JSON.parse(stripJsonFences(raw)) as ExtractedQuestion
  } catch (err) {
    console.error("generateFillGapQuestion error:", err)
    return null
  }
}

export async function generatePrescriptionLesson(params: {
  conceptTag: string
  subject: string
  topicArea: string
  wrongOption: string
  correctOption: string
  wrongOptionText: string
  correctOptionText: string
  questionText: string
  fallbackResult: "PASSED" | "FAILED"
  failCount: number
  masteryScore: number
}): Promise<PrescriptionLesson | null> {
  try {
    const raw = await generate(`You are an expert GPAT tutor AI.
STUDENT FAILURE REPORT:
- Question: ${params.questionText}
- Wrong answer: Option ${params.wrongOption} - "${params.wrongOptionText}"
- Correct answer: Option ${params.correctOption} - "${params.correctOptionText}"
- Concept: ${params.conceptTag} (Subject: ${params.subject})
- Times failed: ${params.failCount}, Mastery: ${params.masteryScore}/100
Return ONLY this exact JSON (no markdown):
{"title":"...","whyYouFailed":"...","coreConcept":"...","keyPoints":["..."],"memoryAid":"...","practiceQ":{"question":"...","optionA":"...","optionB":"...","optionC":"...","optionD":"...","correct":"A","explanation":"..."},"commonMistakes":"...","examTip":"..."}`)
    return JSON.parse(stripJsonFences(raw)) as PrescriptionLesson
  } catch (err) {
    console.error("generatePrescriptionLesson error:", err)
    return null
  }
}

export async function generateCurrentAffairs(): Promise<CurrentAffairsItem | null> {
  try {
    const raw = await generate(`You are a pharmaceutical news editor for Indian pharmacy students preparing for GPAT.
Generate one current affairs item relevant to pharmacy students for today.
Return ONLY this exact JSON (no markdown):
{"title":"...","category":"DRUG_APPROVAL","summary":"...","fullContent":"...","examRelevance":"...","quizQuestion":{"question":"...","optionA":"...","optionB":"...","optionC":"...","optionD":"...","correctOption":"A","explanation":"..."}}`)
    return JSON.parse(stripJsonFences(raw)) as CurrentAffairsItem
  } catch (err) {
    console.error("generateCurrentAffairs error:", err)
    return null
  }
}
