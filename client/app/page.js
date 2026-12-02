import Link from "next/link";

export default function HomePage() {
  return (
    <div className="overflow-hidden">
      <section className="container-page grid min-h-[620px] items-center gap-12 py-16 md:grid-cols-[1.05fr_.95fr] md:py-24">
        <div>
          <span className="inline-flex rounded-full bg-indigo-50 px-4 py-2 text-xs font-bold uppercase tracking-wider text-brand">Your next chapter starts here</span>
          <h1 className="mt-6 max-w-2xl text-5xl font-extrabold leading-[1.08] tracking-tight text-ink sm:text-6xl">Build a career that moves <span className="text-brand">you forward.</span></h1>
          <p className="mt-6 max-w-xl text-lg leading-8 text-muted">Explore opportunities from ambitious teams and find the role where your skills make a difference.</p>
          <div className="mt-9 flex flex-wrap gap-3">
            <Link href="/student/jobs" className="btn-primary">Explore opportunities <span className="ml-2">→</span></Link>
            <Link href="/register" className="btn-secondary">Create an account</Link>
          </div>
          <div className="mt-12 flex gap-8 text-sm text-slate-500"><span><strong className="block text-2xl font-extrabold text-ink">For you</strong>Curated opportunities</span><span><strong className="block text-2xl font-extrabold text-ink">All in one</strong>Simple application tracking</span></div>
        </div>
        <div className="relative mx-auto w-full max-w-lg">
          <div className="absolute -left-8 top-10 h-48 w-48 rounded-full bg-violet-200/50 blur-3xl" />
          <div className="absolute -right-8 bottom-4 h-52 w-52 rounded-full bg-cyan-100 blur-3xl" />
          <div className="card relative rotate-1 p-7 sm:p-9">
            <div className="flex items-center justify-between"><div><p className="text-xs font-bold uppercase tracking-wider text-brand">Featured role</p><h2 className="mt-2 text-2xl font-extrabold">Product Designer</h2></div><div className="grid h-12 w-12 place-items-center rounded-xl bg-indigo-50 text-lg font-bold text-brand">N</div></div>
            <p className="mt-2 text-sm text-muted">Northstar Labs · Hybrid</p>
            <div className="my-7 h-px bg-slate-100" />
            <div className="space-y-4"><div className="h-3 w-full rounded-full bg-slate-100" /><div className="h-3 w-5/6 rounded-full bg-slate-100" /><div className="h-3 w-2/3 rounded-full bg-slate-100" /></div>
            <div className="mt-8 flex items-center justify-between"><span className="tag">Full time</span><span className="text-sm font-bold text-brand">Discover roles →</span></div>
          </div>
          <div className="card absolute -bottom-8 -left-5 flex items-center gap-3 p-4 sm:-left-12"><span className="grid h-10 w-10 place-items-center rounded-full bg-emerald-100 text-emerald-700">✓</span><div><p className="text-sm font-bold">Your next step</p><p className="text-xs text-muted">Closer than you think</p></div></div>
        </div>
      </section>
      <section className="border-y border-slate-100 bg-white py-16"><div className="container-page text-center"><p className="text-xs font-bold uppercase tracking-[.18em] text-brand">One place to move forward</p><h2 className="mt-3 text-3xl font-extrabold text-ink">Make your search feel simpler.</h2><div className="mt-10 grid gap-5 text-left sm:grid-cols-3">{[["01", "Discover", "Find roles that fit your ambitions, skills, and preferred way of working."], ["02", "Apply", "Keep your details ready and send applications with confidence."], ["03", "Grow", "Follow every application and take the next step in your career."]].map(([n, title, copy]) => <div key={n} className="rounded-2xl bg-canvas p-6"><span className="text-sm font-extrabold text-brand">{n}</span><h3 className="mt-4 text-lg font-bold">{title}</h3><p className="mt-2 text-sm leading-6 text-muted">{copy}</p></div>)}</div></div></section>
    </div>
  );
}
