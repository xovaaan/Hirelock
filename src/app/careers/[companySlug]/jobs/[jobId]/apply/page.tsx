import { notFound } from "next/navigation";
import Link from "next/link";
import { db } from "@/db";
import { jobs } from "@/db/schema";
import { eq, or } from "drizzle-orm";
import { ArrowLeft, Building2 } from "lucide-react";
import ApplicationForm from "../ApplicationForm";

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
    title: job ? `Apply – ${job.title}` : "Job Application",
    description: `Submit your application for the ${job?.title} role.`,
  };
}

export default async function ApplyPage({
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
    with: { company: true },
  });

  if (!job || job.company.slug !== companySlug || job.status !== "active") {
    notFound();
  }

  // Parse application form config
  let formConfig: Record<string, string> = {};
  try {
    const raw =
      typeof job.applicationFormConfig === "string"
        ? JSON.parse(job.applicationFormConfig as string)
        : job.applicationFormConfig;
    if (raw && typeof raw === "object") formConfig = raw;
  } catch {}

  // Parse custom questions
  let formSchema: any[] = [];
  try {
    const raw =
      typeof job.applicationFormSchema === "string"
        ? JSON.parse(job.applicationFormSchema as string)
        : job.applicationFormSchema;
    if (Array.isArray(raw)) formSchema = raw;
  } catch {}

  const logoUrl = job.company.logoFileId ? `/api/files/${job.company.logoFileId}` : null;
  const fontClass =
    job.company.fontFamily === "serif"
      ? "font-serif"
      : job.company.fontFamily === "mono"
      ? "font-mono"
      : "font-sans";

  const jobIdentifier = job.slug || job.id;

  return (
    <div className={`min-h-screen bg-white text-gray-900 ${fontClass}`}>
      {/* Header */}
      <header className="border-b border-gray-200 bg-white sticky top-0 z-40 shadow-sm">
        <div className="max-w-2xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link
            href={`/careers/${companySlug}/jobs/${jobIdentifier}`}
            className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-900 transition-colors font-medium"
          >
            <ArrowLeft size={16} /> Back to Job Details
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

      {/* Application Form */}
      <div className="max-w-2xl mx-auto px-6 pt-12 pb-20">
        <div className="mb-8">
          <p className="text-sm text-gray-500 font-medium mb-1">{job.company.name}</p>
          <h1 className="text-3xl font-extrabold text-gray-900">Apply for {job.title}</h1>
          <p className="text-gray-500 mt-2 text-sm">
            Fill out the form below to submit your application. Fields marked with * are required.
          </p>
        </div>

        <ApplicationForm
          jobId={job.id}
          formSchema={formSchema}
          formConfig={formConfig}
          companySlug={companySlug}
          primaryColor={job.company.primaryColor}
        />
      </div>
    </div>
  );
}
