"use client";

import { useCallback, useEffect, useState } from "react";
import { EmptyState, ErrorMessage, LoadingState } from "../../../components/Feedback";
import StatusBadge from "../../../components/StatusBadge";
import api, { getErrorMessage } from "../../../lib/api";

export default function AdminJobsPage() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState("");
  const load = useCallback(async () => {
    setLoading(true); setError("");
    try { const r = await api.get("/jobs"); setJobs(r.data?.data?.jobs || []); }
    catch (e) { setError(getErrorMessage(e)); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { load(); }, [load]);
  async function approve(job) {
    const id = job._id || job.id; setBusy(id); setError("");
    try { await api.patch(`/jobs/${id}/approve`); setJobs(list => list.map(item => (item._id || item.id) === id ? { ...item, approved: true, isApproved: true } : item)); }
    catch (e) { setError(getErrorMessage(e)); }
    finally { setBusy(""); }
  }
  return <section className="container-page py-12"><p className="text-sm font-bold uppercase tracking-widest text-brand">Administration</p><h1 className="page-title mt-3">Job listings</h1><p className="mt-3 text-muted">Review and approve roles for the placement portal.</p><div className="mt-8"><ErrorMessage>{error}</ErrorMessage>{loading ? <LoadingState label="Loading jobs…" /> : jobs.length ? <div className="space-y-4">{jobs.map((job, i) => {
    const id = job._id || job.id || i;
    const approved = job.approved || job.isApproved || job.status === "approved";
    return <article className="card flex flex-col gap-5 p-6 sm:flex-row sm:items-center sm:justify-between" key={id}><div><h2 className="font-bold">{job.title}</h2><p className="mt-1 text-sm text-muted">{job.company || "Company"} · {job.location || "Location not specified"} · {job.type || "Role"}</p><div className="mt-3"><StatusBadge status={approved ? "approved" : "pending"} /></div></div>{!approved && <button className="btn-primary !px-4 !py-2" disabled={busy === id} onClick={() => approve(job)}>{busy === id ? "Approving…" : "Approve job"}</button>}</article>;
  })}</div> : !error && <EmptyState title="No job listings">Job submissions will appear here for moderation.</EmptyState>}</div></section>;
}
