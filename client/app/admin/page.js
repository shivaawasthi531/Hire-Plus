"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ErrorMessage, LoadingState } from "../../components/Feedback";
import api, { getErrorMessage } from "../../lib/api";

function PlacementBars({ title, rows, labelKey, countKey, emptyMessage }) {
  const max = Math.max(1, ...rows.map((row) => Number(row[countKey]) || 0));
  return <section className="card p-6">
    <h2 className="text-lg font-bold">{title}</h2>
    {rows.length ? <ul className="mt-5 space-y-4">
      {rows.map((row) => {
        const count = Number(row[countKey]) || 0;
        return <li key={row[labelKey] || "Unspecified"}>
          <div className="flex justify-between gap-4 text-sm">
            <span className="font-semibold">{row[labelKey] || "Unspecified"}</span>
            <span className="text-muted">{count}</span>
          </div>
          <div className="mt-2 h-2 rounded-full bg-slate-100">
            <div className="h-2 rounded-full bg-brand" style={{ width: `${(count / max) * 100}%` }} />
          </div>
          {row.placementPercentage !== undefined && <p className="mt-1 text-xs text-muted">{Number(row.placementPercentage).toFixed(1)}% placed</p>}
        </li>;
      })}
    </ul> : <p className="mt-4 text-sm text-muted">{emptyMessage}</p>}
  </section>;
}

export default function AdminDashboardPage() {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/admin/stats")
      .then((response) => setStats(response.data?.data?.stats || response.data?.data || {}))
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  const cards = [
    ["Students", stats?.totalStudents ?? stats?.students],
    ["Placed", `${stats?.placementPercentage ?? 0}%`],
    ["Recruiters", stats?.recruiters],
    ["Jobs", stats?.jobs],
    ["Applications", stats?.applications]
  ];

  return <section className="container-page py-12">
    <p className="text-sm font-bold uppercase tracking-widest text-brand">Administration</p>
    <h1 className="page-title mt-3">Portal overview</h1>
    <p className="mt-3 text-muted">A quick view of your placement community.</p>
    <div className="mt-8">
      <ErrorMessage>{error}</ErrorMessage>
      {loading ? <LoadingState label="Loading dashboard…" /> : <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {cards.map(([label, value]) => <div key={label} className="card p-6">
          <p className="text-sm font-semibold text-muted">{label}</p>
          <p className="mt-3 text-4xl font-extrabold text-ink">{value ?? "—"}</p>
        </div>)}
      </div>}
    </div>
    {!loading && !error && stats && <div className="mt-6 grid gap-5 lg:grid-cols-2">
      <PlacementBars title="Branch-wise placements" rows={stats.branchWise || []} labelKey="branch" countKey="placedStudents" emptyMessage="No placement data yet." />
      <PlacementBars title="Selected candidates by company" rows={stats.companyWise || []} labelKey="company" countKey="placements" emptyMessage="No selected candidates yet." />
    </div>}
    <div className="mt-8 grid gap-5 md:grid-cols-2">
      <Link href="/admin/recruiters" className="card p-6 transition hover:-translate-y-0.5">
        <span className="text-xs font-bold uppercase tracking-widest text-brand">Review access</span>
        <h2 className="mt-3 text-xl font-bold">Recruiter approvals →</h2>
        <p className="mt-2 text-sm text-muted">Approve trusted organizations and manage access.</p>
      </Link>
      <Link href="/admin/jobs" className="card p-6 transition hover:-translate-y-0.5">
        <span className="text-xs font-bold uppercase tracking-widest text-brand">Keep listings healthy</span>
        <h2 className="mt-3 text-xl font-bold">Job moderation →</h2>
        <p className="mt-2 text-sm text-muted">Review submitted roles before they reach candidates.</p>
      </Link>
    </div>
  </section>;
}
