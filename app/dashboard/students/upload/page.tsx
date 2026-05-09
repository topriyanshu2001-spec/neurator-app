"use client"
import { useState, useEffect } from "react"
import { useCallback } from "react"
import { useDropzone } from "react-dropzone"
import toast from "react-hot-toast"
import { DashboardShell } from "@/components/dashboard/DashboardShell"

export default function BulkUploadPage() {
  const [file, setFile] = useState<File | null>(null)
  const [batchId, setBatchId] = useState("")
  const [batches, setBatches] = useState<{ id: string; name: string }[]>([])
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<{
    success: { name: string; email: string; studentId: string; tempPassword: string }[]
    errors: { row: number; reason: string }[]
    downloadableCSV: string
  } | null>(null)

  useEffect(() => {
    fetch("/api/dashboard/batches").then(r => r.json()).then(setBatches).catch(() => {})
  }, [])

  const onDrop = useCallback((files: File[]) => {
    if (files[0]) setFile(files[0])
  }, [])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop, accept: { "text/csv": [".csv"] }, multiple: false,
  })

  async function handleUpload() {
    if (!file) return toast.error("Please select a CSV file")
    setLoading(true)
    const fd = new FormData()
    fd.append("file", file)
    if (batchId) fd.append("batchId", batchId)
    const res = await fetch("/api/dashboard/students/bulk-upload", { method: "POST", body: fd })
    const data = await res.json()
    if (!res.ok) { toast.error(data.error || "Upload failed"); setLoading(false); return }
    setResult(data)
    toast.success(`${data.success.length} students created!`)
    setLoading(false)
  }

  function downloadCSV() {
    if (!result) return
    const blob = new Blob([result.downloadableCSV], { type: "text/csv" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url; a.download = "student_credentials.csv"; a.click()
  }

  return (
    <DashboardShell>
      <div className="p-8 max-w-2xl">
        <h1 className="text-2xl font-bold mb-2">Bulk Student Upload</h1>
        <p className="text-slate-500 text-sm mb-6">Upload a CSV with columns: Name, Email, Phone (optional)</p>

        {!result ? (
          <div className="space-y-4">
            <div {...getRootProps()} className={`border-2 border-dashed rounded-xl p-10 text-center cursor-pointer transition-colors ${isDragActive ? "border-indigo-500 bg-indigo-50" : "border-slate-300 hover:border-indigo-400"}`}>
              <input {...getInputProps()} />
              <div className="text-4xl mb-3">📄</div>
              <p className="font-medium">{file ? file.name : "Drop CSV file here"}</p>
              <p className="text-sm text-slate-400 mt-1">{file ? `${(file.size / 1024).toFixed(1)} KB · Ready` : "or click to browse"}</p>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1.5">Assign to Batch (optional)</label>
              <select value={batchId} onChange={e => setBatchId(e.target.value)}
                className="w-full border border-slate-200 rounded-lg px-3 py-2.5 text-sm bg-white dark:bg-slate-800">
                <option value="">No batch</option>
                {batches.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
              </select>
            </div>

            <div className="bg-slate-50 rounded-lg p-3 text-xs text-slate-500">
              <div className="font-medium mb-1">Required CSV format:</div>
              <code className="font-mono">Name,Email,Phone{"\n"}Priya Sharma,priya@email.com,9876543210</code>
            </div>

            <button onClick={handleUpload} disabled={loading || !file}
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-3 rounded-xl font-semibold disabled:opacity-50">
              {loading ? "Processing..." : "⬆️ Upload & Create Students"}
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4">
              <div className="font-semibold text-emerald-800 mb-1">✅ {result.success.length} students created</div>
              {result.errors.length > 0 && <div className="text-amber-700 text-sm">⚠️ {result.errors.length} rows had errors</div>}
            </div>

            {result.errors.length > 0 && (
              <div className="bg-rose-50 border border-rose-200 rounded-xl p-4">
                <div className="font-semibold text-rose-800 mb-2">Errors:</div>
                {result.errors.map((e, i) => (
                  <div key={i} className="text-sm text-rose-700">Row {e.row}: {e.reason}</div>
                ))}
              </div>
            )}

            <button onClick={downloadCSV}
              className="w-full bg-emerald-600 hover:bg-emerald-700 text-white py-3 rounded-xl font-semibold">
              ⬇️ Download Credentials CSV
            </button>
            <button onClick={() => { setResult(null); setFile(null) }}
              className="w-full border border-slate-200 py-3 rounded-xl font-medium text-sm">
              Upload Another File
            </button>
          </div>
        )}
      </div>
    </DashboardShell>
  )
}
