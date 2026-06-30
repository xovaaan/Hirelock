"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Briefcase,
  MapPin,
  Clock,
  Plus,
  Eye,
  Edit2,
  Check,
  Loader2,
  Copy,
} from "lucide-react";
import { createJobPost } from "@/app/actions";

interface Job {
  id: string;
  companyId: string;
  title: string;
  description: string;
  department: string;
  location: string;
  type: string;
  status: string;
  applicationFormSchema: any;
  createdAt: Date;
  candidates?: any[];
}

interface JobsClientProps {
  companyId: string;
  companySlug: string;
  initialJobs: Job[];
}

export default function JobsClient({
  companyId,
  companySlug,
  initialJobs,
}: JobsClientProps) {
  const router = useRouter();
  const [jobsList] = useState<Job[]>(initialJobs);
  const [copiedJobId, setCopiedJobId] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);

  // Copy job link to clipboard
  const handleCopyLink = (jobId: string) => {
    const url = `${window.location.origin}/careers/${companySlug}/jobs/${jobId}`;
    navigator.clipboard.writeText(url).then(() => {
      setCopiedJobId(jobId);
      setTimeout(() => setCopiedJobId(null), 2000);
    });
  };

  // Create a quick draft and route to setup
  const handleCreateJob = async () => {
    setCreating(true);
    try {
      const newJob = await createJobPost(companyId, {
        title: "Untitled Job",
        description: "",
        department: "Engineering",
        location: "Remote",
        type: "Full-time",
        status: "draft",
        applicationFormSchema: [],
      });
      router.push(`/dashboard/${companySlug}/jobs/${newJob.id}/setup/details`);
    } catch (err) {
      console.error(err);
      setCreating(false);
    }
  };

  const handleEditJob = (jobId: string) => {
    router.push(`/dashboard/${companySlug}/jobs/${jobId}/setup/details`);
  };

  return (
    <div className="space-y-6">
      {/* Header section */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-gray-900">Active Listings</h1>
          <p className="text-gray-500 mt-1">
            Publish jobs, build custom application forms, and distribute them online.
          </p>
        </div>
        <button
          onClick={handleCreateJob}
          disabled={creating}
          className="btn bg-[#0a0a0a] hover:bg-gray-800 text-white border-none rounded-xl flex items-center gap-2 shadow-sm"
        >
          {creating ? <Loader2 size={16} className="animate-spin" /> : <Plus size={16} />} 
          Publish New Job
        </button>
      </div>

      {/* Jobs Table */}
      {jobsList.length === 0 ? (
        <div className="border border-gray-200 rounded-2xl p-12 text-center bg-white shadow-sm">
          <Briefcase className="mx-auto text-gray-400 mb-4" size={40} />
          <h3 className="text-lg font-bold text-gray-900">No jobs published yet</h3>
          <p className="text-gray-500 text-sm max-w-sm mx-auto mt-2">
            Build your first recruiting listing and publish it on your company careers site in minutes.
          </p>
          <button
            onClick={handleCreateJob}
            disabled={creating}
            className="btn btn-sm bg-[#0a0a0a] border-none text-white mt-6 rounded-lg shadow-sm"
          >
            {creating ? <Loader2 size={14} className="animate-spin" /> : "Create Job Post"}
          </button>
        </div>
      ) : (
        <div className="overflow-x-auto border border-gray-200 rounded-2xl bg-white shadow-sm">
          <table className="table w-full text-gray-700">
            <thead>
              <tr className="border-b border-gray-200 text-gray-500 bg-gray-50/50">
                <th className="font-semibold">Role / Title</th>
                <th className="font-semibold">Department</th>
                <th className="font-semibold">Location</th>
                <th className="font-semibold">Type</th>
                <th className="font-semibold">Status</th>
                <th className="font-semibold">Candidates</th>
                <th className="font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {jobsList.map((job) => (
                <tr key={job.id} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                  <td className="font-bold text-gray-900 py-4">
                    <div>{job.title}</div>
                    <span className="text-[10px] text-gray-500 font-mono font-normal">
                      ID: {job.id.substring(0, 8)}
                    </span>
                  </td>
                  <td>
                    <span className="badge badge-outline border-gray-200 text-gray-600 text-xs font-medium bg-white">
                      {job.department}
                    </span>
                  </td>
                  <td>
                    <div className="flex items-center gap-1.5 text-sm text-gray-600">
                      <MapPin size={14} className="text-gray-400" />
                      {job.location}
                    </div>
                  </td>
                  <td>
                    <div className="flex items-center gap-1.5 text-sm text-gray-600">
                      <Clock size={14} className="text-gray-400" />
                      {job.type}
                    </div>
                  </td>
                  <td>
                    <span
                      className={`badge badge-sm font-semibold rounded-full border-none px-2.5 ${
                        job.status === "active"
                          ? "bg-green-100 text-green-700"
                          : job.status === "draft"
                          ? "bg-yellow-100 text-yellow-700"
                          : "bg-red-100 text-red-700"
                      }`}
                    >
                      {job.status}
                    </span>
                  </td>
                  <td className="font-semibold text-gray-900">
                    {job.candidates ? job.candidates.length : 0}
                  </td>
                  <td className="text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => handleCopyLink(job.id)}
                        className="btn btn-square btn-ghost btn-sm text-gray-500 hover:text-green-600 hover:bg-gray-100 transition-colors"
                        title="Copy application link"
                      >
                        {copiedJobId === job.id ? (
                          <Check size={16} className="text-green-600" />
                        ) : (
                          <Copy size={16} />
                        )}
                      </button>
                      <a
                        href={`/careers/${companySlug}/jobs/${job.id}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn-square btn-ghost btn-sm text-gray-500 hover:text-blue-600 hover:bg-gray-100"
                        title="View job posting"
                      >
                        <Eye size={16} />
                      </a>
                      <button
                        onClick={() => handleEditJob(job.id)}
                        className="btn btn-square btn-ghost btn-sm text-gray-500 hover:text-blue-600 hover:bg-gray-100"
                        title="Edit Job setup"
                      >
                        <Edit2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
