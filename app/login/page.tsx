"use client"
import { useState } from "react"
import { signIn } from "next-auth/react"
import { useRouter } from "next/navigation"
import toast from "react-hot-toast"

type LoginMode = "student" | "institute" | "superadmin"

const MODE_CONFIG = {
  student: { label: "Student", color: "from-indigo-600 to-violet-600", accent: "bg-indigo-600 hover:bg-indigo-700", ring: "focus:ring-indigo-500", placeholder: "student@institute.com", passwordPlaceholder: "Student@1234", hint: "Use credentials provided by your institute" },
  institute: { label: "Institute Admin", color: "from-emerald-600 to-teal-600", accent: "bg-emerald-600 hover:bg-emerald-700", ring: "focus:ring-emerald-500", placeholder: "admin@institute.com", passwordPlaceholder: "Institute@1234", hint: "Manage students, batches, and analytics" },
  superadmin: { label: "Super Admin", color: "from-rose-600 to-pink-600", accent: "bg-rose-600 hover:bg-rose-700", ring: "focus:ring-rose-500", placeholder: "admin@neurator.com", passwordPlaceholder: "Admin@1234", hint: "Platform-wide management and question bank" },
}

const DEMO_CREDENTIALS = {
  student: { email: "test@neurator.com", password: "Test@1234" },
  institute: { email: "admin@neurator.com", password: "Admin@1234" },
  superadmin: { email: "topriyanshu2001@gmail.com", password: "password" },
}

export default function LoginPage() {
  const router = useRouter()
  const [mode, setMode] = useState<LoginMode>("student")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const config = MODE_CONFIG[mode]

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault()
    if (!email || !password) return toast.error("Please enter email and password")
    setLoading(true)
    try {
      const deviceInfo = typeof window !== "undefined" ? btoa(`${navigator.userAgent}|${screen.width}x${screen.height}`) : ""
      const result = await signIn("credentials", { email: email.trim().toLowerCase(), password, isSuperAdmin: mode === "superadmin" ? "true" : "false", deviceInfo, redirect: false })
      if (result?.error) { toast.error("Invalid email or password."); return }
      toast.success("Welcome back! Redirecting...")
      if (mode === "superadmin") window.location.href = "/admin"
      else if (mode === "institute") window.location.href = "/dashboard"
      else window.location.href = "/learn"
    } catch { toast.error("Something went wrong. Please try again.") }
    finally { setLoading(false) }
  }

  function fillDemo() {
    const creds = DEMO_CREDENTIALS[mode]
    setEmail(creds.email)
    setPassword(creds.password)
    toast.success("Demo credentials filled!")
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center p-4">
      <div className="relative w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-3 mb-3">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center text-white font-bold text-xl shadow-lg">N</div>
            <div className="text-left">
              <h1 className="text-2xl font-bold text-white">NeuraTutor</h1>
              <p className="text-xs text-slate-400">AI-Powered GPAT Preparation</p>
            </div>
          </div>
        </div>
        <div className="flex bg-slate-800/60 rounded-2xl p-1.5 mb-6 border border-slate-700/50">
          {(["student", "institute", "superadmin"] as LoginMode[]).map((m) => (
            <button key={m} onClick={() => { setMode(m); setEmail(""); setPassword("") }}
              className={"flex-1 py-2.5 px-2 rounded-xl text-xs font-semibold transition-all duration-200 " + (mode === m ? "bg-gradient-to-r " + MODE_CONFIG[m].color + " text-white shadow-lg" : "text-slate-400 hover:text-slate-200")}>
              {m === "student" ? "Student" : m === "institute" ? "Institute Admin" : "Super Admin"}
            </button>
          ))}
        </div>
        <div className="bg-slate-800/70 border border-slate-700/50 rounded-3xl p-8 shadow-2xl">
          <div className="mb-6">
            <h2 className="text-xl font-bold text-white mb-1">Sign in as {config.label}</h2>
            <p className="text-slate-400 text-sm">{config.hint}</p>
          </div>
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">Email Address</label>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder={config.placeholder}
                className={"w-full bg-slate-700/60 border border-slate-600 rounded-xl px-4 py-3 text-white placeholder-slate-500 text-sm focus:outline-none focus:ring-2 " + config.ring + " focus:border-transparent"} required />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">Password</label>
              <div className="relative">
                <input type={showPassword ? "text" : "password"} value={password} onChange={(e) => setPassword(e.target.value)} placeholder={config.passwordPlaceholder}
                  className={"w-full bg-slate-700/60 border border-slate-600 rounded-xl px-4 py-3 pr-12 text-white placeholder-slate-500 text-sm focus:outline-none focus:ring-2 " + config.ring + " focus:border-transparent"} required />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200 text-sm">
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>
            <button type="submit" disabled={loading}
              className={"w-full " + config.accent + " text-white font-semibold py-3 px-6 rounded-xl transition-all disabled:opacity-60 shadow-lg text-sm mt-2"}>
              {loading ? "Signing in..." : "Sign In as " + config.label}
            </button>
          </form>
          <div className="mt-5 pt-5 border-t border-slate-700">
            <button onClick={fillDemo} className="w-full py-2.5 px-4 rounded-xl border border-slate-600 text-slate-300 text-sm font-medium hover:bg-slate-700/50 transition-all">
              Fill Demo Credentials
            </button>
            <div className="mt-3 bg-slate-900/60 rounded-xl p-3 text-xs text-slate-400 space-y-1">
              <div className="font-semibold text-slate-300 mb-1.5">Demo Accounts:</div>
              <div className="flex justify-between"><span>Student:</span><span className="font-mono">test@neurator.com</span></div>
              <div className="flex justify-between"><span>Password:</span><span className="font-mono">Test@1234</span></div>
              <div className="border-t border-slate-700 my-1.5" />
              <div className="flex justify-between"><span>Institute:</span><span className="font-mono">admin@neurator.com</span></div>
              <div className="flex justify-between"><span>Password:</span><span className="font-mono">Admin@1234</span></div>
              <div className="border-t border-slate-700 my-1.5" />
              <div className="flex justify-between"><span>Super Admin:</span><span className="font-mono">topriyanshu2001@gmail.com</span></div>
              <div className="flex justify-between"><span>Password:</span><span className="font-mono">password</span></div>
            </div>
          </div>
        </div>
        <p className="text-center text-slate-500 text-xs mt-6">NeuraTutor 2025 - Adaptive AI Learning for GPAT</p>
      </div>
    </div>
  )
}