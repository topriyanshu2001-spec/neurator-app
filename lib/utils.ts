import { Session } from "next-auth"

export function getInstituteFilter(session: Session) {
  if (!session.user.instituteId) return {}
  return { instituteId: session.user.instituteId }
}

export function requireRole(session: Session | null, ...roles: string[]): boolean {
  if (!session?.user?.role) return false
  return roles.includes(session.user.role)
}

export function getRedirectByRole(role: string): string {
  switch (role) {
    case "SUPER_ADMIN":
      return "/admin"
    case "INSTITUTE_ADMIN":
    case "BATCH_MANAGER":
      return "/dashboard"
    case "STUDENT":
      return "/learn"
    default:
      return "/login"
  }
}
