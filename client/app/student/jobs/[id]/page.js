"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { ErrorMessage, LoadingState } from "../../../../components/Feedback";
import { useAuth } from "../../../../context/AuthContext";
import api, { getErrorMessage } from "../../../../lib/api";
import { formatDate } from "../../../../lib/helpers";

export default function JobDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [applyError, setApplyError] = useState("");
  const [success, setSuccess] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api.get(`/jobs/${id}`)
      .then((response) => setJob(response.data?.data?.job || null))
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [id]);

  const eligible = useMemo(() => {
    if (!job || !user) return false;
    const rules = job.eligibility || {};
    return Number(user.cgpa || 0) >= Number(rules.minCgpa || 0)
      && Number(user.backlogs || 0) <= Number(rules.maxBacklogs ?? Infinity)
      && (!rules.branches?.length || rules.branches.includes(user.branch));
  }, [job, user]);
  const open = job && !job.isClosed && new Date(job.deadline) > new Date();
  const canApply = eligible && Boolean(user?.resume) && open;

  async function apply(event) {
    event.preventDefault();
    setApplyError("");
    setBusy(true);
    try {
      await api.post("/applications", { jobId: id });
      setSuccess("Your application has been submitted.");
    } catch (err) {
      setApplyError(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  if (loading) return <div className="container-page"><LoadingState label="Loading job…" /></div>;
  if (!job) return <section className="container-page py-14"><ErrorMessage>{error || "This job could not be found."}</ErrorMessage><Link className="mt-5 inline-block font-bold text-brand" href="/student/jobs">← Back to jobs</Link></section>;

  return <section className="container-page py-10">
    <Link href="/student/jobs" className="text-sm font-bold text-brand">← All jobs</Link>
    <div className="mt-5 grid items-start gap-6 lg:grid-cols-[1fr_340px]">
      <article className="card p-7 sm:p-10">
        <div className="flex items-start gap-4">
          <div className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-indigo-50 text-xl font-bold text-brand">{(job.company || "J").slice(0, 1)}</div>
          <div>
            <h1 className="text-3xl font-extrabold">{job.title}</h1>
            <p className="mt-2 text-slate-600">{job.company} · {job.location || "Location not specified"}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {job.type && <span className="tag">{job.type.replace(/-/g, " ")}</span>}
              {job.package && <span className="tag">{job.package}</span>}
              <span className="tag">Deadline {formatDate(job.deadline)}</span>
            </div>
          </div>
        </div>
        <div className="my-8 h-px bg-slate-100" />
        <h2 className="text-xl font-bold">About the role</h2>
        <p className="mt-3 whitespace-pre-line text-sm leading-7 text-slate-600">{job.description}</p>
        <h2 className="mt-8 text-xl font-bold">Eligibility</h2>
        <p className="mt-3 text-sm leading-7 text-slate-600">
          Minimum CGPA {job.eligibility?.minCgpa ?? 0}; maximum {job.eligibility?.maxBacklogs ?? 0} backlogs.
          {job.eligibility?.branches?.length ? ` Branches: ${job.eligibility.branches.join(", ")}.` : " Open to all branches."}
        </p>
      </article>
      <aside className="card p-6">
        <h2 className="text-lg font-extrabold">Interested in this role?</h2>
        <p className="mt-2 text-sm leading-6 text-muted">Applications use the PDF resume saved in your profile.</p>
        <form onSubmit={apply} className="mt-5 space-y-4">
          <ErrorMessage>{applyError}</ErrorMessage>
          {success && <div role="status" className="rounded-xl bg-emerald-50 p-3 text-sm text-emerald-800">{success}</div>}
          {!eligible && <p className="text-sm text-rose-700">Your profile does not meet this job’s eligibility requirements.</p>}
          {!user?.resume && <p className="text-sm text-amber-700">Upload your resume in your <Link className="font-bold underline" href="/student/profile">profile</Link> before applying.</p>}
          {!open && <p className="text-sm text-muted">This job is closed or past its deadline.</p>}
          <button className="btn-primary w-full" disabled={!canApply || busy || Boolean(success)}>
            {busy ? "Submitting…" : success ? "Applied" : "Apply"}
          </button>
        </form>
      </aside>
    </div>
  </section>;
}
