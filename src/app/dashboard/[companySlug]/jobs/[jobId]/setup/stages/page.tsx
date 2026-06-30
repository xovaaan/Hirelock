import { notFound } from "next/navigation";
import { db } from "@/db";
import { jobs, candidates } from "@/db/schema";
import { eq } from "drizzle-orm";
import StagesClient from "./StagesClient";

export default async function HiringStagesPage({
  params,
}: {
  params: Promise<{ companySlug: string; jobId: string }>;
}) {
  const { companySlug, jobId } = await params;

  const job = await db.query.jobs.findFirst({
    where: eq(jobs.id, jobId),
    with: {
      company: true,
      candidates: true,
    },
  });

  if (!job || job.company.slug !== companySlug) {
    notFound();
  }

  // Count candidates per stage to prevent deletion of populated stages
  const stageCounts: Record<string, number> = {};
  job.candidates.forEach((c) => {
    stageCounts[c.stage] = (stageCounts[c.stage] || 0) + 1;
  });

  return <StagesClient companyId={job.companyId} job={job} stageCounts={stageCounts} />;
}
