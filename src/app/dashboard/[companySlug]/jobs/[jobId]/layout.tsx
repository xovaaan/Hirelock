import { notFound } from "next/navigation";
import Link from "next/link";
import { db } from "@/db";
import { jobs } from "@/db/schema";
import { eq } from "drizzle-orm";
import { ArrowLeft, Inbox, Settings, Share2 } from "lucide-react";
import JobSidebarClient from "./JobSidebarClient";

export default async function JobLayout({
  params,
  children,
}: {
  params: Promise<{ companySlug: string; jobId: string }>;
  children: React.ReactNode;
}) {
  const { companySlug, jobId } = await params;

  // Fetch the job
  const job = await db.query.jobs.findFirst({
    where: eq(jobs.id, jobId),
    with: {
      candidates: true,
    },
  });

  if (!job) {
    notFound();
  }

  // Parse hiring stages
  let stages: string[] = [];
  try {
    stages = typeof job.hiringStages === "string"
      ? JSON.parse(job.hiringStages)
      : job.hiringStages || ["Inbox", "Screen", "Interview", "Decide", "Offer", "Hired", "Archived"];
  } catch {
    stages = ["Inbox", "Screen", "Interview", "Decide", "Offer", "Hired", "Archived"];
  }

  return (
    <div className="flex h-full w-full bg-white font-sans">
      {/* Job-specific Sidebar */}
      <aside className="w-64 border-r border-gray-200 bg-gray-50 flex flex-col shrink-0">
        <div className="p-4 border-b border-gray-200">
          <Link
            href={`/dashboard/${companySlug}/jobs`}
            className="flex items-center gap-2 text-sm font-bold text-gray-900 hover:text-blue-600 transition-colors"
          >
            <ArrowLeft size={16} /> {job.title}
          </Link>
        </div>

        <JobSidebarClient companySlug={companySlug} jobId={jobId} stages={stages} candidateCount={job.candidates.length} />
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto bg-white">
        {children}
      </main>
    </div>
  );
}
