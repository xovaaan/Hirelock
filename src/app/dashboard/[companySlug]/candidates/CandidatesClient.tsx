"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Search,
  Filter,
  Calendar,
  Mail,
  Loader2,
  ExternalLink,
  Users,
} from "lucide-react";
import { updateCandidateStage } from "@/app/actions";

interface Job {
  id: string;
  title: string;
}

interface Candidate {
  id: string;
  jobId: string;
  name: string;
  email: string;
  stage: string;
  createdAt: Date;
  job: Job;
}

interface CandidatesClientProps {
  companySlug: string;
  jobs: Job[];
  jobStagesMap: Record<string, string[]>;
  activeStages: string[];
  initialCandidates: Candidate[];
  initialJobId: string;
  initialStage?: string;
}

// Color palette for pipeline stage dots
const STAGE_COLORS = [
  "bg-blue-400",
  "bg-violet-400",
  "bg-amber-400",
  "bg-orange-400",
  "bg-green-400",
  "bg-emerald-500",
  "bg-red-400",
  "bg-pink-400",
  "bg-cyan-400",
  "bg-teal-400",
];

export default function CandidatesClient({
  companySlug,
  jobs,
  jobStagesMap,
  activeStages,
  initialCandidates,
  initialJobId,
  initialStage,
}: CandidatesClientProps) {
  const router = useRouter();
  const [candidates, setCandidates] = useState<Candidate[]>(initialCandidates);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedJobId, setSelectedJobId] = useState(initialJobId || "all");
  const [movingId, setMovingId] = useState<string | null>(null);
  const [dragOverStage, setDragOverStage] = useState<string | null>(null);

  // Current stages depend on selected job
  const currentStages =
    selectedJobId !== "all" && jobStagesMap[selectedJobId]
      ? jobStagesMap[selectedJobId]
      : activeStages;

  // Filter candidates based on search & job select
  const filteredCandidates = candidates.filter((c) => {
    const matchesSearch =
      c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.email.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesJob = selectedJobId === "all" || c.jobId === selectedJobId;
    return matchesSearch && matchesJob;
  });

  const handleJobChange = (jobId: string) => {
    setSelectedJobId(jobId);
  };

  // Handle stage change
  const handleMoveStage = async (candidateId: string, newStage: string) => {
    setMovingId(candidateId);
    try {
      await updateCandidateStage(candidateId, newStage);
      setCandidates((prev) =>
        prev.map((c) => (c.id === candidateId ? { ...c, stage: newStage } : c))
      );
      router.refresh();
    } catch (err) {
      console.error("Failed to move candidate stage", err);
    } finally {
      setMovingId(null);
    }
  };

  // HTML5 Drag and Drop handlers
  const handleDragStart = (e: React.DragEvent, id: string) => {
    e.dataTransfer.setData("candidateId", id);
  };

  const handleDragOver = (e: React.DragEvent, stage: string) => {
    e.preventDefault();
    setDragOverStage(stage);
  };

  const handleDragLeave = () => {
    setDragOverStage(null);
  };

  const handleDrop = async (e: React.DragEvent, targetStage: string) => {
    e.preventDefault();
    setDragOverStage(null);
    const candidateId = e.dataTransfer.getData("candidateId");
    if (!candidateId) return;

    const candidate = candidates.find((c) => c.id === candidateId);
    if (candidate && candidate.stage !== targetStage) {
      await handleMoveStage(candidateId, targetStage);
    }
  };

  return (
    <div className="flex-1 flex flex-col space-y-6 overflow-hidden">
      {/* Top Filter Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 shrink-0">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-gray-900">Hiring Pipeline</h1>
          <p className="text-gray-500 mt-1">
            Drag candidates across columns or click on them to review details and resumes.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Search bar */}
          <div className="relative">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search candidates..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="input input-sm bg-white border border-gray-200 text-gray-900 pl-9 w-60 focus:border-blue-500 focus:outline-none rounded-lg"
            />
          </div>

          {/* Job Filter dropdown */}
          <div className="flex items-center gap-2">
            <Filter size={14} className="text-gray-400" />
            <select
              value={selectedJobId}
              onChange={(e) => handleJobChange(e.target.value)}
              className="select select-sm bg-white border border-gray-200 text-gray-900 focus:border-blue-500 focus:outline-none rounded-lg"
            >
              <option value="all">All Job Postings</option>
              {jobs.map((j) => (
                <option key={j.id} value={j.id}>
                  {j.title}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Empty state */}
      {candidates.length === 0 && (
        <div className="flex-1 flex flex-col items-center justify-center text-center py-20">
          <div className="w-16 h-16 rounded-2xl bg-gray-100 flex items-center justify-center mb-4">
            <Users size={28} className="text-gray-400" />
          </div>
          <h3 className="text-xl font-bold text-gray-900 mb-2">No candidates yet</h3>
          <p className="text-gray-500 text-sm max-w-xs">
            Share your job postings and candidates who apply will appear here in the pipeline.
          </p>
        </div>
      )}

      {/* Kanban Pipeline Columns */}
      {candidates.length > 0 && (
        <div className="flex-1 overflow-x-auto pb-4 flex gap-4 items-start">
          {currentStages.map((stage, idx) => {
            const stageCandidates = filteredCandidates.filter((c) => c.stage === stage);
            const dotColor = STAGE_COLORS[idx % STAGE_COLORS.length];
            const isDragTarget = dragOverStage === stage;

            return (
              <div
                key={stage}
                onDragOver={(e) => handleDragOver(e, stage)}
                onDragLeave={handleDragLeave}
                onDrop={(e) => handleDrop(e, stage)}
                className={`w-72 shrink-0 rounded-2xl p-4 flex flex-col transition-all ${
                  isDragTarget
                    ? "bg-blue-50 border-2 border-blue-300 shadow-sm"
                    : "bg-gray-50/50 border border-gray-200"
                }`}
              >
                {/* Column Header */}
                <div className="flex justify-between items-center mb-4 border-b border-gray-200 pb-2.5">
                  <div className="flex items-center gap-2">
                    <span className={`w-2 h-2 rounded-full ${dotColor}`} />
                    <h3 className="font-bold text-sm text-gray-700">
                      {stage}
                    </h3>
                  </div>
                  <span className="badge badge-sm badge-ghost font-mono border-gray-200 text-gray-500 font-semibold px-2">
                    {stageCandidates.length}
                  </span>
                </div>

                {/* Candidates Stack */}
                <div className="flex-1 space-y-3 min-h-[300px]">
                  {stageCandidates.length === 0 ? (
                    <div
                      className={`h-24 border border-dashed rounded-xl flex items-center justify-center text-xs font-medium transition-all ${
                        isDragTarget
                          ? "border-blue-300 text-blue-400 bg-blue-50/50"
                          : "border-gray-300 text-gray-400 bg-gray-50/50"
                      }`}
                    >
                      Drop here
                    </div>
                  ) : (
                    stageCandidates.map((candidate) => {
                      const isMoving = movingId === candidate.id;

                      return (
                        <div
                          key={candidate.id}
                          draggable
                          onDragStart={(e) => handleDragStart(e, candidate.id)}
                          className={`card bg-white border border-gray-200 hover:border-gray-300 shadow-sm p-4 rounded-xl cursor-grab active:cursor-grabbing transition-all hover:-translate-y-0.5 relative group ${
                            isMoving ? "opacity-50 pointer-events-none scale-95" : ""
                          }`}
                        >
                          {isMoving && (
                            <div className="absolute inset-0 bg-white/60 rounded-xl flex items-center justify-center z-10 backdrop-blur-[1px]">
                              <Loader2 className="animate-spin text-blue-500" size={16} />
                            </div>
                          )}

                          <div className="flex justify-between items-start gap-2 mb-2">
                            <h4 className="font-bold text-sm text-gray-900 group-hover:text-blue-600 transition-colors leading-tight">
                              <Link href={`/dashboard/${companySlug}/candidates/${candidate.id}`}>
                                {candidate.name}
                              </Link>
                            </h4>
                            <Link
                              href={`/dashboard/${companySlug}/candidates/${candidate.id}`}
                              className="text-gray-400 hover:text-gray-900 transition-colors opacity-0 group-hover:opacity-100 shrink-0 mt-0.5"
                            >
                              <ExternalLink size={12} />
                            </Link>
                          </div>

                          {/* Job Badge */}
                          <div className="text-[10px] bg-gray-100 border border-gray-200 text-gray-600 px-2 py-0.5 rounded w-max mb-3 font-semibold uppercase truncate max-w-full">
                            {candidate.job.title}
                          </div>

                          <div className="space-y-1.5 text-xs text-gray-500 font-medium">
                            <div className="flex items-center gap-1.5">
                              <Mail size={12} className="text-gray-400 shrink-0" />
                              <span className="truncate">{candidate.email}</span>
                            </div>
                            <div className="flex items-center gap-1.5">
                              <Calendar size={12} className="text-gray-400 shrink-0" />
                              <span>
                                {new Date(candidate.createdAt).toLocaleDateString("en-US", {
                                  month: "short",
                                  day: "numeric",
                                  year: "numeric",
                                })}
                              </span>
                            </div>
                          </div>

                          {/* Quick Stage Move Dropdown */}
                          <div className="mt-4 pt-3 border-t border-gray-100 flex justify-between items-center">
                            <span className="text-[10px] text-gray-400 font-bold uppercase">
                              Move to
                            </span>
                            <select
                              value={candidate.stage}
                              onChange={(e) => handleMoveStage(candidate.id, e.target.value)}
                              className="select select-xs bg-gray-50 border-gray-200 text-[10px] text-gray-600 focus:outline-none rounded"
                            >
                              {currentStages.map((s) => (
                                <option key={s} value={s}>
                                  {s}
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
