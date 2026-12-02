"use client";

import { useCallback, useEffect, useState } from "react";
import { EmptyState, ErrorMessage, LoadingState } from "../../../components/Feedback";
import StatusBadge from "../../../components/StatusBadge";
import api, { getErrorMessage } from "../../../lib/api";

export default function AdminRecruitersPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState("");
  const load = useCallback(async () => {
    setLoading(true); setError("");
    try { const r = await api.get("/admin/users", { params: { role: "recruiter" } }); setUsers(r.data?.data?.users || []); }
    catch (e) { setError(getErrorMessage(e)); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { load(); }, [load]);
  async function approve(user) {
    const id = user._id || user.id; setBusy(id); setError("");
    try { await api.patch(`/admin/recruiters/${id}/approve`); setUsers(list => list.map(item => (item._id || item.id) === id ? { ...item, approved: true, isApproved: true, status: "approved" } : item)); }
    catch (e) { setError(getErrorMessage(e)); }
    finally { setBusy(""); }
  }
  async function block(user) {
    const id = user._id || user.id; setBusy(id); setError("");
    const blocked = !(user.isBlocked || user.blocked || user.status === "blocked");
    try { await api.patch(`/admin/users/${id}/block`, { isBlocked: blocked }); setUsers(list => list.map(item => (item._id || item.id) === id ? { ...item, blocked, isBlocked: blocked, status: blocked ? "blocked" : "active" } : item)); }
    catch (e) { setError(getErrorMessage(e)); }
    finally { setBusy(""); }
  }
  return <section className="container-page py-12"><p className="text-sm font-bold uppercase tracking-widest text-brand">Administration</p><h1 className="page-title mt-3">Recruiters</h1><p className="mt-3 text-muted">Review organization accounts and manage portal access.</p><div className="mt-8"><ErrorMessage>{error}</ErrorMessage>{loading ? <LoadingState label="Loading recruiters…" /> : users.length ? <div className="space-y-4">{users.map((user, i) => {
    const id = user._id || user.id || i;
    const approved = user.approved || user.isApproved || user.status === "approved";
    const blocked = user.isBlocked || user.blocked || user.status === "blocked";
    return <article className="card flex flex-col gap-5 p-6 sm:flex-row sm:items-center sm:justify-between" key={id}><div><h2 className="font-bold">{user.companyName || user.company || user.name || "Recruiter"}</h2><p className="mt-1 text-sm text-muted">{user.name && user.companyName ? `${user.name} · ` : ""}{user.email}</p><div className="mt-3 flex gap-2"><StatusBadge status={blocked ? "blocked" : approved ? "approved" : "pending"} /></div></div><div className="flex flex-wrap gap-2">{!approved && <button className="btn-primary !px-4 !py-2" disabled={busy === id} onClick={() => approve(user)}>{busy === id ? "Saving…" : "Approve"}</button>}<button className="btn-secondary !px-4 !py-2" disabled={busy === id} onClick={() => block(user)}>{blocked ? "Unblock" : "Block"}</button></div></article>;
  })}</div> : !error && <EmptyState title="No recruiter accounts">Recruiter registrations will appear here for review.</EmptyState>}</div></section>;
}
