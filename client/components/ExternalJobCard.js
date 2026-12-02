import { formatDate } from "../lib/helpers";

export default function ExternalJobCard({ job }) {
  return (
    <article className="card p-5 sm:p-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
        <div>
          <h3 className="text-lg font-bold">{job.title}</h3>
          <p className="mt-1 text-sm text-muted">{job.company} · {job.location}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {job.type && <span className="tag">{job.type.replace(/_/g, " ").toLowerCase()}</span>}
            {job.salary && <span className="tag">{job.salary}</span>}
            {job.isRemote && <span className="tag">Remote</span>}
            {job.postedAt && <span className="tag">Posted {formatDate(job.postedAt)}</span>}
          </div>
        </div>
        <span className="text-xs font-semibold text-muted">via {job.publisher}</span>
      </div>
      {job.description && <p className="mt-4 whitespace-pre-line text-sm leading-6 text-slate-600">{job.description}</p>}
      {job.applyUrl && <a className="btn-secondary mt-4 inline-flex" href={job.applyUrl} target="_blank" rel="noopener noreferrer">View and apply ↗</a>}
    </article>
  );
}
