const styles = {
  approved: "bg-emerald-50 text-emerald-700",
  selected: "bg-emerald-50 text-emerald-700",
  active: "bg-emerald-50 text-emerald-700",
  pending: "bg-amber-50 text-amber-700",
  rejected: "bg-rose-50 text-rose-700",
  blocked: "bg-slate-100 text-slate-600",
  applied: "bg-sky-50 text-sky-700",
  shortlisted: "bg-indigo-50 text-indigo-700",
  interview: "bg-violet-50 text-violet-700",
};

export default function StatusBadge({ status }) {
  const label = status || "pending";
  return <span className={`inline-flex rounded-full px-3 py-1 text-xs font-bold capitalize ${styles[String(label).toLowerCase()] || "bg-slate-100 text-slate-600"}`}>{String(label).replace(/[_-]/g, " ")}</span>;
}
