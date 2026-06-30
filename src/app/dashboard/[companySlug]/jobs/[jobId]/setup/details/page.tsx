import { notFound } from "next/navigation";
import { db } from "@/db";
import { jobs } from "@/db/schema";
import { eq } from "drizzle-orm";
import DetailsClient from "./DetailsClient";

export default async function JobDetailsPage({
  params,
}: {
  params: Promise<{ companySlug: string; jobId: string }>;
}) {
  const { companySlug, jobId } = await params;

  const job = await db.query.jobs.findFirst({
    where: eq(jobs.id, jobId),
    with: {
      company: true,
    },
  });

  if (!job || job.company.slug !== companySlug) {
    notFound();
  }

  return <DetailsClient companyId={job.companyId} companySlug={companySlug} job={job} />;
}
