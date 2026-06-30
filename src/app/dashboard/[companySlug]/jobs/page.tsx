import { notFound } from "next/navigation";
import { db } from "@/db";
import { companies, jobs } from "@/db/schema";
import { eq } from "drizzle-orm";
import JobsClient from "./JobsClient";

export default async function JobsPage({
  params,
}: {
  params: Promise<{ companySlug: string }>;
}) {
  const { companySlug } = await params;

  const company = await db.query.companies.findFirst({
    where: eq(companies.slug, companySlug),
  });

  if (!company) {
    notFound();
  }

  // Fetch jobs for the company
  const jobsList = await db.query.jobs.findMany({
    where: eq(jobs.companyId, company.id),
    orderBy: (jobs, { desc }) => [desc(jobs.createdAt)],
    with: {
      candidates: true,
    },
  });

  return (
    <div className="h-full overflow-y-auto">
      <div className="p-6 md:p-10 max-w-7xl mx-auto space-y-8">
        <JobsClient companyId={company.id} companySlug={companySlug} initialJobs={jobsList} />
      </div>
    </div>
  );
}
