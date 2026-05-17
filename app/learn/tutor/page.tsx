"use client"
import { useState, useRef } from "react"
import toast from "react-hot-toast"

interface Message { role: "user" | "ai"; text: string; image?: string }

export default function TutorPage() {
  const [messages, setMessages] = useState<Message[]>([{ role: "ai", text: "Hi! I am your GPAT AI Tutor. Ask me any pharmacy question or upload an image of your textbook/notes!" }])
  const [input, setInput] = useState("")
  const [loading, setLoading] = useState(false)
  const [image, setImage] = useState<string | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)

  async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      const base64 = (reader.result as string).split(",")[1]
      setImage(base64)
      toast.success("Image attached!")
    }
    reader.readAsDataURL(file)
  }

  async function sendMessage() {
    if (!input.trim() && !image) return
    const userMsg: Message = { role: "user", text: input || "Please analyze this image", image: image ? "data:image/jpeg;base64," + image : undefined }
    setMessages(prev => [...prev, userMsg])
    setInput("")
    setLoading(true)
    const imgToSend = image
    setImage(null)
    try {
      const res = await fetch("/api/student/tutor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: userMsg.text, image: imgToSend })
      })
      const data = await res.json()
      setMessages(prev => [...prev, { role: "ai", text: data.reply }])
    } catch { toast.error("Failed to get response") }
    setLoading(false)
  }

  return (
    <div className="flex flex-col h-screen max-w-2xl mx-auto p-4">
      <div className="mb-4">
        <h1 className="text-2xl font-bold">AI Tutor</h1>
        <p className="text-slate-500 text-sm">Ask any pharmacy question or upload image of your notes/textbook</p>
      </div>
      <div className="flex-1 overflow-y-auto space-y-4 mb-4">
        {messages.map((msg, i) => (
          <div key={i} className={"flex " + (msg.role === "user" ? "justify-end" : "justify-start")}>
            <div className={"max-w-xs lg:max-w-md px-4 py-3 rounded-2xl text-sm " + (msg.role === "user" ? "bg-indigo-600 text-white" : "bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-white")}>
              {msg.image && <img src={msg.image} alt="uploaded" className="w-full rounded-lg mb-2 max-h-48 object-cover" />}
              <p className="whitespace-pre-wrap">{msg.text}</p>
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex justify-start">
            <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-4 py-3 rounded-2xl">
              <div className="flex gap-1">
                <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce" style={{animationDelay:"0ms"}} />
                <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce" style={{animationDelay:"150ms"}} />
                <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce" style={{animationDelay:"300ms"}} />
              </div>
            </div>
          </div>
        )}
      </div>
      {image && (
        <div className="mb-2 flex items-center gap-2 text-sm text-indigo-600">
          <span>Image attached</span>
          <button onClick={() => setImage(null)} className="text-rose-500">Remove</button>
        </div>
      )}
      <div className="flex gap-2">
        <button onClick={() => fileRef.current?.click()} className="px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-xl text-sm hover:bg-slate-50 dark:hover:bg-slate-800">
          Image
        </button>
        <input ref={fileRef} type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
        <input value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => e.key === "Enter" && !e.shiftKey && sendMessage()}
          placeholder="Ask any pharmacy question..." className="flex-1 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white dark:bg-slate-800" />
        <button onClick={sendMessage} disabled={loading || (!input.trim() && !image)}
          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-medium disabled:opacity-50">
          Send
        </button>
      </div>
    </div>
  )
}