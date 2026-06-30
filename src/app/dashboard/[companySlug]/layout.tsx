import { redirect, notFound } from "next/navigation";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { db } from "@/db";
import { companies, companyMembers } from "@/db/schema";
import { eq, and } from "drizzle-orm";
import {
  Users,
  Briefcase,
  Settings,
  Building2,
  ExternalLink,
} from "lucide-react";
import SignOutButton from "./SignOutButton";
import DashboardNavLinks from "./DashboardNavLinks";

export default async function DashboardLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ companySlug: string }>;
}) {
  const { companySlug } = await params;

  // 1. Authenticate user
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    redirect("/auth/sign-in");
  }

  // 2. Fetch Company details
  const company = await db.query.companies.findFirst({
    where: eq(companies.slug, companySlug),
  });

  if (!company) {
    notFound();
  }

  // 3. Verify user membership in company
  const membership = await db.query.companyMembers.findFirst({
    where: and(
      eq(companyMembers.companyId, company.id),
      eq(companyMembers.userId, session.user.id)
    ),
  });

  if (!membership) {
    redirect("/dashboard");
  }

  const logoUrl = company.logoFileId ? `/api/files/${company.logoFileId}` : null;

  return (
    <div className="flex h-screen bg-[#fdfbf7] text-gray-900 overflow-hidden font-sans">
      {/* SIDEBAR */}
      <aside className="w-64 border-r border-gray-200 bg-white flex flex-col justify-between shrink-0 hidden md:flex">
        <div className="flex flex-col flex-1 overflow-y-auto">
          {/* Company branding header */}
          <div className="p-5 border-b border-gray-100 flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gray-50 border border-gray-200 flex items-center justify-center overflow-hidden shrink-0">
              {logoUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={logoUrl} alt="Logo" className="w-full h-full object-contain" />
              ) : (
                <Building2 className="text-neutral-500" size={18} />
              )}
            </div>
            <div className="overflow-hidden">
              <h2 className="font-bold text-sm truncate text-gray-900">{company.name}</h2>
              <span className="text-xs text-gray-500 font-mono capitalize">
                {membership.role}
              </span>
            </div>
          </div>

          {/* Navigation Links — client component for active state */}
          <DashboardNavLinks companySlug={companySlug} />
        </div>

        {/* Footer Actions */}
        <div className="p-4 border-t border-gray-100 space-y-2">
          {/* Link to public Careers site */}
          <a
            href={`/careers/${companySlug}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-between w-full px-4 py-2.5 rounded-lg border border-gray-200 bg-gray-50 text-xs font-semibold text-gray-700 hover:text-black hover:bg-gray-100 transition-all"
          >
            <span className="flex items-center gap-1.5">Careers Site</span>
            <ExternalLink size={12} />
          </a>

          {/* User Profile / Logout */}
          <div className="flex items-center justify-between p-2 rounded-xl bg-gray-50">
            <div className="flex items-center gap-2 overflow-hidden">
              <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-600 font-bold text-xs flex items-center justify-center shrink-0 uppercase">
                {session.user.name.charAt(0)}
              </div>
              <div className="overflow-hidden">
                <p className="text-xs font-bold truncate leading-none mb-1 text-gray-900">
                  {session.user.name}
                </p>
                <span className="text-[10px] text-gray-500 truncate block">
                  {session.user.email}
                </span>
              </div>
            </div>
            <SignOutButton />
          </div>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* MOBILE HEADER */}
        <header className="h-14 border-b border-gray-200 bg-white flex items-center justify-between px-5 md:hidden shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gray-50 border border-gray-200 flex items-center justify-center overflow-hidden">
              {logoUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={logoUrl} alt="Logo" className="w-full h-full object-contain" />
              ) : (
                <Building2 size={16} />
              )}
            </div>
            <span className="font-bold text-sm">{company.name}</span>
          </div>

          <div className="flex items-center gap-4 text-gray-600">
            <a href={`/dashboard/${companySlug}/candidates`} title="Candidates">
              <Users size={18} />
            </a>
            <a href={`/dashboard/${companySlug}/jobs`} title="Jobs">
              <Briefcase size={18} />
            </a>
            <a href={`/dashboard/${companySlug}/settings`} title="Settings">
              <Settings size={18} />
            </a>
            <SignOutButton />
          </div>
        </header>

        {/* WORKSPACE CONTENT AREA */}
        <main className="flex-1 overflow-hidden bg-[#fdfbf7] relative">
          {children}
        </main>
      </div>
    </div>
  );
}
