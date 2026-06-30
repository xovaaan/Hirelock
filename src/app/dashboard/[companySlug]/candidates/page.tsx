import { notFound } from "next/navigation";
import { db } from "@/db";
import { companies, jobs, candidates } from "@/db/schema";
import { eq, inArray } from "drizzle-orm";
import CandidatesClient from "./CandidatesClient";

export default async function CandidatesPage({
  params,
  searchParams,
}: {
  params: Promise<{ companySlug: string }>;
  searchParams: Promise<{ jobId?: string; stage?: string }>;
}) {
  const { companySlug } = await params;
  const { jobId: filterJobId, stage: filterStage } = await searchParams;

  const company = await db.query.companies.findFirst({
    where: eq(companies.slug, companySlug),
  });

  if (!company) {
    notFound();
  }

  // 1. Fetch all jobs belonging to the company (with their hiring stages)
  const companyJobs = await db.query.jobs.findMany({
    where: eq(jobs.companyId, company.id),
  });

  const jobIds = companyJobs.map((j) => j.id);

  // 2. Fetch candidates for those jobs
  let candidatesList: any[] = [];
  if (jobIds.length > 0) {
    candidatesList = await db.query.candidates.findMany({
      where: inArray(candidates.jobId, jobIds),
      with: {
        job: true,
      },
      orderBy: (candidates, { desc }) => [desc(candidates.createdAt)],
    });
  }

  // 3. Build a map of all unique stages across all jobs
  const jobStagesMap: Record<string, string[]> = {};
  for (const job of companyJobs) {
    try {
      const stages = typeof job.hiringStages === "string"
        ? JSON.parse(job.hiringStages as string)
        : (job.hiringStages as string[] | null);
      jobStagesMap[job.id] = Array.isArray(stages) && stages.length > 0
        ? stages
        : ["Inbox", "Screen", "Interview", "Decide", "Offer", "Hired", "Archived"];
    } catch {
      jobStagesMap[job.id] = ["Inbox", "Screen", "Interview", "Decide", "Offer", "Hired", "Archived"];
    }
  }

  // 4. Compute active stages — either for the filtered job or union of all
  let activeStages: string[];
  if (filterJobId && jobStagesMap[filterJobId]) {
    activeStages = jobStagesMap[filterJobId];
  } else {
    // Build a union preserving order of first occurrence
    const seen = new Set<string>();
    activeStages = [];
    for (const stages of Object.values(jobStagesMap)) {
      for (const s of stages) {
        if (!seen.has(s)) {
          seen.add(s);
          activeStages.push(s);
        }
      }
    }
    if (activeStages.length === 0) {
      activeStages = ["Inbox", "Screen", "Interview", "Decide", "Offer", "Hired", "Archived"];
    }
  }

  return (
    <div className="h-full overflow-hidden flex flex-col">
      <div className="flex-1 p-6 md:p-10 overflow-hidden flex flex-col">
        <CandidatesClient
          companySlug={companySlug}
          jobs={companyJobs}
          jobStagesMap={jobStagesMap}
          activeStages={activeStages}
          initialCandidates={candidatesList}
          initialJobId={filterJobId || "all"}
          initialStage={filterStage}
        />
      </div>
    </div>
  );
}
