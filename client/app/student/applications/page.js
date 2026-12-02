"use client";

import { useEffect, useState } from "react";
import { useCallback } from "react";
import { EmptyState, ErrorMessage, LoadingState } from "../../../components/Feedback";
import StatusBadge from "../../../components/StatusBadge";
import api, { API_BASE_URL, getErrorMessage } from "../../../lib/api";
import { formatDate } from "../../../lib/helpers";

export default function ApplicationsPage() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState("");
  const load = useCallback(() => {
    setLoading(true);
    api.get("/applications/my").then(r => setApplications(r.data?.data?.applications || [])).catch(e => setError(getErrorMessage(e))).finally(() => setLoading(false));
  }, []);
  useEffect(() => { load(); }, [load]);
  async function withdraw(item) {
    const id = item._id || item.id;
    if (!id || !window.confirm("Withdraw this application?")) return;
    setBusy(id); setError("");
    try {
      await api.delete(`/applications/${id}`);
      setApplications(list => list.filter(application => (application._id || application.id) !== id));
    } catch (e) { setError(getErrorMessage(e)); }
    finally { setBusy(""); }
  }
  return <section className="container-page py-12"><p className="text-sm font-bold uppercase tracking-widest text-brand">Your progress</p><h1 className="page-title mt-3">My applications</h1><p className="mt-3 text-muted">Keep track of each opportunity and its latest status.</p><div className="mt-8"><ErrorMessage>{error}</ErrorMessage>{loading ? <LoadingState label="Loading applications…" /> : applications.length ? <div className="space-y-4">{applications.map((item, index) => {
    const job = item.job || item.jobId || {};
    return <article className="card flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between" key={item._id || item.id || index}><div><h2 className="font-bold">{job.title || item.jobTitle || "Job application"}</h2><p className="mt-1 text-sm text-muted">{job.companyName || job.company || item.companyName || "Company"} · Applied {formatDate(item.createdAt || item.appliedAt)}</p></div><div className="flex flex-wrap items-center gap-3"><StatusBadge status={item.status} />{item._id && <a className="text-sm font-bold text-brand" href={`${API_BASE_URL}/applications/${item._id}/resume`} target="_blank" rel="noreferrer">Resume</a>}<button className="text-sm font-semibold text-rose-600 disabled:opacity-50" disabled={busy === (item._id || item.id)} onClick={() => withdraw(item)}>{busy === (item._id || item.id) ? "Withdrawing…" : "Withdraw"}</button></div></article>;
  })}</div> : !error && <EmptyState title="No applications yet">When you apply for a role, you’ll see its progress here.</EmptyState>}</div></section>;
}
