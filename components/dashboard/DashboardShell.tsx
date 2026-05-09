"use client"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { signOut } from "next-auth/react"
import { useSession } from "next-auth/react"

const NAV = [
  { href: "/dashboard", label: "Dashboard", icon: "🏠", exact: true },
  { href: "/dashboard/students", label: "Students", icon: "🎓" },
  { href: "/dashboard/batches", label: "Batches", icon: "👥" },
  { href: "/dashboard/analytics", label: "Analytics", icon: "📊" },
]

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const { data: session } = useSession()
  const pathname = usePathname()
  const router = useRouter()
  const brandColor = session?.user?.institutePrimaryColor || "#6366f1"

  async function handleLogout() {
    await signOut({ redirect: false })
    router.push("/login")
  }

  return (
    <div className="flex min-h-screen" style={{ "--brand": brandColor } as React.CSSProperties}>
      <style>{`:root { --brand: ${brandColor}; }`}</style>
      {/* Sidebar */}
      <aside className="w-56 flex flex-col shrink-0" style={{ background: brandColor }}>
        <div className="p-4 border-b" style={{ borderColor: "rgba(255,255,255,0.15)" }}>
          <div className="text-sm font-bold text-white truncate">{session?.user?.name?.split(" ").slice(0, 2).join(" ")}</div>
          <div className="text-xs mt-0.5" style={{ color: "rgba(255,255,255,0.6)" }}>Institute Admin</div>
        </div>
        <nav className="flex-1 p-2 space-y-0.5">
          {NAV.map(item => {
            const active = item.exact ? pathname === item.href : pathname.startsWith(item.href)
            return (
              <Link key={item.href} href={item.href}
                className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-all"
                style={{ background: active ? "rgba(255,255,255,0.2)" : "transparent", color: active ? "#fff" : "rgba(255,255,255,0.65)" }}
              >
                <span>{item.icon}</span>{item.label}
              </Link>
            )
          })}
        </nav>
        <div className="p-3" style={{ borderTop: "0.5px solid rgba(255,255,255,0.15)" }}>
          <button onClick={handleLogout}
            className="w-full text-left px-3 py-2 text-xs rounded-lg transition-colors"
            style={{ color: "rgba(255,255,255,0.6)" }}
          >
            🚪 Sign Out
          </button>
        </div>
      </aside>
      <main className="flex-1 overflow-auto bg-slate-50 dark:bg-slate-950">{children}</main>
    </div>
  )
}
