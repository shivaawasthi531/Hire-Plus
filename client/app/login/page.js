"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ErrorMessage } from "../../components/Feedback";
import { useAuth } from "../../context/AuthContext";
import { getErrorMessage } from "../../lib/api";
import { roleHome } from "../../lib/helpers";

export default function LoginPage() {
  const { login } = useAuth();
  const router = useRouter();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [registered, setRegistered] = useState(false);

  useEffect(() => {
    setRegistered(new URLSearchParams(window.location.search).get("registered") === "1");
  }, []);

  async function submit(event) {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      const user = await login(form);
      const requested = new URLSearchParams(window.location.search).get("next");
      let destination = roleHome(user?.role);
      if (requested) {
        try {
          const target = new URL(requested, window.location.origin);
          if (target.origin === window.location.origin) destination = `${target.pathname}${target.search}${target.hash}`;
        } catch { /* Keep the role-based destination for invalid redirects. */ }
      }
      router.replace(destination);
      router.refresh();
    } catch (err) {
      const message = getErrorMessage(err);
      setError(/approv|pending/i.test(message) ? "Your recruiter account is awaiting approval. You’ll be able to sign in once an administrator approves it." : message);
    } finally { setBusy(false); }
  }

  return <section className="container-page grid min-h-[calc(100vh-150px)] items-center py-12 md:grid-cols-2 md:gap-16"><div className="hidden md:block"><p className="text-sm font-bold uppercase tracking-widest text-brand">Welcome back</p><h1 className="mt-4 text-5xl font-extrabold leading-tight">Your next opportunity is waiting.</h1><p className="mt-5 max-w-md leading-7 text-muted">Sign in to pick up where you left off and keep your career moving forward.</p></div><div className="card mx-auto w-full max-w-md p-7 sm:p-9"><h2 className="text-2xl font-extrabold">Log in to Placement Portal</h2><p className="mt-2 text-sm text-muted">Enter your details to continue.</p>{registered && <p role="status" className="mt-4 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-800">Account created. Sign in to continue.</p>}<form onSubmit={submit} className="mt-7 space-y-5"><ErrorMessage>{error}</ErrorMessage><label className="label">Email<input className="field" type="email" autoComplete="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="you@example.com" /></label><label className="label">Password<input className="field" type="password" autoComplete="current-password" minLength="8" required value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="Your password" /></label><button className="btn-primary w-full" disabled={busy}>{busy ? "Signing in…" : "Sign in"}</button></form><p className="mt-6 text-center text-sm text-muted">New to Placement Portal? <Link href="/register" className="font-bold text-brand">Create an account</Link></p></div></section>;
}
