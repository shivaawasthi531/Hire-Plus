"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { EmptyState, ErrorMessage, LoadingState } from "../../../components/Feedback";
import StatusBadge from "../../../components/StatusBadge";
import api, { getErrorMessage } from "../../../lib/api";

export default function RecruiterJobsPage() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const load = useCallback(async () => {
    setLoading(true); setError("");
    try { const r = await api.get("/jobs"); setJobs(r.data?.data?.jobs || []); }
    catch (e) { setError(getErrorMessage(e)); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { load(); }, [load]);
  async function remove(job) {
    if (!window.confirm(`Delete “${job.title}”? This cannot be undone.`)) return;
    try { await api.delete(`/jobs/${job._id || job.id}`); setJobs(current => current.filter(item => (item._id || item.id) !== (job._id || job.id))); setNotice("Job deleted."); }
    catch (e) { setError(getErrorMessage(e)); }
  }
  return <section className="container-page py-12"><div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end"><div><p className="text-sm font-bold uppercase tracking-widest text-brand">Recruiter workspace</p><h1 className="page-title mt-3">Your job posts</h1><p className="mt-3 text-muted">Create roles and find the right people for your team.</p></div><Link href="/recruiter/jobs/new" className="btn-primary">+ Post a job</Link></div><div className="mt-8"><ErrorMessage>{error}</ErrorMessage>{notice && <p className="mb-4 text-sm text-emerald-700">{notice}</p>}{loading ? <LoadingState label="Loading your jobs…" /> : jobs.length ? <div className="space-y-4">{jobs.map(job => <article key={job._id || job.id} className="card flex flex-col gap-5 p-6 sm:flex-row sm:items-center sm:justify-between"><div><h2 className="text-lg font-bold">{job.title}</h2><p className="mt-1 text-sm text-muted">{job.location || "Remote"} · {job.type || "Role"} · {job.package || "Package not listed"}</p><div className="mt-3"><StatusBadge status={job.isApproved ? "approved" : "pending"} /></div></div><div className="flex flex-wrap gap-2"><Link className="btn-secondary !px-4 !py-2" href={`/recruiter/jobs/${job._id || job.id}/edit`}>Edit</Link><Link className="btn-secondary !px-4 !py-2" href={`/recruiter/jobs/${job._id || job.id}/applicants`}>Applicants</Link><button className="btn-secondary !px-4 !py-2 text-rose-600" onClick={() => remove(job)}>Delete</button></div></article>)}</div> : !error && <EmptyState title="No job posts yet">Your next great hire could start with a job post.</EmptyState>}</div></section>;
}
