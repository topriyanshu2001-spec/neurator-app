"use client"
import { useState, useCallback } from "react"
import { useDropzone } from "react-dropzone"
import toast from "react-hot-toast"
import { AdminShell } from "@/components/admin/AdminShell"
import { GPAT_SUBJECTS } from "@/lib/constants"

export default function BookNotesPage() {
  const [file, setFile] = useState<File | null>(null)
  const [subject, setSubject] = useState("Pharmaceutical Chemistry")
  const [stage, setStage] = useState<string | null>(null)
  const [notes, setNotes] = useState<{chapter: string; content: string}[]>([])
  const [progress, setProgress] = useState(0)

  const onDrop = useCallback((f: File[]) => { if (f[0]) setFile(f[0]) }, [])
  const { getRootProps, getInputProps } = useDropzone({ onDrop, accept: { "application/pdf": [".pdf"] }, multiple: false })

  async function generateNotes() {
    if (!file) return toast.error("Select a book PDF first")
    setNotes([])
    setProgress(0)

    try {
      setStage("Reading PDF...")
      const pdfjsLib = await import("pdfjs-dist")
      pdfjsLib.GlobalWorkerOptions.workerSrc = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js"
      const arrayBuffer = await file.arrayBuffer()
      const pdf = await pdfjsLib.getDocument({ data: new Uint8Array(arrayBuffer) }).promise
      const totalPages = pdf.numPages
      const chunkSize = 15
      const chunks: string[] = []

      for (let i = 1; i <= totalPages; i += chunkSize) {
        let chunkText = ""
        for (let j = i; j < Math.min(i + chunkSize, totalPages + 1); j++) {
          const page = await pdf.getPage(j)
          const content = await page.getTextContent()
          chunkText += content.items.map((item: any) => item.str).join(" ") + "\n"
        }
        chunks.push(chunkText)
      }

      const key = process.env.NEXT_PUBLIC_GEMINI_API_KEY
      const allNotes: {chapter: string; content: string}[] = []

      for (let i = 0; i < chunks.length; i++) {
        const pagesFrom = i * chunkSize + 1
        const pagesTo = Math.min((i + 1) * chunkSize, totalPages)
        setStage("AI generating notes for pages " + pagesFrom + " to " + pagesTo + " of " + totalPages + "...")
        setProgress(Math.round((i / chunks.length) * 100))

        const res = await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-3.1-flash-lite:generateContent?key=" + key, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: "You are a pharmacy teacher explaining to a student who finds it hard to understand. Read this textbook section and create simple, easy-to-understand study notes. Use simple language, real examples, memory tricks, and explain WHY things work. Make even a weak student understand completely. Subject: " + subject + "\n\nReturn ONLY JSON no markdown: {\"chapter\":\"topic name for this section\",\"content\":\"full notes here in simple plain text, no asterisks or hashtags, use numbered points and clear paragraphs\"}\n\nTextbook pages " + pagesFrom + "-" + pagesTo + ":\n" + chunks[i].slice(0, 12000) }] }]
          })
        })
        const data = await res.json()
        const raw = data.candidates?.[0]?.content?.parts?.[0]?.text || "{}"
        try {
          const parsed = JSON.parse(raw.replace(/```json|```/g, "").trim())
          if (parsed.content && parsed.content.length > 50) {
            allNotes.push(parsed)
            setNotes([...allNotes])
          }
        } catch { }
      }

      setStage(null)
      setProgress(100)
      toast.success("Notes generated for " + allNotes.length + " sections!")
    } catch (err) {
      setStage(null)
      toast.error("Failed to generate notes")
    }
  }

  function downloadNotes() {
    const text = notes.map(n => "=== " + n.chapter + " ===\n\n" + n.content).join("\n\n\n")
    const blob = new Blob([text], { type: "text/plain" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = subject.replace(/\s/g, "_") + "_Notes.txt"
    a.click()
  }

  return (
    <AdminShell>
      <div className="p-8 max-w-3xl">
        <h1 className="text-2xl font-bold mb-2">Book PDF to Student Notes</h1>
        <p className="text-slate-500 text-sm mb-6">Upload any pharmacy textbook. AI generates simple, easy-to-understand notes for students.</p>

        <div {...getRootProps()} className="border-2 border-dashed rounded-xl p-8 text-center cursor-pointer mb-5 border-slate-300 hover:border-indigo-400">
          <input {...getInputProps()} />
          {file ? <p className="font-semibold text-indigo-600">{file.name} ({(file.size / 1024 / 1024).toFixed(1)} MB)</p> : <p className="font-semibold">Drop textbook PDF here</p>}
          <p className="text-sm text-slate-400 mt-1">Works with large PDFs up to 800 pages</p>
        </div>

        <div className="mb-5">
          <label className="block text-sm font-medium mb-1">Subject</label>
          <select value={subject} onChange={e => setSubject(e.target.value)} className="w-full border border-slate-200 rounded-lg px-3 py-2.5 text-sm">
            {GPAT_SUBJECTS.map(s => <option key={s.id} value={s.name}>{s.name}</option>)}
          </select>
        </div>

        {stage && (
          <div className="bg-indigo-50 border border-indigo-200 rounded-xl p-4 mb-4">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-5 h-5 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin shrink-0" />
              <p className="text-sm text-indigo-800">{stage}</p>
            </div>
            <div className="w-full bg-indigo-100 rounded-full h-2">
              <div className="bg-indigo-600 h-2 rounded-full transition-all" style={{width: progress + "%"}} />
            </div>
            <p className="text-xs text-indigo-600 mt-1">{progress}% complete</p>
          </div>
        )}

        {!stage && !notes.length && (
          <button onClick={generateNotes} className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-3 rounded-xl font-semibold text-sm">
            Generate Student Notes
          </button>
        )}

        {notes.length > 0 && !stage && (
          <div className="mb-4 flex gap-3">
            <button onClick={downloadNotes} className="px-4 py-2 bg-emerald-600 text-white rounded-lg text-sm font-medium">Download All Notes</button>
            <button onClick={() => { setNotes([]); setFile(null) }} className="px-4 py-2 border border-slate-200 rounded-lg text-sm">New Book</button>
          </div>
        )}

        {notes.length > 0 && (
          <div className="space-y-4">
            {notes.map((n, i) => (
              <div key={i} className="bg-white border border-slate-200 rounded-xl p-5">
                <h3 className="font-bold text-indigo-700 mb-3">{n.chapter}</h3>
                <p className="text-sm text-slate-700 whitespace-pre-wrap leading-relaxed">{n.content}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </AdminShell>
  )
}