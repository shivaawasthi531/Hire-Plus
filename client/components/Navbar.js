"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { user, logout, loading } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const navLinks = user
    ? user.role === "admin"
      ? [["Dashboard", "/admin"], ["Recruiters", "/admin/recruiters"], ["Jobs", "/admin/jobs"]]
      : user.role === "recruiter"
        ? [["My jobs", "/recruiter/jobs"], ["Post a job", "/recruiter/jobs/create"]]
        : [["Find jobs", "/student/jobs"], ["Applications", "/student/applications"], ["Profile", "/student/profile"]]
    : [["Jobs", "/student/jobs"]];

  const signOut = async () => {
    await logout();
    router.push("/");
  };

  return (
    <header className="sticky top-0 z-30 border-b border-slate-100 bg-white/95 backdrop-blur">
      <div className="container-page flex h-[72px] items-center justify-between">
        <Link href="/" className="flex items-center gap-2 font-extrabold tracking-tight text-ink">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-brand text-white">P</span>
          <span>Pathway<span className="text-brand">.</span></span>
        </Link>
        <button className="rounded-lg border border-slate-200 px-3 py-2 text-sm md:hidden" onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle navigation">
          {menuOpen ? "Close" : "Menu"}
        </button>
        <nav className={`${menuOpen ? "absolute left-0 right-0 top-[72px] flex flex-col border-b bg-white p-5 shadow-card" : "hidden"} gap-6 md:static md:flex md:flex-row md:items-center md:border-0 md:bg-transparent md:p-0 md:shadow-none`}>
          {navLinks.map(([label, href]) => (
            <Link key={href} href={href} onClick={() => setMenuOpen(false)} className={`text-sm font-semibold ${pathname === href ? "text-brand" : "text-slate-600 hover:text-ink"}`}>{label}</Link>
          ))}
          {loading ? <span className="text-sm text-muted">Loading…</span> : user ? (
            <div className="flex items-center gap-3 border-t border-slate-100 pt-4 md:border-0 md:pt-0">
              <span className="max-w-36 truncate text-sm font-medium text-ink">{user.name || user.companyName || user.email}</span>
              <button onClick={signOut} className="text-sm font-semibold text-slate-500 hover:text-ink">Sign out</button>
            </div>
          ) : (
            <div className="flex items-center gap-4 border-t border-slate-100 pt-4 md:border-0 md:pt-0">
              <Link href="/login" className="text-sm font-semibold text-ink">Log in</Link>
              <Link href="/register" className="btn-primary !px-4 !py-2">Get started</Link>
            </div>
          )}
        </nav>
      </div>
    </header>
  );
}
