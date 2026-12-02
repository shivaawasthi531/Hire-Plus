"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { useAuth } from "../context/AuthContext";
import api, { getErrorMessage } from "../lib/api";
import { isStudentProfileComplete } from "../lib/helpers";
import { ErrorMessage } from "./Feedback";

export default function ProfileCompletionModal() {
  const pathname = usePathname();
  const { user, loading: authLoading, refreshUser } = useAuth();
  const [form, setForm] = useState({
    name: "",
    cgpa: "",
    branch: "",
    targetRole: "",
    preferredLocation: "",
    backlogs: "0"
  });
  const [resume, setResume] = useState(null);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const shouldShow = !authLoading
    && pathname.startsWith("/student")
    && user?.role === "student"
    && !isStudentProfileComplete(user);

  useEffect(() => {
    setForm({
      name: user?.name || "",
      cgpa: user?.cgpa ?? "",
      branch: user?.branch || "",
      targetRole: user?.targetRole || "",
      preferredLocation: user?.preferredLocation || "",
      backlogs: String(user?.backlogs ?? 0)
    });
  }, [user]);

  useEffect(() => {
    if (!shouldShow) return undefined;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [shouldShow]);

  async function submit(event) {
    event.preventDefault();
    setError("");
    setSaving(true);
    const data = new FormData();
    Object.entries(form).forEach(([key, value]) => data.append(key, value));
    if (resume) data.append("resume", resume);

    try {
      await api.patch("/auth/profile", data);
      await refreshUser();
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setSaving(false);
    }
  }

  if (!shouldShow) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="complete-profile-title"
        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl sm:p-9"
      >
        <p className="text-sm font-bold uppercase tracking-widest text-brand">One quick step</p>
        <h1 id="complete-profile-title" className="mt-2 text-2xl font-extrabold sm:text-3xl">Complete your profile to find jobs</h1>
        <p className="mt-3 text-sm leading-6 text-muted">Add your academic details, job preferences, and PDF resume. We’ll use your role, branch, and location to find matching opportunities.</p>
        <form onSubmit={submit} className="mt-7 space-y-5">
          <ErrorMessage>{error}</ErrorMessage>
          <label className="label">Full name
            <input className="field" autoFocus autoComplete="name" required maxLength={100} value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} />
          </label>
          <div className="grid gap-5 sm:grid-cols-2">
            <label className="label">CGPA
              <input className="field" type="number" min="0" max="10" step="0.01" required value={form.cgpa} onChange={(event) => setForm({ ...form, cgpa: event.target.value })} />
            </label>
            <label className="label">Branch
              <input className="field" required maxLength={100} value={form.branch} onChange={(event) => setForm({ ...form, branch: event.target.value })} placeholder="e.g. Computer Science" />
            </label>
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            <label className="label">Target role
              <input className="field" required maxLength={100} value={form.targetRole} onChange={(event) => setForm({ ...form, targetRole: event.target.value })} placeholder="e.g. Software Engineer" />
            </label>
            <label className="label">Preferred location
              <input className="field" required maxLength={150} value={form.preferredLocation} onChange={(event) => setForm({ ...form, preferredLocation: event.target.value })} placeholder="e.g. Bengaluru, India or Remote" />
            </label>
          </div>
          <label className="label">Backlogs
            <input className="field" type="number" min="0" step="1" required value={form.backlogs} onChange={(event) => setForm({ ...form, backlogs: event.target.value })} />
          </label>
          <label className="label">Resume (PDF only)
            <input className="field px-3" type="file" accept="application/pdf,.pdf" required={!user?.resume} onChange={(event) => setResume(event.target.files?.[0] || null)} />
          </label>
          {user?.resume && <p className="-mt-3 text-sm text-muted">A resume is already saved. Choose a new PDF only if you want to replace it.</p>}
          <button className="btn-primary w-full" disabled={saving}>
            {saving ? "Saving profile…" : "Save profile and view jobs"}
          </button>
        </form>
      </section>
    </div>
  );
}
