export function ErrorMessage({ children, className = "" }) {
  return children ? <div role="alert" className={`rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 ${className}`}>{children}</div> : null;
}

export function EmptyState({ title = "Nothing here yet", children }) {
  return <div className="card py-14 text-center"><h3 className="text-lg font-bold text-ink">{title}</h3>{children && <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted">{children}</p>}</div>;
}

export function LoadingState({ label = "Loading…" }) {
  return <div className="py-16 text-center text-sm font-medium text-muted">{label}</div>;
}
