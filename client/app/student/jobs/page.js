"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import JobCard from "../../../components/JobCard";
import ExternalJobCard from "../../../components/ExternalJobCard";
import ExternalSearchLinks from "../../../components/ExternalSearchLinks";
import { EmptyState, ErrorMessage, LoadingState } from "../../../components/Feedback";
import { useAuth } from "../../../context/AuthContext";
import api, { getErrorMessage } from "../../../lib/api";

export default function StudentJobsPage() {
  const { user } = useAuth();
  const [filters, setFilters] = useState({ q: "", type: "", location: "" });
  const [query, setQuery] = useState(filters);
  const [jobs, setJobs] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [page, setPage] = useState(1);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [externalJobs, setExternalJobs] = useState([]);
  const [externalError, setExternalError] = useState("");
  const [externalLoading, setExternalLoading] = useState(false);

  const load = useCallback(async () => {
    setLoading(true); setError("");
    try {
      const response = await api.get("/jobs", { params: { ...query, page } });
      const data = response.data?.data || {};
      setJobs(data.jobs || []);
      setPagination(data.pagination || null);
    } catch (err) { setError(getErrorMessage(err)); }
    finally { setLoading(false); }
  }, [query, page]);

  useEffect(() => { load(); }, [load]);

  const loadExternalJobs = useCallback(async () => {
    if (!user?.targetRole && !user?.branch) {
      setExternalJobs([]);
      setExternalError("");
      setExternalLoading(false);
      return;
    }

    setExternalLoading(true);
    setExternalError("");
    const params = {};
    if (query.q.trim()) params.q = query.q.trim();
    if (query.location.trim()) params.location = query.location.trim();
    try {
      const response = await api.get("/jobs/recommendations", { params });
      setExternalJobs(response.data?.data?.jobs || []);
    } catch (err) {
      setExternalError(getErrorMessage(err));
    } finally {
      setExternalLoading(false);
    }
  }, [query.q, query.location, user?.targetRole, user?.branch, user?.preferredLocation]);

  useEffect(() => { loadExternalJobs(); }, [loadExternalJobs]);

  function search(e) { e.preventDefault(); setPage(1); setQuery(filters); }
  const totalPages = Number(pagination?.totalPages || pagination?.pages || 1);
  return <section className="container-page py-12">
    <div className="max-w-2xl"><p className="text-sm font-bold uppercase tracking-widest text-brand">Opportunities</p><h1 className="page-title mt-3">Find work that fits.</h1><p className="mt-3 text-muted">Browse approved placement-portal roles and matching listings from across the web.</p></div>
    <form onSubmit={search} className="card mt-8 grid gap-3 p-4 md:grid-cols-[1.4fr_1fr_1fr_auto]">
      <input className="field mt-0" aria-label="Search jobs" placeholder="Job title or keyword" value={filters.q} onChange={e => setFilters({ ...filters, q: e.target.value })} />
      <select className="field mt-0" aria-label="Job type" value={filters.type} onChange={e => setFilters({ ...filters, type: e.target.value })}><option value="">All job types</option><option>Full-time</option><option>Part-time</option><option>Internship</option><option>Contract</option></select>
      <input className="field mt-0" aria-label="Location" placeholder="Location" value={filters.location} onChange={e => setFilters({ ...filters, location: e.target.value })} />
      <button className="btn-primary">Search jobs</button>
    </form>
    <section className="mt-10">
      <div className="flex items-center justify-between"><h2 className="text-xl font-extrabold text-ink">Placement portal jobs</h2><span className="text-sm text-muted">{loading ? "Loading…" : `${pagination?.total ?? jobs.length} found · Page ${page}${totalPages > 1 ? ` of ${totalPages}` : ""}`}</span></div>
      <div className="mt-4 space-y-4"><ErrorMessage>{error}</ErrorMessage>{loading ? <LoadingState label="Loading portal jobs…" /> : jobs.length ? jobs.map(job => <JobCard key={job._id || job.id} job={job} />) : !error && <EmptyState title="No portal jobs match">External listings are shown below. Try changing your filters or check back later for new campus postings.</EmptyState>}</div>
      {totalPages > 1 && <div className="mt-6 flex justify-center gap-3"><button className="btn-secondary" disabled={page <= 1 || loading} onClick={() => setPage(p => p - 1)}>Previous</button><button className="btn-secondary" disabled={page >= totalPages || loading} onClick={() => setPage(p => p + 1)}>Next</button></div>}
    </section>
    <section className="mt-12">
      <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end"><div><p className="text-xs font-bold uppercase tracking-widest text-brand">JSearch</p><h2 className="mt-1 text-xl font-extrabold text-ink">Jobs from across the web</h2></div><p className="text-sm text-muted">Apply on the original job site.</p></div>
      <div className="mt-4 space-y-4">
        {externalLoading
          ? <LoadingState label="Searching external job listings…" />
          : externalError
            ? <><ErrorMessage>{externalError}</ErrorMessage><ExternalSearchLinks query={query.q || user?.targetRole || user?.branch} location={query.location || user?.preferredLocation} /></>
            : externalJobs.length
              ? <>{externalJobs.map(job => <ExternalJobCard job={job} key={job.id} />)}<ExternalSearchLinks query={query.q || user?.targetRole || user?.branch} location={query.location || user?.preferredLocation} /></>
              : <><EmptyState title="No external jobs to show">Complete your target role and branch in your <Link className="font-bold text-brand underline" href="/student/profile">profile</Link>, then try a broader search.</EmptyState><ExternalSearchLinks query={query.q || user?.targetRole || user?.branch} location={query.location || user?.preferredLocation} /></>}
      </div>
    </section>
  </section>;
}
