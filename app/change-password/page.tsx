"use client"
import { useState } from "react"
import { signOut } from "next-auth/react"
import { useRouter } from "next/navigation"
import toast from "react-hot-toast"

export default function ChangePasswordPage() {
  const router = useRouter()
  const [newPw, setNewPw] = useState("")
  const [confirm, setConfirm] = useState("")
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (newPw !== confirm) { toast.error("Passwords don't match"); return }
    if (newPw.length < 8) { toast.error("Minimum 8 characters required"); return }
    if (!/\d/.test(newPw)) { toast.error("Password must include at least one number"); return }

    setLoading(true)
    const res = await fetch("/api/auth/change-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ newPassword: newPw }),
    })
    const data = await res.json()
    if (!res.ok) { toast.error(data.error || "Failed"); setLoading(false); return }

    toast.success("Password changed! Please sign in again.")
    await signOut({ redirect: false })
    router.push("/login")
    setLoading(false)
  }

  return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="text-4xl mb-3">🔐</div>
          <h1 className="text-xl font-bold text-white">Set Your Password</h1>
          <p className="text-slate-400 text-sm mt-1">You must change your password before continuing</p>
        </div>
        <div className="bg-slate-800 border border-slate-700 rounded-2xl p-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1">New Password</label>
              <input type="password" value={newPw} onChange={e => setNewPw(e.target.value)} required minLength={8}
                placeholder="Min 8 chars, include a number"
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2.5 text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1">Confirm Password</label>
              <input type="password" value={confirm} onChange={e => setConfirm(e.target.value)} required
                placeholder="Repeat new password"
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2.5 text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
            </div>
            <div className="text-xs text-slate-400 space-y-1">
              <div className={newPw.length >= 8 ? "text-emerald-400" : ""}>✓ At least 8 characters</div>
              <div className={/\d/.test(newPw) ? "text-emerald-400" : ""}>✓ At least one number</div>
              <div className={newPw === confirm && confirm.length > 0 ? "text-emerald-400" : ""}>✓ Passwords match</div>
            </div>
            <button type="submit" disabled={loading}
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2.5 rounded-lg text-sm disabled:opacity-60">
              {loading ? "Saving..." : "Set Password & Continue"}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
