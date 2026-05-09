import { DefaultSession } from "next-auth"

declare module "next-auth" {
  interface Session {
    user: {
      id: string
      role: string
      studentId: string
      instituteId: string | null
      sessionToken: string
      forcePasswordChange: boolean
      instituteSlug: string | null
      institutePrimaryColor: string
    } & DefaultSession["user"]
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id: string
    role: string
    studentId: string
    instituteId: string | null
    sessionToken: string
    forcePasswordChange: boolean
    instituteSlug: string | null
    institutePrimaryColor: string
  }
}
