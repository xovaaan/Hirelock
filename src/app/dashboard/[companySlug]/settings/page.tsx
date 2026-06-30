import { notFound } from "next/navigation";
import { db } from "@/db";
import { companies } from "@/db/schema";
import { eq } from "drizzle-orm";
import SettingsClient from "./SettingsClient";

export default async function SettingsPage({
  params,
}: {
  params: Promise<{ companySlug: string }>;
}) {
  const { companySlug } = await params;

  const company = await db.query.companies.findFirst({
    where: eq(companies.slug, companySlug),
    with: {
      logo: true,
      banner: true,
    },
  });

  if (!company) {
    notFound();
  }

  return (
    <div className="h-full overflow-y-auto">
      <div className="p-6 md:p-10 max-w-4xl mx-auto space-y-8">
        <SettingsClient company={company} />
      </div>
    </div>
  );
}
