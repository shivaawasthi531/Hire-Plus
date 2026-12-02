"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import JobForm from "../../../../../components/JobForm";

export default function EditJobPage() {
  const { jobId } = useParams();
  return <section className="container-page max-w-3xl py-12"><Link href="/recruiter/jobs" className="text-sm font-bold text-brand">← Your job posts</Link><p className="mt-6 text-sm font-bold uppercase tracking-widest text-brand">Update opportunity</p><h1 className="page-title mt-2">Edit job</h1><p className="mt-3 text-muted">Keep the listing details accurate and up to date.</p><JobForm jobId={jobId} /></section>;
}
