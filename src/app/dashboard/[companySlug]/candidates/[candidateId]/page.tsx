import { notFound } from "next/navigation";
import Link from "next/link";
import { db } from "@/db";
import { candidates } from "@/db/schema";
import { eq } from "drizzle-orm";
import {
  FileText,
  Mail,
  Calendar,
  Layers,
  ArrowLeft,
  UserCheck,
  FileSignature,
  Download,
  Phone,
} from "lucide-react";
import CandidateNoteForm from "./CandidateNoteForm";

export default async function CandidateDetailPage({
  params,
}: {
  params: Promise<{ companySlug: string; candidateId: string }>;
}) {
  const { companySlug, candidateId } = await params;

  // 1. Fetch Candidate details with relations
  const candidate = await db.query.candidates.findFirst({
    where: eq(candidates.id, candidateId),
    with: {
      job: {
        with: {
          company: true,
        },
      },
      resume: true,
      notes: {
        with: {
          author: true,
        },
        orderBy: (notes, { desc }) => [desc(notes.createdAt)],
      },
      activities: {
        with: {
          user: true,
        },
        orderBy: (act, { desc }) => [desc(act.createdAt)],
      },
    },
  });

  if (!candidate || candidate.job.company.slug !== companySlug) {
    notFound();
  }

  // Parse custom questions answers
  let answers: Record<string, string> = {};
  try {
    answers = typeof candidate.customAnswers === "string"
      ? JSON.parse(candidate.customAnswers)
      : candidate.customAnswers || {};
  } catch {
    answers = {};
  }

  // Parse job custom schema to show questions label properly
  let formSchema: any[] = [];
  try {
    formSchema = typeof candidate.job.applicationFormSchema === "string"
      ? JSON.parse(candidate.job.applicationFormSchema)
      : candidate.job.applicationFormSchema || [];
  } catch {
    formSchema = [];
  }

  return (
    <div className="h-full overflow-y-auto">
    <div className="p-6 md:p-10 max-w-7xl mx-auto space-y-6">
      {/* Back Button */}
      <Link
        href={`/dashboard/${companySlug}/candidates`}
        className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-gray-900 transition-colors font-medium"
      >
        <ArrowLeft size={16} /> Back to Pipeline
      </Link>

      {/* Header Profile */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-gray-900">{candidate.name}</h1>
          <p className="text-sm text-gray-500 mt-1.5 flex flex-wrap items-center gap-3">
            <span className="flex items-center gap-1 text-gray-600">
              <Mail size={14} className="text-gray-400" />
              {candidate.email}
            </span>
            {candidate.phone && (
              <>
                <span className="text-gray-300">•</span>
                <span className="flex items-center gap-1 text-gray-600">
                  <Phone size={14} className="text-gray-400" />
                  {candidate.phone}
                </span>
              </>
            )}
            <span className="text-gray-300">•</span>
            <span className="flex items-center gap-1 text-gray-600">
              <Layers size={14} className="text-gray-400" />
              Applied for <strong className="text-gray-800">{candidate.job.title}</strong>
            </span>
            <span className="text-gray-300">•</span>
            <span className="flex items-center gap-1 text-gray-600">
              <Calendar size={14} className="text-gray-400" />
              {new Date(candidate.createdAt).toLocaleDateString()}
            </span>
          </p>
        </div>

        <div className="flex items-center gap-2 bg-gray-50 border border-gray-200 px-4 py-2 rounded-xl">
          <span className="text-xs font-bold text-gray-500 uppercase">Stage:</span>
          <span className="badge bg-blue-100 text-blue-700 font-bold border-none capitalize shadow-sm">
            {candidate.stage}
          </span>
        </div>
      </div>

      {/* Grid Layout */}
      <div className="grid lg:grid-cols-3 gap-8">
        {/* Left 2 Columns: Application & Resume */}
        <div className="lg:col-span-2 space-y-6">
          {/* Custom Questions Answers */}
          {formSchema.length > 0 && (
            <div className="bg-white border border-gray-200 p-6 rounded-2xl space-y-4 shadow-sm">
              <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2 border-b border-gray-100 pb-2.5">
                <FileSignature size={18} className="text-blue-500" /> Application Form Details
              </h3>
              <div className="space-y-4">
                {formSchema.map((q) => {
                  const val = answers[q.id] || answers[q.label] || "Not answered";
                  return (
                    <div key={q.id} className="space-y-1.5">
                      <p className="text-xs text-gray-500 font-bold uppercase">{q.label}</p>
                      <p className="text-sm text-gray-800 bg-gray-50 p-3 rounded-lg border border-gray-100 shadow-sm">
                        {val}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Cover Letter */}
          {candidate.coverLetter && (
            <div className="bg-white border border-gray-200 p-6 rounded-2xl space-y-3 shadow-sm">
              <h3 className="text-lg font-bold text-gray-900 border-b border-gray-100 pb-2.5">Cover Letter</h3>
              <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-line bg-gray-50 p-4 rounded-xl border border-gray-100 shadow-sm">
                {candidate.coverLetter}
              </p>
            </div>
          )}

          {/* Resume Viewer */}
          <div className="bg-white border border-gray-200 p-6 rounded-2xl space-y-4 shadow-sm">
            <div className="flex justify-between items-center border-b border-gray-100 pb-2.5">
              <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                <FileText size={18} className="text-blue-500" /> Resume / CV Document
              </h3>
              {candidate.resume && (
                <a
                  href={`/api/files/${candidate.resume.id}`}
                  download={candidate.resume.name}
                  className="btn btn-xs bg-white hover:bg-gray-50 text-gray-700 border-gray-300 rounded shadow-sm"
                >
                  <Download size={12} /> Download
                </a>
              )}
            </div>

            {candidate.resume ? (
              <div className="rounded-xl overflow-hidden border border-gray-200 bg-gray-100 shadow-inner">
                {candidate.resume.mimeType === "application/pdf" ? (
                  <iframe
                    src={`/api/files/${candidate.resume.id}#toolbar=0`}
                    className="w-full h-[600px] border-none"
                    title="Resume PDF"
                  />
                ) : (
                  <div className="p-8 text-center text-gray-500">
                    <p className="mb-4">This resume file is stored in your database.</p>
                    <a
                      href={`/api/files/${candidate.resume.id}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-sm btn-outline border-gray-300 text-gray-700 hover:bg-gray-50 rounded-lg inline-flex items-center gap-1.5 shadow-sm"
                    >
                      <Download size={14} /> Open Resume in New Tab
                    </a>
                  </div>
                )}
              </div>
            ) : (
              <div className="p-8 text-center border border-dashed border-gray-300 bg-gray-50 rounded-xl text-gray-500 font-medium">
                No resume file uploaded by applicant
              </div>
            )}
          </div>
        </div>

        {/* Right 1 Column: Notes & Activity */}
        <div className="space-y-6">
          {/* Notes Card */}
          <div className="bg-white border border-gray-200 p-6 rounded-2xl space-y-5 shadow-sm">
            <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
              <UserCheck size={18} className="text-indigo-500" /> Teammate Reviews
            </h3>

            {/* Note Submitting Form */}
            <CandidateNoteForm candidateId={candidate.id} />

            {/* Notes List */}
            <div className="space-y-4 pt-3 border-t border-gray-100 max-h-[350px] overflow-y-auto pr-1">
              {candidate.notes.length === 0 ? (
                <p className="text-xs text-gray-500 text-center font-medium">
                  No internal reviews written yet. Add notes to share feedback.
                </p>
              ) : (
                candidate.notes.map((note) => (
                  <div key={note.id} className="bg-gray-50 p-3 rounded-lg border border-gray-200 space-y-1.5 shadow-sm">
                    <div className="flex justify-between items-center text-[10px] text-gray-500 font-bold uppercase">
                      <span>{note.author.name}</span>
                      <span>{new Date(note.createdAt).toLocaleDateString()}</span>
                    </div>
                    <p className="text-xs text-gray-800 whitespace-pre-line leading-relaxed font-medium">
                      {note.noteText}
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Activity Logs */}
          <div className="bg-white border border-gray-200 p-6 rounded-2xl space-y-4 shadow-sm">
            <h3 className="text-lg font-bold text-gray-900">Pipeline Activity</h3>
            <div className="space-y-4 max-h-[300px] overflow-y-auto pr-1">
              {candidate.activities.map((act) => (
                <div key={act.id} className="relative pl-4 border-l border-gray-200 py-0.5">
                  <div className="absolute left-[-4.5px] top-2 w-2 h-2 rounded-full bg-blue-500" />
                  <p className="text-xs font-bold text-gray-800">{act.actionText}</p>
                  <span className="text-[10px] text-gray-500 mt-1 block">
                    {act.user ? `by ${act.user.name} • ` : ""}
                    {new Date(act.createdAt).toLocaleDateString()}{" "}
                    {new Date(act.createdAt).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
      </div>
    </div>
  );
}
