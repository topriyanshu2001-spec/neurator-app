import { type NextAuthOptions } from "next-auth"
import CredentialsProvider from "next-auth/providers/credentials"
import bcrypt from "bcryptjs"
import { prisma } from "./prisma"

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
        isSuperAdmin: { label: "Super Admin", type: "text" },
        deviceInfo: { label: "Device Info", type: "text" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null

        const sessionToken = crypto.randomUUID()

        // Super Admin login
        if (credentials.isSuperAdmin === "true") {
          const admin = await prisma.superAdmin.findUnique({
            where: { email: credentials.email },
          })
          if (!admin) return null
          const valid = await bcrypt.compare(credentials.password, admin.password)
          if (!valid) return null

          return {
            id: admin.id,
            name: "Super Admin",
            email: admin.email,
            role: "SUPER_ADMIN",
            studentId: "SA-001",
            instituteId: null,
            sessionToken,
            forcePasswordChange: false,
            instituteSlug: null,
            institutePrimaryColor: "#6366f1",
          }
        }

        // Regular user login
        const user = await prisma.user.findUnique({
          where: { email: credentials.email },
          include: { institute: true },
        })
        if (!user || !user.isActive) return null

        const valid = await bcrypt.compare(credentials.password, user.password)
        if (!valid) return null

        // Log device fingerprint
        const deviceInfo = credentials.deviceInfo || ""
        if (deviceInfo && !user.deviceFingerprint) {
          await prisma.user.update({
            where: { id: user.id },
            data: { deviceFingerprint: deviceInfo },
          })
        } else if (deviceInfo && user.deviceFingerprint && user.deviceFingerprint !== deviceInfo) {
          await prisma.loginAuditLog.create({
            data: {
              userId: user.id,
              deviceInfo,
              status: "NEW_DEVICE",
            },
          })
        }

        // Update session token
        await prisma.user.update({
          where: { id: user.id },
          data: {
            sessionToken,
            lastLoginAt: new Date(),
          },
        })

        await prisma.loginAuditLog.create({
          data: {
            userId: user.id,
            deviceInfo,
            status: "LOGIN_SUCCESS",
          },
        })

        return {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          studentId: user.studentId,
          instituteId: user.instituteId,
          sessionToken,
          forcePasswordChange: user.forcePasswordChange,
          instituteSlug: user.institute?.slug ?? null,
          institutePrimaryColor: user.institute?.primaryColor ?? "#6366f1",
        }
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id
        token.role = (user as Record<string, unknown>).role as string
        token.studentId = (user as Record<string, unknown>).studentId as string
        token.instituteId = (user as Record<string, unknown>).instituteId as string | null
        token.sessionToken = (user as Record<string, unknown>).sessionToken as string
        token.forcePasswordChange = (user as Record<string, unknown>).forcePasswordChange as boolean
        token.instituteSlug = (user as Record<string, unknown>).instituteSlug as string | null
        token.institutePrimaryColor = (user as Record<string, unknown>).institutePrimaryColor as string
      }
      return token
    },
    async session({ session, token }) {
      if (token) {
        session.user.id = token.id as string
        session.user.role = token.role as string
        session.user.studentId = token.studentId as string
        session.user.instituteId = token.instituteId as string | null
        session.user.sessionToken = token.sessionToken as string
        session.user.forcePasswordChange = token.forcePasswordChange as boolean
        session.user.instituteSlug = token.instituteSlug as string | null
        session.user.institutePrimaryColor = token.institutePrimaryColor as string
      }
      return session
    },
  },
  pages: {
    signIn: "/login",
    error: "/login",
  },
  session: {
    strategy: "jwt",
    maxAge: 24 * 60 * 60, // 24 hours
  },
  secret: process.env.NEXTAUTH_SECRET,
}
