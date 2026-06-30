import { notFound } from "next/navigation";
import Link from "next/link";
import { db } from "@/db";
import { companies, jobs } from "@/db/schema";
import { eq, and } from "drizzle-orm";
import { Building2, MapPin, Clock, ArrowRight, Briefcase } from "lucide-react";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ companySlug: string }>;
}) {
  const { companySlug } = await params;
  const company = await db.query.companies.findFirst({
    where: eq(companies.slug, companySlug),
  });
  return {
    title: company ? `${company.name} Careers` : "Careers Board",
    description: `Join the team at ${company?.name || "our company"}. View our open positions and apply today.`,
  };
}

export default async function CareersPage({
  params,
}: {
  params: Promise<{ companySlug: string }>;
}) {
  const { companySlug } = await params;

  // 1. Fetch Company details
  const company = await db.query.companies.findFirst({
    where: eq(companies.slug, companySlug),
  });

  if (!company) {
    notFound();
  }

  // 2. Fetch Active Jobs
  const activeJobs = await db.query.jobs.findMany({
    where: and(eq(jobs.companyId, company.id), eq(jobs.status, "active")),
    orderBy: (jobs, { desc }) => [desc(jobs.createdAt)],
  });

  const logoUrl = company.logoFileId ? `/api/files/${company.logoFileId}` : null;
  const bannerUrl = company.bannerFileId ? `/api/files/${company.bannerFileId}` : null;

  // Font class configuration
  const fontClass =
    company.fontFamily === "serif"
      ? "font-serif"
      : company.fontFamily === "mono"
      ? "font-mono"
      : "font-sans";

  return (
    <div
      className={`min-h-screen bg-black text-white ${fontClass} selection:bg-neutral-800 selection:text-white`}
    >
      {/* Banner Cover */}
      <div className="relative h-48 sm:h-64 w-full bg-neutral-900 border-b border-white/10 overflow-hidden">
        {bannerUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={bannerUrl} alt="Banner" className="w-full h-full object-cover opacity-70" />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-tr from-neutral-950 via-neutral-900 to-neutral-950 flex items-center justify-center">
            <Building2 className="text-neutral-800" size={60} />
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black to-transparent pointer-events-none" />
      </div>

      {/* Company Header Block */}
      <div className="max-w-4xl mx-auto px-6 relative -mt-12 sm:-mt-16 pb-12">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 pb-8 border-b border-white/10">
          <div className="flex items-end gap-5">
            {/* Logo */}
            <div className="w-24 h-24 sm:w-32 sm:h-32 rounded-2xl bg-black border border-white/15 p-2 flex items-center justify-center overflow-hidden shrink-0 shadow-2xl relative z-10">
              {logoUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={logoUrl} alt={company.name} className="w-full h-full object-contain" />
              ) : (
                <Building2 className="text-neutral-600" size={48} />
              )}
            </div>
            <div className="pb-1">
              <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
                {company.name}
              </h1>
              <p className="text-sm text-neutral-400 mt-1">
                {company.industry || "Technology"} • {company.teamSize || "1-10"} employees
              </p>
            </div>
          </div>
        </div>

        {/* Jobs List Section */}
        <div className="mt-12 space-y-6">
          <div>
            <h2 className="text-2xl font-bold tracking-tight">Open Positions</h2>
            <p className="text-sm text-neutral-500 mt-1">
              Find your next role and apply to join our growing team.
            </p>
          </div>

          {activeJobs.length === 0 ? (
            <div className="border border-white/10 rounded-2xl p-12 text-center bg-neutral-950/40">
              <Briefcase className="mx-auto text-neutral-700 mb-4" size={32} />
              <h3 className="font-bold text-lg text-white">No open roles right now</h3>
              <p className="text-neutral-500 text-sm mt-1 max-w-xs mx-auto">
                We aren&apos;t actively hiring, but check back soon for new opportunities.
              </p>
            </div>
          ) : (
            <div className="grid gap-4">
              {activeJobs.map((job) => (
                <Link
                  key={job.id}
                  href={`/careers/${companySlug}/jobs/${job.id}`}
                  className="card bg-neutral-950 border border-white/10 hover:border-neutral-500/30 p-6 rounded-2xl flex flex-row items-center justify-between gap-6 transition-all duration-300 group hover:-translate-y-0.5"
                >
                  <div className="space-y-2 overflow-hidden flex-1">
                    <h3 className="font-bold text-xl text-white group-hover:text-blue-400 transition-colors truncate">
                      {job.title}
                    </h3>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm text-neutral-400 font-medium">
                      <span className="badge badge-sm badge-ghost border-white/15 text-neutral-300">
                        {job.department}
                      </span>
                      <span className="flex items-center gap-1">
                        <MapPin size={14} className="text-neutral-600" />
                        {job.location}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock size={14} className="text-neutral-600" />
                        {job.type}
                      </span>
                    </div>
                  </div>

                  <button
                    style={{ backgroundColor: company.primaryColor }}
                    className="btn btn-circle text-black border-none shrink-0 group-hover:scale-105 transition-transform"
                  >
                    <ArrowRight size={18} />
                  </button>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
