import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { redirect } from "next/navigation"

export default async function Home() {
  const session = await getServerSession(authOptions)

  if (!session) redirect("/login")

  const role = session.user.role
  if (role === "SUPER_ADMIN") redirect("/admin")
  if (role === "INSTITUTE_ADMIN" || role === "BATCH_MANAGER") redirect("/dashboard")
  if (role === "STUDENT") redirect("/learn")

  redirect("/login")
}
