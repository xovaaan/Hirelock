import { notFound } from "next/navigation";
import Link from "next/link";
import { db } from "@/db";
import { jobs } from "@/db/schema";
import { eq, or } from "drizzle-orm";
import { ArrowLeft, Building2, MapPin, Clock, Briefcase, ChevronRight } from "lucide-react";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ companySlug: string; jobId: string }>;
}) {
  const { companySlug, jobId } = await params;
  const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(jobId);
  const job = await db.query.jobs.findFirst({
    where: isUuid 
      ? or(eq(jobs.id, jobId), eq(jobs.slug, jobId))
      : eq(jobs.slug, jobId),
  });
  return {
    title: job ? `${job.title} | Apply` : "Job Posting",
    description: `Apply for the ${job?.title} role.`,
  };
}

export default async function JobDetailPage({
  params,
}: {
  params: Promise<{ companySlug: string; jobId: string }>;
}) {
  const { companySlug, jobId } = await params;

  // Postgres fails if we pass a non-UUID string to a UUID column.
  const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(jobId);

  // Support both UUID and custom slug
  const job = await db.query.jobs.findFirst({
    where: isUuid 
      ? or(eq(jobs.id, jobId), eq(jobs.slug, jobId))
      : eq(jobs.slug, jobId),
    with: {
      company: true,
    },
  });

  if (!job || job.company.slug !== companySlug || job.status !== "active") {
    notFound();
  }

  const logoUrl = job.company.logoFileId ? `/api/files/${job.company.logoFileId}` : null;
  const fontClass =
    job.company.fontFamily === "serif"
      ? "font-serif"
      : job.company.fontFamily === "mono"
      ? "font-mono"
      : "font-sans";

  // The apply link always uses the slug if available, otherwise job ID
  const jobIdentifier = job.slug || job.id;
  const applyLink = `/careers/${companySlug}/jobs/${jobIdentifier}/apply`;

  return (
    <div className={`min-h-screen bg-white text-gray-900 ${fontClass}`}>
      {/* Top Careers bar */}
      <header className="border-b border-gray-200 bg-white sticky top-0 z-40 shadow-sm">
        <div className="max-w-4xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link
            href={`/careers/${companySlug}`}
            className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-900 transition-colors font-medium"
          >
            <ArrowLeft size={16} /> Back to Careers
          </Link>
          <div className="flex items-center gap-2.5">
            <span className="text-xs text-gray-500 font-semibold">{job.company.name}</span>
            <div className="w-7 h-7 rounded-lg bg-gray-100 border border-gray-200 flex items-center justify-center overflow-hidden">
              {logoUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={logoUrl} alt="Logo" className="w-full h-full object-contain" />
              ) : (
                <Building2 size={14} className="text-gray-400" />
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Hero */}
      <div className="max-w-3xl mx-auto px-6 pt-14 pb-10">
        <div className="mb-2">
          <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-100">
            {job.department}
          </span>
        </div>
        <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-gray-900 leading-tight mt-3">
          {job.title}
        </h1>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 mt-5 text-sm text-gray-500 font-medium">
          <span className="flex items-center gap-1.5">
            <MapPin size={15} className="text-gray-400" /> {job.location}
          </span>
          <span className="text-gray-300">|</span>
          <span className="flex items-center gap-1.5">
            <Clock size={15} className="text-gray-400" /> {job.type}
          </span>
          <span className="text-gray-300">|</span>
          <span className="flex items-center gap-1.5">
            <Briefcase size={15} className="text-gray-400" /> {job.company.name}
          </span>
        </div>

        {/* Apply CTA */}
        <div className="mt-8">
          <Link
            href={applyLink}
            style={{ backgroundColor: job.company.primaryColor || "#0a0a0a" }}
            className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl text-white font-bold text-sm shadow-lg hover:opacity-90 transition-opacity"
          >
            Apply for this role
            <ChevronRight size={16} />
          </Link>
        </div>
      </div>

      {/* Divider */}
      <div className="border-t border-gray-100" />

      {/* Job Description */}
      <div className="max-w-3xl mx-auto px-6 py-12 space-y-6">
        <h2 className="text-2xl font-bold text-gray-900">About the role</h2>
        <div className="text-gray-700 text-base leading-relaxed space-y-4">
          {job.description.split("\n\n").map((para, i) => {
            if (para.startsWith("# ")) {
              return (
                <h3 key={i} className="text-xl font-bold text-gray-900 mt-6">
                  {para.replace(/^#+\s+/, "")}
                </h3>
              );
            }
            if (para.startsWith("## ")) {
              return (
                <h4 key={i} className="text-lg font-bold text-gray-800 mt-5">
                  {para.replace(/^#+\s+/, "")}
                </h4>
              );
            }
            if (para.startsWith("- ") || para.startsWith("* ")) {
              return (
                <ul key={i} className="list-disc pl-6 space-y-1.5">
                  {para.split("\n").map((li, j) => (
                    <li key={j} className="text-gray-700">
                      {li.replace(/^[-*]\s+/, "")}
                    </li>
                  ))}
                </ul>
              );
            }
            return <p key={i} className="text-gray-700">{para}</p>;
          })}
        </div>
      </div>

      {/* Sticky Apply Footer */}
      <div className="sticky bottom-0 border-t border-gray-200 bg-white/95 backdrop-blur-sm py-4 z-30">
        <div className="max-w-3xl mx-auto px-6 flex items-center justify-between gap-4">
          <div>
            <p className="font-bold text-gray-900">{job.title}</p>
            <p className="text-xs text-gray-500">{job.company.name} · {job.location}</p>
          </div>
          <Link
            href={applyLink}
            style={{ backgroundColor: job.company.primaryColor || "#0a0a0a" }}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg text-white font-bold text-sm shadow-md hover:opacity-90 transition-opacity shrink-0"
          >
            Apply Now <ChevronRight size={14} />
          </Link>
        </div>
      </div>
    </div>
  );
}
