"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { updateJobPost } from "@/app/actions";
import { Loader2, Check, AlertCircle, Copy } from "lucide-react";

interface DetailsClientProps {
  companyId: string;
  companySlug: string;
  job: {
    id: string;
    title: string;
    department: string;
    type: string;
    location: string;
    description: string;
    status: string;
    slug?: string | null;
  };
}

function toSlug(str: string) {
  return str
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .substring(0, 80);
}

export default function DetailsClient({ companyId, companySlug, job }: DetailsClientProps) {
  const router = useRouter();

  const [title, setTitle] = useState(job.title);
  const [department, setDepartment] = useState(job.department);
  const [type, setType] = useState(job.type);
  const [location, setLocation] = useState(job.location);
  const [status, setStatus] = useState(job.status);
  const [slug, setSlug] = useState(job.slug || "");
  const [copied, setCopied] = useState(false);

  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  const publicUrl = slug
    ? `${typeof window !== "undefined" ? window.location.origin : ""}/careers/${companySlug}/jobs/${slug}`
    : "";

  const handleTitleChange = (val: string) => {
    setTitle(val);
    // Auto-generate slug from title if slug is currently empty or was auto-generated
    if (!job.slug) {
      setSlug(toSlug(val));
    }
  };

  const handleSlugChange = (val: string) => {
    setSlug(toSlug(val));
  };

  const handleCopy = () => {
    if (!publicUrl) return;
    navigator.clipboard.writeText(publicUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSaved(false);
    setError("");

    try {
      await updateJobPost(job.id, companyId, {
        title,
        department,
        type,
        location,
        status,
        description: job.description,
        slug: slug.trim() || null,
      });
      setSaved(true);
      router.refresh();
      setTimeout(() => setSaved(false), 3000);
    } catch (err: any) {
      setError(err.message || "Failed to save. The slug may already be taken.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-gray-900">Job details</h1>
        <p className="text-gray-500 mt-1">
          Edit the general information for this job including the public URL slug for the application link.
        </p>
      </div>

      {error && (
        <div className="flex items-start gap-2 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
          <AlertCircle size={16} className="shrink-0 mt-0.5" />
          {error}
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-8">
        {/* Basic Info */}
        <div className="space-y-6">
          <h2 className="text-lg font-bold text-gray-900">Basic Information</h2>

          <div className="form-control">
            <label className="label text-gray-900 text-sm font-semibold mb-1">
              Title <span className="text-gray-400 font-normal ml-1">(required)</span>
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => handleTitleChange(e.target.value)}
              className="input input-bordered w-full bg-white border-gray-300 text-gray-900 focus:border-blue-500 focus:outline-none rounded"
            />
          </div>

          <div className="form-control">
            <label className="label text-gray-900 text-sm font-semibold mb-1 flex-col items-start gap-1">
              <span>Category</span>
            </label>
            <select
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              className="select select-bordered w-full bg-white border-gray-300 text-gray-900 focus:border-blue-500 focus:outline-none rounded"
            >
              <option>Engineering</option>
              <option>Product & Design</option>
              <option>Marketing & Sales</option>
              <option>Customer Support</option>
              <option>Operations & Finance</option>
              <option>Human Resources</option>
            </select>
          </div>

          <div className="form-control">
            <label className="label text-gray-900 text-sm font-semibold mb-1">Employment type</label>
            <select
              value={type}
              onChange={(e) => setType(e.target.value)}
              className="select select-bordered w-full bg-white border-gray-300 text-gray-900 focus:border-blue-500 focus:outline-none rounded"
            >
              <option>Full-time</option>
              <option>Part-time</option>
              <option>Contract</option>
              <option>Internship</option>
            </select>
          </div>
        </div>

        {/* Hiring Location */}
        <div className="space-y-6 pt-6 border-t border-gray-200">
          <h2 className="text-lg font-bold text-gray-900">Hiring location</h2>
          <div className="form-control">
            <label className="label text-gray-900 text-sm font-semibold mb-1">Location</label>
            <select
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="select select-bordered w-full bg-white border-gray-300 text-gray-900 focus:border-blue-500 focus:outline-none rounded"
            >
              <option>Remote</option>
              <option>Hybrid</option>
              <option>Onsite / Office</option>
            </select>
          </div>
        </div>

        {/* Publishing & Slug */}
        <div className="space-y-6 pt-6 border-t border-gray-200">
          <h2 className="text-lg font-bold text-gray-900">Publishing</h2>

          <div className="form-control">
            <label className="label text-gray-900 text-sm font-semibold mb-1">Status</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="select select-bordered w-full bg-white border-gray-300 text-gray-900 focus:border-blue-500 focus:outline-none rounded font-medium"
            >
              <option value="active">Active (Public)</option>
              <option value="draft">Draft (Hidden)</option>
              <option value="closed">Closed (Archive)</option>
            </select>
          </div>

          <div className="form-control">
            <label className="label text-gray-900 text-sm font-semibold mb-1 flex-col items-start gap-0.5">
              <span>Custom Job URL Slug</span>
              <span className="text-xs text-gray-500 font-normal">
                The public link candidates use to apply. Leave blank to use the job ID.
              </span>
            </label>
            <div className="flex items-center gap-0">
              <span className="px-3 py-2 bg-gray-100 border border-gray-300 border-r-0 rounded-l text-xs text-gray-500 font-mono whitespace-nowrap">
                /careers/{companySlug}/jobs/
              </span>
              <input
                type="text"
                placeholder="e.g. senior-frontend-engineer"
                value={slug}
                onChange={(e) => handleSlugChange(e.target.value)}
                className="input input-bordered flex-1 min-w-0 bg-white border-gray-300 text-gray-900 focus:border-blue-500 focus:outline-none rounded-none rounded-r font-mono text-sm"
              />
            </div>

            {slug && (
              <div className="mt-2 flex items-center gap-2 p-2.5 bg-blue-50 border border-blue-100 rounded-lg">
                <span className="text-xs text-blue-700 font-mono flex-1 truncate">
                  /careers/{companySlug}/jobs/{slug}
                </span>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="shrink-0 flex items-center gap-1 text-xs text-blue-600 hover:text-blue-800 font-semibold"
                >
                  {copied ? <Check size={12} className="text-green-600" /> : <Copy size={12} />}
                  {copied ? "Copied!" : "Copy"}
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="pt-6 border-t border-gray-200 flex items-center gap-4">
          <button
            type="submit"
            disabled={saving}
            className="btn bg-[#0a0a0a] hover:bg-gray-800 text-white border-none px-6 rounded flex items-center gap-2 shadow-sm font-semibold"
          >
            {saving ? <Loader2 size={16} className="animate-spin" /> : "Save changes"}
          </button>
          {saved && (
            <span className="flex items-center gap-1.5 text-sm text-green-600 font-medium">
              <Check size={16} /> Saved
            </span>
          )}
        </div>
      </form>
    </div>
  );
}
