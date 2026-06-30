"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Users, Briefcase, Settings } from "lucide-react";

interface DashboardNavLinksProps {
  companySlug: string;
}

export default function DashboardNavLinks({ companySlug }: DashboardNavLinksProps) {
  const pathname = usePathname();

  const links = [
    {
      href: `/dashboard/${companySlug}/candidates`,
      label: "Candidates",
      icon: Users,
      match: `/dashboard/${companySlug}/candidates`,
    },
    {
      href: `/dashboard/${companySlug}/jobs`,
      label: "Jobs",
      icon: Briefcase,
      match: `/dashboard/${companySlug}/jobs`,
    },
    {
      href: `/dashboard/${companySlug}/settings`,
      label: "Brand Settings",
      icon: Settings,
      match: `/dashboard/${companySlug}/settings`,
    },
  ];

  return (
    <nav className="p-3 space-y-1 flex-1">
      {links.map(({ href, label, icon: Icon, match }) => {
        const isActive = pathname.startsWith(match);
        return (
          <Link
            key={href}
            href={href}
            className={`flex items-center gap-3 px-4 py-2.5 rounded-xl transition-all text-sm font-medium ${
              isActive
                ? "bg-gray-100 text-gray-900 font-semibold"
                : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
            }`}
          >
            <Icon
              size={17}
              className={isActive ? "text-gray-900" : "text-gray-400"}
            />
            <span>{label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
