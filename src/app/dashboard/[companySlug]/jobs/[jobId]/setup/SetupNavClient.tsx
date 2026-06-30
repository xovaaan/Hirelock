"use client";

import Link from "next/link";
import { usePathname, useParams } from "next/navigation";
import { ChevronRight } from "lucide-react";

export default function SetupNavClient() {
  const pathname = usePathname();
  const params = useParams();
  
  const companySlug = params.companySlug as string;
  const jobId = params.jobId as string;
  
  const baseUrl = `/dashboard/${companySlug}/jobs/${jobId}/setup`;

  const navItems = [
    { label: "Job details", href: `${baseUrl}/details` },
    { label: "Job description", href: `${baseUrl}/description` },
    { label: "Application form", href: `${baseUrl}/application` },
    { label: "Document template", href: `${baseUrl}/documents` },
    { label: "Hiring stages", href: `${baseUrl}/stages` },
    { label: "Hiring team", href: `${baseUrl}/team` },
    { label: "Automations", href: `${baseUrl}/automations` },
  ];

  return (
    <nav className="flex-1 py-6 px-3 space-y-1">
      {navItems.map((item) => {
        const isActive = pathname.includes(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            className={`flex items-center justify-between px-3 py-2.5 rounded-lg text-sm transition-colors ${
              isActive
                ? "bg-gray-100 text-gray-900 font-semibold"
                : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
            }`}
          >
            {item.label}
            {isActive && <ChevronRight size={14} className="text-gray-400" />}
          </Link>
        );
      })}
    </nav>
  );
}
