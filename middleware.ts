import { withAuth } from "next-auth/middleware"
import { NextResponse } from "next/server"

export default withAuth(
  function middleware(req) {
    const token = req.nextauth.token
    const path = req.nextUrl.pathname

    if (!token) {
      if (path.startsWith("/admin")) return NextResponse.redirect(new URL("/admin/login", req.url))
      if (path.startsWith("/dashboard")) return NextResponse.redirect(new URL("/login", req.url))
      if (path.startsWith("/learn")) return NextResponse.redirect(new URL("/login", req.url))
      return NextResponse.redirect(new URL("/login", req.url))
    }

    const role = token.role as string

    if (path.startsWith("/admin")) {
      if (role !== "SUPER_ADMIN") {
        return NextResponse.redirect(new URL("/admin/login", req.url))
      }
    }

    if (path.startsWith("/dashboard")) {
      if (role !== "INSTITUTE_ADMIN" && role !== "BATCH_MANAGER") {
        return NextResponse.redirect(new URL("/login", req.url))
      }
    }

    if (path.startsWith("/learn")) {
      if (role !== "STUDENT") {
        return NextResponse.redirect(new URL("/login", req.url))
      }
      const forceChange = token.forcePasswordChange as boolean
      if (forceChange && !path.startsWith("/change-password")) {
        return NextResponse.redirect(new URL("/change-password", req.url))
      }
    }

    return NextResponse.next()
  },
  {
    callbacks: {
      authorized: () => true,
    },
  }
)

export const config = {
  matcher: ["/admin/((?!login$).*)", "/dashboard/:path*", "/learn/:path*", "/change-password"],
}
