import { NextResponse } from "next/server";

function hintedRole(token) {
  try {
    const payload = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    const data = JSON.parse(atob(payload));
    return data.role || data.user?.role || null;
  } catch {
    return null;
  }
}

export function middleware(request) {
  const { pathname } = request.nextUrl;
  const protectedArea = pathname.startsWith("/student") || pathname.startsWith("/recruiter") || pathname.startsWith("/admin");
  if (!protectedArea) return NextResponse.next();

  const role = hintedRole(request.cookies.get("accessToken")?.value || "");
  const expected = pathname.startsWith("/admin") ? "admin" : pathname.startsWith("/recruiter") ? "recruiter" : "student";
  if (!role) {
    const url = new URL("/login", request.url);
    url.searchParams.set("next", pathname);
    return NextResponse.redirect(url);
  }
  if (role !== expected) return NextResponse.redirect(new URL(role === "admin" ? "/admin" : role === "recruiter" ? "/recruiter/jobs" : "/student/jobs", request.url));
  return NextResponse.next();
}

export const config = {
  matcher: ["/student/:path*", "/recruiter/:path*", "/admin/:path*"],
};
