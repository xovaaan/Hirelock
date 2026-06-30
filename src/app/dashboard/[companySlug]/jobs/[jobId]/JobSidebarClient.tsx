"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Settings, Share2, Inbox, Folder } from "lucide-react";

interface JobSidebarClientProps {
  companySlug: string;
  jobId: string;
  stages: string[];
  candidateCount: number;
}

export default function JobSidebarClient({ companySlug, jobId, stages, candidateCount }: JobSidebarClientProps) {
  const pathname = usePathname();

  const isSetupActive = pathname.includes(`/dashboard/${companySlug}/jobs/${jobId}/setup`);
  
  return (
    <div className="flex-1 flex flex-col py-4 overflow-y-auto">
      {/* Pipeline Stages */}
      <div className="space-y-0.5 px-3 mb-8">
        {stages.map((stage, idx) => {
          // Just mock icons for stages
          let Icon = Folder;
          if (stage === "Inbox") Icon = Inbox;
          return (
            <Link
              key={stage}
              href={`/dashboard/${companySlug}/candidates?jobId=${jobId}&stage=${stage}`}
              className="flex items-center justify-between px-3 py-2 rounded-lg text-sm text-gray-700 hover:bg-gray-200 transition-colors"
            >
              <div className="flex items-center gap-3">
                <Icon size={16} className="text-gray-400" />
                <span className="font-medium">{stage}</span>
              </div>
              <span className="text-xs text-gray-400 font-mono">
                {idx === 0 ? candidateCount : 0}
              </span>
            </Link>
          );
        })}
      </div>

      {/* Settings Links */}
      <div className="space-y-0.5 px-3">
        <Link
          href={`/dashboard/${companySlug}/jobs/${jobId}/setup/details`}
          className={`flex items-center justify-between px-3 py-2 rounded-lg text-sm transition-colors ${
            isSetupActive ? "bg-white border border-gray-200 shadow-sm text-gray-900 font-bold" : "text-gray-700 hover:bg-gray-200 font-medium"
          }`}
        >
          <div className="flex items-center gap-3">
            <Settings size={16} className={isSetupActive ? "text-gray-900" : "text-gray-400"} />
            <span>Job setup</span>
          </div>
        </Link>
        <button
          className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm text-gray-700 hover:bg-gray-200 transition-colors font-medium cursor-not-allowed opacity-50"
        >
          <div className="flex items-center gap-3">
            <Share2 size={16} className="text-gray-400" />
            <span>Distribution</span>
          </div>
        </button>
      </div>
    </div>
  );
}
