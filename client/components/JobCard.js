import Link from "next/link";
import { formatDate } from "../lib/helpers";

export default function JobCard({ job }) {
  const id = job?._id || job?.id;
  return (
    <article className="card flex flex-col gap-5 p-6 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex min-w-0 gap-4">
        <div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-indigo-50 text-lg font-bold text-brand">
          {(job.companyName || job.company || "J").slice(0, 1).toUpperCase()}
        </div>
        <div className="min-w-0">
          <h3 className="truncate text-lg font-bold text-ink">{job.title || "Untitled role"}</h3>
          <p className="mt-1 text-sm font-medium text-slate-600">{job.companyName || job.company || "Company"} · {job.location || "Location not specified"}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {job.type && <span className="tag">{job.type}</span>}
            {job.package && <span className="tag">{job.package}</span>}
            <span className="tag">Posted {formatDate(job.createdAt || job.created_at)}</span>
          </div>
        </div>
      </div>
      <Link href={`/student/jobs/${id}`} className="btn-secondary shrink-0">View job</Link>
    </article>
  );
}
