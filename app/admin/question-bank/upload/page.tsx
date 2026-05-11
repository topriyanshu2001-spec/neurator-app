export const dynamic = 'force-dynamic'
"use client"
import { useState, useCallback } from "react"
import { useDropzone } from "react-dropzone"
import toast from "react-hot-toast"
import { AdminShell } from "@/components/admin/AdminShell"
import { GPAT_SUBJECTS } from "@/lib/constants"

const STAGES = [
  "📄 Reading PDF...",
  "🔍 Preprocessing text...",
  "🤖 Asking AI to extract questions...",
  "💾 Saving to database...",
  "✅ Done!",
]

export default function PDFUploadPage() {
  const [file, setFile] = useState<File | null>(null)
  const [year, setYear] = useState("2023")
  const [subject, setSubject] = useState("PHARM_CHEM")
  const [stage, setStage] = useState<number | "done" | null>(null)
  const [result, setResult] = useState<{ successCount: number; skipCount: number; reviewCount: number } | null>(null)

  const onDrop = useCallback((files: File[]) => { if (files[0]) setFile(files[0]) }, [])
  const { getRootProps, getInputProps, isDragActive } = useDropzone({ onDrop, accept: { "application/pdf": [".pdf"] }, multiple: false })

  async function handleUpload() {
    if (!file) return toast.error("Please select a PDF file")
    const fd = new FormData()
    fd.append("file", file); fd.append("year", year); fd.append("subject", subject)

    setStage(0)
    await new Promise(r => setTimeout(r, 700))
    setStage(1)
    await new Promise(r => setTimeout(r, 700))
    setStage(2)

    const res = await fetch("/api/admin/upload-pdf", { method: "POST", body: fd })
    setStage(3)
    await new Promise(r => setTimeout(r, 500))

    const data = await res.json()
    setStage("done")

    if (!res.ok) { toast.error(data.error || "Upload failed"); setStage(null); return }
    setResult(data)
    toast.success(`${data.successCount} questions extracted!`)
  }

  return (
    <AdminShell>
      <div className="p-8 max-w-2xl">
        <h1 className="text-2xl font-bold mb-2">Upload Past Paper PDF</h1>
        <p className="text-slate-500 text-sm mb-6">AI will extract all MCQs automatically with explanations</p>

        <div {...getRootProps()} className={`border-2 border-dashed rounded-xl p-12 text-center cursor-pointer transition-colors mb-5 ${isDragActive ? "border-indigo-500 bg-indigo-50" : "border-slate-300 hover:border-indigo-400 hover:bg-slate-50"}`}>
          <input {...getInputProps()} />
          <div className="text-5xl mb-3">📄</div>
          <p className="font-semibold text-lg">{file ? file.name : "Drop GPAT past paper PDF here"}</p>
          <p className="text-sm text-slate-400 mt-1">{file ? `${(file.size / 1024).toFixed(0)} KB ready` : "or click to browse"}</p>
        </div>

        <div className="grid grid-cols-2 gap-4 mb-5">
          <div>
            <label className="block text-sm font-medium mb-1.5">Year</label>
            <select value={year} onChange={e => setYear(e.target.value)}
              className="w-full border border-slate-200 rounded-lg px-3 py-2.5 text-sm bg-white dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500">
              {[2015,2016,2017,2018,2019,2020,2021,2022,2023,2024].map(y => <option key={y} value={y}>{y}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5">Subject</label>
            <select value={subject} onChange={e => setSubject(e.target.value)}
              className="w-full border border-slate-200 rounded-lg px-3 py-2.5 text-sm bg-white dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500">
              {GPAT_SUBJECTS.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </div>
        </div>

        {stage === null && (
          <button onClick={handleUpload}
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-3 rounded-xl font-semibold text-sm">
            Upload & Extract Questions
          </button>
        )}

        {stage !== null && stage !== "done" && (
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 space-y-3">
            {STAGES.map((s, i) => (
              <div key={i} className={`flex items-center gap-3 text-sm ${i === stage ? "text-slate-900 font-medium" : i < (stage as number) ? "text-emerald-600" : "text-slate-400"}`}>
                {i < (stage as number) ? "✅" : i === stage ? <div className="w-4 h-4 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" /> : <div className="w-4 h-4" />}
                {s}
              </div>
            ))}
          </div>
        )}

        {stage === "done" && result && (
          <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-5">
            <div className="text-lg font-bold text-emerald-800 mb-2">Extraction Complete!</div>
            <div className="text-sm space-y-1">
              <div className="text-emerald-700">✅ {result.successCount} questions extracted and saved</div>
              {result.reviewCount > 0 && <div className="text-amber-600">⚠️ {result.reviewCount} questions need manual review</div>}
              {result.skipCount > 0 && <div className="text-slate-500">⏭️ {result.skipCount} chunks skipped (too short)</div>}
            </div>
            <div className="flex gap-2 mt-4">
              <button onClick={() => { setStage(null); setResult(null); setFile(null) }}
                className="px-4 py-2 bg-emerald-600 text-white rounded-lg text-sm font-medium">Upload Another</button>
              <a href="/admin/question-bank/manage" className="px-4 py-2 border border-emerald-300 rounded-lg text-sm">View Questions</a>
            </div>
          </div>
        )}
      </div>
    </AdminShell>
  )
}

