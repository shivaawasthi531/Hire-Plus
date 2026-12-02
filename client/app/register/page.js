"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ErrorMessage } from "../../components/Feedback";
import { useAuth } from "../../context/AuthContext";
import { getErrorMessage } from "../../lib/api";

export default function RegisterPage() {
  const { register } = useAuth();
  const router = useRouter();
  const [form, setForm] = useState({ name: "", email: "", password: "", role: "student", company: "" });
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(e) {
    e.preventDefault();
    setError(""); setMessage(""); setBusy(true);
    try {
      await register(form);
      if (form.role === "recruiter") {
        setMessage("Your recruiter account has been submitted for approval. Please sign in after an administrator approves it.");
      } else {
        router.replace("/login?registered=1");
      }
    } catch (err) { setError(getErrorMessage(err)); }
    finally { setBusy(false); }
  }
  return <section className="container-page flex min-h-[calc(100vh-150px)] items-center justify-center py-12"><div className="card w-full max-w-xl p-7 sm:p-9"><div className="text-center"><p className="text-xs font-bold uppercase tracking-widest text-brand">Get started</p><h1 className="mt-2 text-3xl font-extrabold">Create your account</h1><p className="mt-2 text-sm text-muted">Join a community moving careers forward.</p></div><form onSubmit={submit} className="mt-7 grid gap-5 sm:grid-cols-2"><ErrorMessage className="sm:col-span-2">{error}</ErrorMessage>{message && <div className="sm:col-span-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">{message}</div>}<label className="label sm:col-span-2">I’m joining as<select className="field" value={form.role} onChange={e => setForm({ ...form, role: e.target.value })}><option value="student">Student / candidate</option><option value="recruiter">Recruiter</option></select></label><label className="label">Full name<input className="field" required minLength="2" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Your name" /></label><label className="label">Email<input className="field" type="email" required value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} placeholder="you@example.com" /></label>{form.role === "recruiter" && <label className="label sm:col-span-2">Company name<input className="field" required value={form.company} onChange={e => setForm({ ...form, company: e.target.value })} placeholder="Your company" /></label>}<label className="label sm:col-span-2">Password<input className="field" type="password" required minLength="8" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} placeholder="At least 8 characters" /></label><button className="btn-primary sm:col-span-2" disabled={busy}>{busy ? "Creating account…" : "Create account"}</button></form><p className="mt-6 text-center text-sm text-muted">Already have an account? <Link href="/login" className="font-bold text-brand">Log in</Link></p></div></section>;
}
