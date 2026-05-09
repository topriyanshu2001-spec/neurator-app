"use client"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { signOut, useSession } from "next-auth/react"

const NAV = [
  { href: "/learn", label: "Dashboard", icon: "🏠", exact: true },
  { href: "/learn/lectures", label: "Lecture Hall", icon: "📚" },
  { href: "/learn/current-affairs", label: "Current Affairs", icon: "📰" },
  { href: "/learn/profile", label: "Profile", icon: "👤" },
]

export function LearnShell({ children }: { children: React.ReactNode }) {
  const { data: session } = useSession()
  const pathname = usePathname()
  const router = useRouter()
  const brandColor = session?.user?.institutePrimaryColor || "#6366f1"

  async function handleLogout() {
    await signOut({ redirect: false })
    router.push("/login")
  }

  return (
    <div className="flex min-h-screen">
      <style>{`:root { --brand: ${brandColor}; }`}</style>
      <aside className="w-52 flex flex-col shrink-0" style={{ background: brandColor }}>
        <div className="p-4 border-b" style={{ borderColor: "rgba(255,255,255,0.15)" }}>
          <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center text-white font-bold text-lg mb-2">
            {session?.user?.name?.charAt(0) || "S"}
          </div>
          <div className="text-sm font-semibold text-white leading-tight">{session?.user?.name}</div>
          <div className="text-xs mt-0.5 font-mono" style={{ color: "rgba(255,255,255,0.6)" }}>{session?.user?.studentId}</div>
          <div className="text-xs mt-1 font-semibold" style={{ color: "rgba(255,255,255,0.9)" }}>🔥 {(session?.user as { currentStreak?: number })?.currentStreak ?? 0} day streak</div>
        </div>
        <nav className="flex-1 p-2 space-y-0.5">
          {NAV.map(item => {
            const active = item.exact ? pathname === item.href : pathname.startsWith(item.href)
            return (
              <Link key={item.href} href={item.href}
                className="flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm transition-all"
                style={{ background: active ? "rgba(255,255,255,0.2)" : "transparent", color: active ? "#fff" : "rgba(255,255,255,0.65)" }}>
                <span>{item.icon}</span>{item.label}
              </Link>
            )
          })}
        </nav>
        <div className="p-3" style={{ borderTop: "0.5px solid rgba(255,255,255,0.15)" }}>
          <button onClick={handleLogout} className="w-full text-left px-3 py-2 text-xs rounded-lg" style={{ color: "rgba(255,255,255,0.55)" }}>
            🚪 Sign Out
          </button>
        </div>
      </aside>
      <main className="flex-1 overflow-auto bg-slate-50 dark:bg-slate-950">{children}</main>
    </div>
  )
}
