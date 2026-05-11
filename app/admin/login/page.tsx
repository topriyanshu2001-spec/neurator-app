export const dynamic = 'force-dynamic'
"use client"
import { useState } from "react"
import { signIn } from "next-auth/react"
import { useRouter } from "next/navigation"
import toast from "react-hot-toast"

export default function AdminLoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    const result = await signIn("credentials", {
      email: email.trim().toLowerCase(),
      password,
      isSuperAdmin: "true",
      redirect: false,
    })
    if (result?.error) {
      toast.error("Invalid super admin credentials")
      setLoading(false)
      return
    }
    toast.success("Welcome, Super Admin!")
    setTimeout(() => { window.location.href = "/admin" }, 500)
    setLoading(false)
  }

  return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="text-4xl mb-3">🧠</div>
          <h1 className="text-2xl font-bold text-white">NeuraTutor</h1>
          <p className="text-slate-400 text-sm mt-1">Super Admin Portal</p>
        </div>
        <div className="bg-slate-800 border border-slate-700 rounded-2xl p-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1">Email</label>
              <input
                type="email" value={email} onChange={e => setEmail(e.target.value)} required
                placeholder="admin@neurator.com"
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2.5 text-white text-sm focus:outline-none focus:ring-2 focus:ring-rose-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1">Password</label>
              <input
                type="password" value={password} onChange={e => setPassword(e.target.value)} required
                placeholder="••••••••"
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2.5 text-white text-sm focus:outline-none focus:ring-2 focus:ring-rose-500"
              />
            </div>
            <button
              type="submit" disabled={loading}
              className="w-full bg-rose-600 hover:bg-rose-700 text-white font-semibold py-2.5 rounded-lg text-sm disabled:opacity-60"
            >
              {loading ? "Signing in..." : "Sign In as Super Admin"}
            </button>
          </form>
          <div className="mt-4 p-3 bg-slate-900 rounded-lg text-xs text-slate-400">
            <div className="font-medium text-slate-300 mb-1">Demo credentials:</div>
            <div>admin@neurator.com / Admin@1234</div>
          </div>
        </div>
      </div>
    </div>
  )
}


