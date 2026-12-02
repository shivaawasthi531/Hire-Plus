"use client";

import { useEffect, useState } from "react";
import { ErrorMessage } from "../../../components/Feedback";
import ExternalJobCard from "../../../components/ExternalJobCard";
import ExternalSearchLinks from "../../../components/ExternalSearchLinks";
import { useAuth } from "../../../context/AuthContext";
import api, { getErrorMessage } from "../../../lib/api";

export default function ProfilePage() {
  const { user, refreshUser } = useAuth();
  const [form, setForm] = useState({
    name: "",
    cgpa: "",
    branch: "",
    targetRole: "",
    preferredLocation: "",
    backlogs: "0"
  });
  const [resume, setResume] = useState(null);
  const [recommendedJobs, setRecommendedJobs] = useState([]);
  const [recommendationsLoading, setRecommendationsLoading] = useState(false);
  const [recommendationsError, setRecommendationsError] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [busy, setBusy] = useState(false);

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
    if (!user?.targetRole && !user?.branch) {
      setRecommendedJobs([]);
      setRecommendationsError("");
      setRecommendationsLoading(false);
      return undefined;
    }

    let active = true;
    setRecommendationsLoading(true);
    setRecommendationsError("");
    api.get("/jobs/recommendations")
      .then((response) => {
        if (active) setRecommendedJobs(response.data?.data?.jobs || []);
      })
      .catch((err) => {
        if (active) setRecommendationsError(getErrorMessage(err));
      })
      .finally(() => {
        if (active) setRecommendationsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [user?.targetRole, user?.branch, user?.preferredLocation]);

  async function submit(event) {
    event.preventDefault();
    setError("");
    setSuccess("");
    setBusy(true);
    const data = new FormData();
    Object.entries(form).forEach(([key, value]) => {
      if (value !== "") data.append(key, value);
    });
    if (resume) data.append("resume", resume);
    try {
      await api.patch("/auth/profile", data);
      setResume(null);
      await refreshUser();
      setSuccess("Your profile has been updated.");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return <section className="container-page max-w-3xl py-12">
    <p className="text-sm font-bold uppercase tracking-widest text-brand">Your information</p>
    <h1 className="page-title mt-3">Student profile</h1>
    <p className="mt-3 text-muted">Keep your academic details and resume current for recruiters.</p>
    <form onSubmit={submit} className="card mt-8 space-y-5 p-7 sm:p-9">
      <ErrorMessage>{error}</ErrorMessage>
      {success && <div role="status" className="rounded-xl bg-emerald-50 p-3 text-sm text-emerald-800">{success}</div>}
      <label className="label">Full name<input className="field" maxLength={100} required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label>
      <div className="grid gap-5 sm:grid-cols-3">
        <label className="label">CGPA<input className="field" type="number" min="0" max="10" step="0.01" value={form.cgpa} onChange={(e) => setForm({ ...form, cgpa: e.target.value })} /></label>
        <label className="label">Branch<input className="field" maxLength={100} value={form.branch} onChange={(e) => setForm({ ...form, branch: e.target.value })} /></label>
        <label className="label">Backlogs<input className="field" type="number" min="0" step="1" value={form.backlogs} onChange={(e) => setForm({ ...form, backlogs: e.target.value })} /></label>
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="label">Target role<input className="field" maxLength={100} value={form.targetRole} onChange={(e) => setForm({ ...form, targetRole: e.target.value })} placeholder="e.g. Software Engineer" /></label>
        <label className="label">Preferred job location<input className="field" maxLength={150} value={form.preferredLocation} onChange={(e) => setForm({ ...form, preferredLocation: e.target.value })} placeholder="e.g. Bengaluru, India or Remote" /></label>
      </div>
      <label className="label">Resume (PDF only)<input className="field px-3" type="file" accept="application/pdf,.pdf" onChange={(e) => setResume(e.target.files?.[0] || null)} /></label>
      <p className="text-sm text-muted">{user?.resume ? "A resume is already saved to your profile." : "Upload a PDF resume before applying to jobs."}</p>
      <button className="btn-primary" disabled={busy}>{busy ? "Saving…" : "Save profile"}</button>
    </form>
    <section className="mt-12" aria-labelledby="recommendations-heading">
      <p className="text-sm font-bold uppercase tracking-widest text-brand">Matched to your profile</p>
      <h2 id="recommendations-heading" className="mt-2 text-2xl font-extrabold">Job opportunities from across the web</h2>
      <p className="mt-2 text-sm leading-6 text-muted">Search results are provided by JSearch. Your target role, branch, and preferred location are sent to the job search provider; your name, email, and resume are not.</p>
      {!user?.targetRole && !user?.branch
        ? <p className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">Add a target role or branch above and save your profile to find matching jobs.</p>
        : recommendationsLoading
          ? <p className="mt-5 text-sm text-muted" role="status">Finding opportunities for your profile…</p>
          : recommendationsError
            ? <div className="mt-5"><ErrorMessage>{recommendationsError}</ErrorMessage><ExternalSearchLinks query={user?.targetRole || user?.branch} location={user?.preferredLocation} /></div>
            : recommendedJobs.length
              ? <div className="mt-5 space-y-4">
                {recommendedJobs.map((job) => <ExternalJobCard job={job} key={job.id} />)}
                <ExternalSearchLinks query={user?.targetRole || user?.branch} location={user?.preferredLocation} />
              </div>
              : <><p className="mt-5 text-sm text-muted">No matching external listings found. Try a broader target role or location.</p><ExternalSearchLinks query={user?.targetRole || user?.branch} location={user?.preferredLocation} /></>}
    </section>
  </section>;
}
