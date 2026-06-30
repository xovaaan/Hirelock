import { redirect } from "next/navigation";

export default async function JobRootPage({
  params,
}: {
  params: Promise<{ companySlug: string; jobId: string }>;
}) {
  const { companySlug, jobId } = await params;
  redirect(`/dashboard/${companySlug}/jobs/${jobId}/setup/details`);
}
