import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { redirect } from "next/navigation"

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await getServerSession(authOptions)
  if (!session || !["INSTITUTE_ADMIN", "BATCH_MANAGER"].includes(session.user.role)) redirect("/login")
  return <>{children}</>
}
