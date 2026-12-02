"use client";

import Link from "next/link";
import JobForm from "../../../../components/JobForm";

export default function CreateJobPage() {
  return <section className="container-page max-w-3xl py-12"><Link href="/recruiter/jobs" className="text-sm font-bold text-brand">← Your job posts</Link><p className="mt-6 text-sm font-bold uppercase tracking-widest text-brand">New opportunity</p><h1 className="page-title mt-2">Post a job</h1><p className="mt-3 text-muted">Give candidates a clear picture of the opportunity.</p><JobForm /></section>;
}
