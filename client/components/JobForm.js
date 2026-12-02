"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ErrorMessage, LoadingState } from "./Feedback";
import { useAuth } from "../context/AuthContext";
import api, { getErrorMessage } from "../lib/api";

const emptyJob = {
  title: "",
  company: "",
  description: "",
  package: "",
  location: "",
  type: "",
  deadline: "",
  minCgpa: "0",
  branches: "",
  maxBacklogs: "0"
};

function localDateTime(value) {
  if (!value) return "";
  const date = new Date(value);
  date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
  return date.toISOString().slice(0, 16);
}

export default function JobForm({ jobId }) {
  const router = useRouter();
  const { user } = useAuth();
  const [form, setForm] = useState(emptyJob);
  const [loading, setLoading] = useState(Boolean(jobId));
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!jobId) {
      setForm((current) => ({ ...current, company: user?.company || "" }));
      return;
    }

    api.get(`/jobs/${jobId}`)
      .then((response) => {
        const job = response.data?.data?.job || {};
        const eligibility = job.eligibility || {};
        setForm({
          title: job.title || "",
          company: job.company || "",
          description: job.description || "",
          package: job.package || "",
          location: job.location || "",
          type: job.type || "",
          deadline: localDateTime(job.deadline),
          minCgpa: String(eligibility.minCgpa ?? 0),
          branches: (eligibility.branches || []).join(", "),
          maxBacklogs: String(eligibility.maxBacklogs ?? 0)
        });
      })
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [jobId, user?.company]);

  async function submit(event) {
    event.preventDefault();
    setError("");
    setBusy(true);
    const payload = {
      title: form.title,
      company: form.company,
      description: form.description,
      package: form.package,
      location: form.location,
      type: form.type,
      deadline: new Date(form.deadline).toISOString(),
      eligibility: {
        minCgpa: Number(form.minCgpa),
        branches: form.branches.split(",").map((branch) => branch.trim()).filter(Boolean),
        maxBacklogs: Number(form.maxBacklogs)
      }
    };
    try {
      if (jobId) await api.put(`/jobs/${jobId}`, payload);
      else await api.post("/jobs", payload);
      router.push("/recruiter/jobs");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  if (loading) return <LoadingState label="Loading job details…" />;
  return <form onSubmit={submit} className="card mt-7 space-y-5 p-7 sm:p-9">
    <ErrorMessage>{error}</ErrorMessage>
    <label className="label">Job title<input className="field" required maxLength={150} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="e.g. Frontend Engineer" /></label>
    <div className="grid gap-5 sm:grid-cols-2">
      <label className="label">Company<input className="field" required maxLength={150} value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} /></label>
      <label className="label">Location<input className="field" required maxLength={150} value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} placeholder="City, remote, or hybrid" /></label>
    </div>
    <div className="grid gap-5 sm:grid-cols-2">
      <label className="label">Job type<select className="field" required value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}><option value="">Select type</option><option value="full-time">Full-time</option><option value="part-time">Part-time</option><option value="internship">Internship</option><option value="contract">Contract</option></select></label>
      <label className="label">Package<input className="field" maxLength={100} value={form.package} onChange={(e) => setForm({ ...form, package: e.target.value })} placeholder="e.g. 8 LPA" /></label>
    </div>
    <label className="label">Application deadline<input className="field" type="datetime-local" required value={form.deadline} onChange={(e) => setForm({ ...form, deadline: e.target.value })} /></label>
    <label className="label">Description<textarea className="field min-h-40 resize-y" required maxLength={20000} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Describe the role, responsibilities, and your team." /></label>
    <fieldset className="rounded-2xl border border-slate-200 p-5">
      <legend className="px-2 font-bold">Eligibility</legend>
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="label">Minimum CGPA<input className="field" type="number" min="0" max="10" step="0.01" value={form.minCgpa} onChange={(e) => setForm({ ...form, minCgpa: e.target.value })} /></label>
        <label className="label">Maximum backlogs<input className="field" type="number" min="0" step="1" value={form.maxBacklogs} onChange={(e) => setForm({ ...form, maxBacklogs: e.target.value })} /></label>
      </div>
      <label className="label mt-5">Eligible branches<input className="field" value={form.branches} onChange={(e) => setForm({ ...form, branches: e.target.value })} placeholder="Comma-separated; leave blank for any branch" /></label>
    </fieldset>
    <div className="flex gap-3"><button className="btn-primary" disabled={busy}>{busy ? "Saving…" : jobId ? "Save changes" : "Submit for approval"}</button><Link href="/recruiter/jobs" className="btn-secondary">Cancel</Link></div>
  </form>;
}
