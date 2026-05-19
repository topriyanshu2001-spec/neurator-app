"use client"
import { useState, useCallback } from "react"
import { useDropzone } from "react-dropzone"
import toast from "react-hot-toast"
import { AdminShell } from "@/components/admin/AdminShell"
import { GPAT_SUBJECTS } from "@/lib/constants"

export default function PDFUploadPage() {
  const [files, setFiles] = useState<File[]>([])
  const [year, setYear] = useState("2023")
  const [subject, setSubject] = useState("Pharmaceutical Chemistry")
  const [stage, setStage] = useState<string | null>(null)
  const [result, setResult] = useState<{ successCount: number; filesProcessed: number } | null>(null)

  const onDrop = useCallback((f: File[]) => setFiles(f), [])
  const { getRootProps, getInputProps, isDragActive } = useDropzone({ onDrop, accept: { "application/pdf": [".pdf"] }, multiple: true })

  async function extractTextFromPDF(file: File): Promise<string> {
    const arrayBuffer = await file.arrayBuffer()
    const uint8Array = new Uint8Array(arrayBuffer)
    const { getDocument, GlobalWorkerOptions } = await import("pdfjs-dist/legacy/build/pdf.mjs" as any)
    GlobalWorkerOptions.workerSrc = false
    const pdf = await getDocument({ data: uint8Array, useWorkerFetch: false, isEvalSupported: false, useSystemFonts: true }).promise
    let text = ""
    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i)
      const content = await page.getTextContent()
      text += content.items.map((item: any) => item.str).join(" ") + "\n"
    }
    return text
  }

  async function callGemini(text: string, chunkNum: number, totalChunks: number): Promise<any[]> {
    const key = process.env.NEXT_PUBLIC_GEMINI_API_KEY
    const res = await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-3.1-flash-lite:generateContent?key=" + key, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: "Extract ALL MCQs from this GPAT past paper section. Return ONLY valid JSON array, no markdown: [{\"text\":\"question\",\"optionA\":\"a\",\"optionB\":\"b\",\"optionC\":\"c\",\"optionD\":\"d\",\"correctOption\":\"A\",\"conceptTag\":\"topic\",\"topicArea\":\"area\",\"difficulty\":5,\"difficultyLabel\":\"MODERATE\",\"explanationCorrect\":\"why\",\"explanationA\":\"a\",\"explanationB\":\"b\",\"explanationC\":\"c\",\"explanationD\":\"d\"}]\n\nText:\n" + text }] }]
      })
    })
    const data = await res.json()
    const raw = data.candidates?.[0]?.content?.parts?.[0]?.text || "[]"
    try { return JSON.parse(raw.replace(/```json|```/g, "").trim()) } catch { return [] }
  }

  async function handleUpload() {
    if (!files.length) return toast.error("Select PDF files first")
    let totalSaved = 0

    for (const file of files) {
      try {
        setStage("Reading " + file.name + "...")
        let text = ""
        try {
          text = await extractTextFromPDF(file)
        } catch (e) {
          toast.error("Could not read " + file.name + " - try a text-based PDF")
          continue
        }

        if (!text.trim() || text.trim().length < 100) {
          toast.error(file.name + " appears to be scanned/image PDF - cannot read")
          continue
        }

        const chunkSize = 8000
        const chunks: string[] = []
        for (let i = 0; i < text.length; i += chunkSize) {
          chunks.push(text.slice(i, i + chunkSize))
        }

        let fileQuestions: any[] = []
        for (let i = 0; i < chunks.length; i++) {
          setStage("AI extracting from " + file.name + " part " + (i+1) + "/" + chunks.length + "...")
          const qs = await callGemini(chunks[i], i+1, chunks.length)
          fileQuestions = [...fileQuestions, ...qs]
        }

        if (!fileQuestions.length) { toast.error("No questions found in " + file.name); continue }

        setStage("Saving " + fileQuestions.length + " questions from " + file.name + "...")
        const res = await fetch("/api/admin/upload-pdf", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ questions: fileQuestions, year: parseInt(year), subject })
        })
        const data = await res.json()
        totalSaved += data.successCount || 0
        toast.success(file.name + ": " + (data.successCount || 0) + " questions saved!")
      } catch (err) {
        toast.error("Failed: " + file.name)
      }
    }
    setStage(null)
    setResult({ successCount: totalSaved, filesProcessed: files.length })
  }

  return (
    <AdminShell>
      <div className="p-8 max-w-2xl">
        <h1 className="text-2xl font-bold mb-2">Upload Past Paper PDF</h1>
        <p className="text-slate-500 text-sm mb-6">AI extracts all MCQs in chunks - works with any size PDF</p>
        <div {...getRootProps()} className={"border-2 border-dashed rounded-xl p-12 text-center cursor-pointer mb-5 " + (isDragActive ? "border-indigo-500 bg-indigo-50" : "border-slate-300 hover:border-indigo-400")}>
          <input {...getInputProps()} />
          <div className="text-4xl mb-3">PDF</div>
          {files.length === 0 ? <p className="font-semibold">Drop GPAT past paper PDFs here</p> : <div>{files.map(f => <p key={f.name} className="text-sm font-medium">{f.name} ({(f.size/1024).toFixed(0)}KB)</p>)}</div>}
          <p className="text-sm text-slate-400 mt-2">Multiple files supported - processes in chunks automatically</p>
        </div>
        <div className="grid grid-cols-2 gap-4 mb-5">
          <div>
            <label className="block text-sm font-medium mb-1">Year</label>
            <select value={year} onChange={e => setYear(e.target.value)} className="w-full border border-slate-200 rounded-lg px-3 py-2.5 text-sm">
              {[2010,2011,2012,2013,2014,2015,2016,2017,2018,2019,2020,2021,2022,2023,2024,2025,2026].map(y => <option key={y} value={y}>{y}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Subject</label>
            <select value={subject} onChange={e => setSubject(e.target.value)} className="w-full border border-slate-200 rounded-lg px-3 py-2.5 text-sm">
              {GPAT_SUBJECTS.map(s => <option key={s.id} value={s.name}>{s.name}</option>)}
            </select>
          </div>
        </div>
        {stage && <div className="bg-indigo-50 border border-indigo-200 rounded-xl p-4 mb-4 flex items-center gap-3"><div className="w-5 h-5 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" /><p className="text-sm text-indigo-800">{stage}</p></div>}
        {!stage && !result && <button onClick={handleUpload} className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-3 rounded-xl font-semibold text-sm">Upload and Extract Questions</button>}
        {result && <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-5"><div className="text-lg font-bold text-emerald-800 mb-1">Done!</div><div className="text-sm text-emerald-700">{result.successCount} questions saved from {result.filesProcessed} files</div><div className="flex gap-2 mt-4"><button onClick={() => { setResult(null); setFiles([]) }} className="px-4 py-2 bg-emerald-600 text-white rounded-lg text-sm">Upload More</button><a href="/admin/question-bank/analysis" className="px-4 py-2 border border-emerald-300 rounded-lg text-sm">View Analysis</a></div></div>}
      </div>
    </AdminShell>
  )
}