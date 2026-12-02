"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { EmptyState, ErrorMessage, LoadingState } from "../../../../../components/Feedback";
import StatusBadge from "../../../../../components/StatusBadge";
import api, { API_BASE_URL, getErrorMessage } from "../../../../../lib/api";
import { formatDate } from "../../../../../lib/helpers";

export default function ApplicantsPage() {
  const { jobId } = useParams();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState("");
  useEffect(() => {
    api.get(`/applications/job/${jobId}`).then(r => setItems(r.data?.data?.applications || [])).catch(e => setError(getErrorMessage(e))).finally(() => setLoading(false));
  }, [jobId]);
  async function updateStatus(item, status) {
    const id = item._id || item.id; setBusyId(id); setError("");
    try { await api.patch(`/applications/${id}/status`, { status }); setItems(list => list.map(candidate => (candidate._id || candidate.id) === id ? { ...candidate, status } : candidate)); }
    catch (e) { setError(getErrorMessage(e)); }
    finally { setBusyId(""); }
  }
  return <section className="container-page py-12"><Link href="/recruiter/jobs" className="text-sm font-bold text-brand">← Your job posts</Link><h1 className="page-title mt-5">Applicants</h1><p className="mt-3 text-muted">Review candidates and keep their application status up to date.</p><div className="mt-8"><ErrorMessage>{error}</ErrorMessage>{loading ? <LoadingState label="Loading applicants…" /> : items.length ? <div className="space-y-4">{items.map((item, index) => {
    const candidate = item.student || item.applicant || item.user || {};
    const id = item._id || item.id || index;
    return <article key={id} className="card p-6"><div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start"><div><h2 className="text-lg font-bold">{candidate.name || candidate.fullName || item.name || "Candidate"}</h2><p className="mt-1 text-sm text-muted">{candidate.email || item.email || "Email not available"} · Applied {formatDate(item.appliedAt || item.createdAt)}</p><p className="mt-2 text-sm text-muted">CGPA {candidate.cgpa ?? "—"} · {candidate.branch || "Branch not specified"} · Backlogs {candidate.backlogs ?? 0}</p></div><StatusBadge status={item.status} /></div><div className="mt-5 flex flex-wrap items-center gap-3 border-t border-slate-100 pt-4"><label className="text-sm font-semibold text-slate-600">Update status<select className="ml-2 rounded-lg border border-slate-200 px-3 py-2 text-sm" disabled={busyId === (item._id || item.id)} value={item.status || "applied"} onChange={e => updateStatus(item, e.target.value)}><option value="applied">Applied</option><option value="shortlisted">Shortlisted</option><option value="interview">Interview</option><option value="selected">Selected</option><option value="rejected">Rejected</option></select></label>{item._id && <a className="text-sm font-bold text-brand" href={`${API_BASE_URL}/applications/${item._id}/resume`} target="_blank" rel="noreferrer">View resume ↗</a>}</div></article>;
  })}</div> : !error && <EmptyState title="No applicants yet">Applications for this job will show up here.</EmptyState>}</div></section>;
}
