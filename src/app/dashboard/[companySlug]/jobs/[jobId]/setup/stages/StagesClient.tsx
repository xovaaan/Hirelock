"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { updateJobPost } from "@/app/actions";
import { Loader2, Check, GripVertical, MoreVertical, Plus } from "lucide-react";

interface StagesClientProps {
  companyId: string;
  job: {
    id: string;
    title: string;
    department: string;
    type: string;
    location: string;
    description: string;
    status: string;
    hiringStages: any;
  };
  stageCounts: Record<string, number>;
}

export default function StagesClient({ companyId, job, stageCounts }: StagesClientProps) {
  const router = useRouter();

  // Parse stages
  let initialStages: string[] = ["Inbox", "Screen", "Interview", "Decide", "Offer", "Hired", "Archived"];
  try {
    const parsedStages = typeof job.hiringStages === "string"
      ? JSON.parse(job.hiringStages)
      : job.hiringStages;
    if (Array.isArray(parsedStages) && parsedStages.length > 0) {
      initialStages = parsedStages;
    }
  } catch {}

  const [stages, setStages] = useState(initialStages);
  const [newStage, setNewStage] = useState("");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSaved(false);

    try {
      await updateJobPost(job.id, companyId, {
        title: job.title,
        department: job.department,
        type: job.type,
        location: job.location,
        status: job.status,
        description: job.description,
        hiringStages: stages,
      });
      setSaved(true);
      router.refresh();
      setTimeout(() => setSaved(false), 3000);
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  const handleAddStage = () => {
    if (newStage.trim() && !stages.includes(newStage.trim())) {
      setStages([...stages, newStage.trim()]);
      setNewStage("");
    }
  };

  const handleRemoveStage = (stage: string) => {
    if (stageCounts[stage] > 0) {
      alert(`Cannot remove "${stage}" because it contains ${stageCounts[stage]} candidates.`);
      return;
    }
    setStages(stages.filter((s) => s !== stage));
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-gray-900">Hiring stages</h1>
        <p className="text-gray-500 mt-1">
          Here&apos;s where you can manage the hiring stages for this job. You can customize the pipeline to fit your hiring process.
        </p>
      </div>

      <form onSubmit={handleSave} className="space-y-8">
        
        <div className="border border-gray-200 rounded-xl overflow-hidden bg-white shadow-sm">
          {stages.map((stage, idx) => (
            <div
              key={stage}
              className={`flex items-center justify-between p-4 bg-white ${
                idx !== stages.length - 1 ? "border-b border-gray-100" : ""
              }`}
            >
              <div className="flex items-center gap-4">
                <GripVertical size={16} className="text-gray-300 cursor-grab" />
                <div>
                  <h3 className="font-semibold text-gray-900">{stage}</h3>
                  <p className="text-xs text-gray-500">
                    {stageCounts[stage] || 0} candidate{stageCounts[stage] !== 1 ? "s" : ""}
                  </p>
                </div>
              </div>
              
              <div className="dropdown dropdown-end">
                <div tabIndex={0} role="button" className="btn btn-ghost btn-xs btn-circle text-gray-400">
                  <MoreVertical size={14} />
                </div>
                <ul tabIndex={0} className="dropdown-content z-[1] menu p-2 shadow bg-white rounded-box w-32 border border-gray-100">
                  <li>
                    <button type="button" onClick={() => handleRemoveStage(stage)} className="text-red-600">
                      Remove
                    </button>
                  </li>
                </ul>
              </div>
            </div>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <input
            type="text"
            placeholder="New stage name"
            value={newStage}
            onChange={(e) => setNewStage(e.target.value)}
            className="input input-sm input-bordered bg-white border-gray-300 text-gray-900 rounded w-64"
          />
          <button
            type="button"
            onClick={handleAddStage}
            disabled={!newStage.trim()}
            className="btn btn-sm bg-gray-100 hover:bg-gray-200 text-gray-800 border-none rounded shadow-sm flex items-center gap-1"
          >
            <Plus size={14} /> Add additional stage
          </button>
        </div>

        <div className="pt-6 border-t border-gray-200 flex items-center gap-4">
          <button
            type="submit"
            disabled={saving}
            className="btn bg-[#0a0a0a] hover:bg-gray-800 text-white border-none px-6 rounded flex items-center gap-2 shadow-sm font-semibold"
          >
            {saving ? (
              <Loader2 size={16} className="animate-spin" />
            ) : (
              "Save changes"
            )}
          </button>
          {saved && (
            <span className="flex items-center gap-1.5 text-sm text-green-600 font-medium animate-in fade-in zoom-in">
              <Check size={16} /> Saved
            </span>
          )}
        </div>
      </form>
    </div>
  );
}
