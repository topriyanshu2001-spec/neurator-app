"use client"
import { useState } from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { signOut } from "next-auth/react"

const NAV = [
  { href: "/admin", label: "Dashboard", icon: "ðŸ ", exact: true },
  { href: "/admin/institutes", label: "Institutes", icon: "ðŸ«" },
  { href: "/admin/question-bank/upload", label: "PDF Upload", icon: "ðŸ“¤" },
  { href: "/admin/question-bank/analysis", label: "Analysis", icon: "ðŸ“Š" },
  { href: "/admin/question-bank/manage", label: "Questions", icon: "â“" },
  { href: "/admin/question-bank/generate", label: "AI Generate", icon: "ðŸ¤–" },
  { href: "/admin/current-affairs", label: "Current Affairs", icon: "ðŸ“°" },
  { href: "/admin/students", label: "Students", icon: "S", exact: false },
  { href: "/admin/admins", label: "Admins", icon: "ðŸ‘¥" },
]

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const router = useRouter()

  async function handleLogout() {
    await signOut({ redirect: false })
    router.push("/admin/login")
  }

  return (
    <div className="flex min-h-screen">
      {/* Sidebar */}
      <aside className="w-56 bg-slate-900 flex flex-col shrink-0">
        <div className="p-4 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center text-lg">ðŸ§ </div>
            <div>
              <div className="text-sm font-bold text-white">NeuraTutor</div>
              <div className="text-xs text-slate-500">Super Admin</div>
            </div>
          </div>
        </div>
        <nav className="flex-1 p-2 space-y-0.5">
          {NAV.map(item => {
            const active = item.exact ? pathname === item.href : pathname.startsWith(item.href)
            return (
              <Link key={item.href} href={item.href}
                className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-colors ${active ? "bg-indigo-600/20 text-indigo-400 font-medium" : "text-slate-400 hover:text-white hover:bg-slate-800"}`}
              >
                <span>{item.icon}</span>{item.label}
              </Link>
            )
          })}
        </nav>
        <div className="p-3 border-t border-slate-800">
          <button onClick={handleLogout}
            className="w-full text-left px-3 py-2 text-xs text-slate-500 hover:text-rose-400 rounded-lg hover:bg-slate-800 transition-colors"
          >
            ðŸšª Sign Out
          </button>
        </div>
      </aside>
      {/* Main */}
      <main className="flex-1 overflow-auto bg-slate-50 dark:bg-slate-950">
        {children}
      </main>
    </div>
  )
}

