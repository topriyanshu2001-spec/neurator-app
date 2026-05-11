export const dynamic = 'force-dynamic'
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { redirect } from "next/navigation"
export default async function LearnLayout({ children }: { children: React.ReactNode }) {
  const session = await getServerSession(authOptions)
  if (!session || session.user.role !== "STUDENT") redirect("/login")
  if (session.user.forcePasswordChange) redirect("/change-password")
  return (
    <>
      <style>{`:root { --brand: ${session.user.institutePrimaryColor || "#6366f1"}; }`}</style>
      {children}
    </>
  )
}
