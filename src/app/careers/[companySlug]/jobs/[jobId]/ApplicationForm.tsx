"use client";

import { useState } from "react";
import { applyForJob } from "@/app/actions";
import { Upload, CheckCircle2, AlertCircle, Loader2, FileText, Check } from "lucide-react";

interface Question {
  id: string;
  label: string;
  type: "text" | "paragraph" | "select";
  required: boolean;
  options?: string[];
}

interface ApplicationFormProps {
  jobId: string;
  formSchema: Question[];
  formConfig?: Record<string, string>;
  companySlug: string;
  primaryColor: string;
}

export default function ApplicationForm({
  jobId,
  formSchema,
  formConfig = {},
  companySlug,
  primaryColor,
}: ApplicationFormProps) {
  // Candidate info
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [coverLetter, setCoverLetter] = useState("");

  // Resume upload state
  const [resumeFileId, setResumeFileId] = useState("");
  const [resumeFileName, setResumeFileName] = useState("");
  const [uploadingResume, setUploadingResume] = useState(false);

  // Custom Answers dict
  const [customAnswers, setCustomAnswers] = useState<Record<string, string>>({});

  // UI state
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const phoneVisibility = formConfig.phone || "optional";
  const resumeVisibility = formConfig.resume || "required";
  const coverLetterVisibility = formConfig.coverLetter || "optional";

  // Resume file uploader
  const handleResumeUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 3 * 1024 * 1024) {
      setErrorMsg(`File is too large. Maximum allowed size is 3 MB.`);
      return;
    }

    const allowedTypes = [
      "application/pdf",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "application/msword",
    ];

    if (!allowedTypes.includes(file.type)) {
       setErrorMsg("Only PDF and Word documents (.pdf, .doc, .docx) are accepted for resumes.");
       return;
    }

    setUploadingResume(true);
    setErrorMsg("");

    const formData = new FormData();
    formData.append("file", file);
    formData.append("context", "resume");

    try {
      const res = await fetch("/api/files/upload", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      if (data.success) {
        setResumeFileId(data.fileId);
        setResumeFileName(file.name);
      } else {
        setErrorMsg(data.error || "Failed to upload resume.");
      }
    } catch {
      setErrorMsg("Failed to upload resume due to database error.");
    } finally {
      setUploadingResume(false);
    }
  };

  // Custom question value updater
  const handleAnswerChange = (questionId: string, value: string) => {
    setCustomAnswers((prev) => ({
      ...prev,
      [questionId]: value,
    }));
  };

  // Form submit handler
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!name.trim() || !email.trim()) {
      setErrorMsg("Full Name and Email are required.");
      return;
    }
    if (resumeVisibility === "required" && !resumeFileId) {
      setErrorMsg("Please upload your resume.");
      return;
    }
    if (phoneVisibility === "required" && !phone.trim()) {
      setErrorMsg("Phone number is required.");
      return;
    }
    if (coverLetterVisibility === "required" && !coverLetter.trim()) {
      setErrorMsg("Cover letter is required.");
      return;
    }

    setSubmitting(true);
    setErrorMsg("");

    try {
      await applyForJob(jobId, {
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim() || undefined,
        resumeFileId: resumeFileId || undefined,
        coverLetter: coverLetter.trim() || undefined,
        customAnswers,
      });

      setSubmitted(true);
    } catch (err: any) {
      setErrorMsg(err.message || "Failed to submit application.");
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="text-center py-10 space-y-4">
        <div className="w-16 h-16 rounded-full bg-green-50 border border-green-200 flex items-center justify-center mx-auto text-green-500">
          <CheckCircle2 size={32} />
        </div>
        <h3 className="font-extrabold text-xl text-gray-900">Application Submitted!</h3>
        <p className="text-sm text-gray-500 leading-relaxed">
          Your details and resume have been securely forwarded to our hiring dashboard. Thanks for applying!
        </p>
        <div className="pt-4">
          <a
            href={`/careers/${companySlug}`}
            className="btn btn-sm btn-ghost hover:bg-gray-50 border border-gray-200 rounded text-xs text-gray-600 hover:text-gray-900"
          >
            Back to Openings
          </a>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 text-left">
      {errorMsg && (
        <div className="alert alert-error bg-red-50 border border-red-200 text-red-700 text-xs flex items-start gap-2 p-3 rounded-lg">
          <AlertCircle size={14} className="shrink-0 mt-0.5" />
          <span>{errorMsg}</span>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Name */}
        <div className="form-control">
          <label className="label text-[10px] text-gray-500 font-bold uppercase mb-1">
            Full Name <span className="text-red-500 ml-1">*</span>
          </label>
          <input
            type="text"
            placeholder="Jane Doe"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="input input-sm input-bordered w-full bg-white border-gray-300 text-gray-900 focus:border-blue-500 focus:outline-none rounded"
          />
        </div>

        {/* Email */}
        <div className="form-control">
          <label className="label text-[10px] text-gray-500 font-bold uppercase mb-1">
            Email Address <span className="text-red-500 ml-1">*</span>
          </label>
          <input
            type="email"
            placeholder="jane@example.com"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="input input-sm input-bordered w-full bg-white border-gray-300 text-gray-900 focus:border-blue-500 focus:outline-none rounded"
          />
        </div>
      </div>

      {/* Phone */}
      {phoneVisibility !== "hidden" && (
        <div className="form-control">
          <label className="label text-[10px] text-gray-500 font-bold uppercase mb-1">
            Phone Number{" "}
            {phoneVisibility === "required" ? (
              <span className="text-red-500 ml-1">*</span>
            ) : (
              <span className="text-gray-400 normal-case ml-1">(optional)</span>
            )}
          </label>
          <input
            type="tel"
            placeholder="+1 (555) 000-0000"
            required={phoneVisibility === "required"}
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="input input-sm input-bordered w-full bg-white border-gray-300 text-gray-900 focus:border-blue-500 focus:outline-none rounded"
          />
        </div>
      )}

      {/* Resume */}
      {resumeVisibility !== "hidden" && (
        <div className="form-control">
          <label className="label text-[10px] text-gray-500 font-bold uppercase mb-1">
            Resume / CV Document
            {resumeVisibility === "required" ? (
              <span className="text-red-500 ml-1">*</span>
            ) : (
              <span className="text-gray-400 normal-case ml-1">(optional)</span>
            )}
          </label>
          {resumeFileId ? (
            <div className="flex items-center justify-between p-3 rounded bg-white border border-green-300 text-xs shadow-sm">
              <span className="flex items-center gap-1.5 text-gray-800 truncate">
                <FileText size={14} className="text-green-500" /> {resumeFileName}
              </span>
              <span className="text-[10px] font-bold text-green-600 flex items-center gap-0.5">
                <Check size={12} /> Uploaded
              </span>
            </div>
          ) : (
            <label className="flex flex-col items-center justify-center border border-dashed border-gray-300 rounded bg-gray-50 p-6 cursor-pointer hover:bg-gray-100 hover:border-gray-400 transition-all text-center">
              {uploadingResume ? (
                <div className="space-y-1">
                  <Loader2 className="animate-spin mx-auto text-blue-500" size={18} />
                  <span className="text-[10px] text-gray-500 font-semibold block">Uploading file...</span>
                </div>
              ) : (
                <div className="space-y-1">
                  <Upload className="mx-auto text-gray-400 mb-1" size={16} />
                  <span className="text-sm text-gray-700 font-medium block">Upload PDF, DOCX</span>
                  <span className="text-[10px] text-gray-400 block">Max size: 3MB</span>
                </div>
              )}
              <input
                type="file"
                accept=".pdf,.docx,.doc"
                onChange={handleResumeUpload}
                className="hidden"
              />
            </label>
          )}
        </div>
      )}

      {/* Cover Letter */}
      {coverLetterVisibility !== "hidden" && (
        <div className="form-control">
          <label className="label text-[10px] text-gray-500 font-bold uppercase mb-1">
            Cover Letter / Summary
            {coverLetterVisibility === "required" ? (
              <span className="text-red-500 ml-1">*</span>
            ) : (
              <span className="text-gray-400 normal-case ml-1">(optional)</span>
            )}
          </label>
          <textarea
            placeholder="Brief intro or cover letter..."
            rows={3}
            required={coverLetterVisibility === "required"}
            value={coverLetter}
            onChange={(e) => setCoverLetter(e.target.value)}
            className="textarea textarea-bordered w-full bg-white border-gray-300 text-gray-900 focus:border-blue-500 focus:outline-none rounded text-sm"
          />
        </div>
      )}

      {/* Custom Questions mapper */}
      {formSchema.map((q) => (
        <div key={q.id} className="form-control">
          <label className="label text-[10px] text-gray-500 font-bold uppercase mb-1">
            {q.label}
            {q.required && <span className="text-red-500 ml-1">*</span>}
          </label>
          {q.type === "text" && (
            <input
              type="text"
              required={q.required}
              value={customAnswers[q.id] || ""}
              onChange={(e) => handleAnswerChange(q.id, e.target.value)}
              className="input input-sm input-bordered w-full bg-white border-gray-300 text-gray-900 focus:border-blue-500 focus:outline-none rounded"
            />
          )}

          {q.type === "paragraph" && (
            <textarea
              required={q.required}
              rows={3}
              value={customAnswers[q.id] || ""}
              onChange={(e) => handleAnswerChange(q.id, e.target.value)}
              className="textarea textarea-bordered w-full bg-white border-gray-300 text-gray-900 focus:border-blue-500 focus:outline-none rounded text-sm"
            />
          )}

          {q.type === "select" && (
            <select
              required={q.required}
              value={customAnswers[q.id] || ""}
              onChange={(e) => handleAnswerChange(q.id, e.target.value)}
              className="select select-sm select-bordered w-full bg-white border-gray-300 text-gray-900 focus:border-blue-500 focus:outline-none rounded"
            >
              <option value="">Select option</option>
              {q.options?.map((opt, k) => (
                <option key={k} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          )}
        </div>
      ))}

      <div className="pt-4 border-t border-gray-100 mt-6">
        <button
          type="submit"
          disabled={submitting || uploadingResume}
          style={{ backgroundColor: primaryColor || "#0a0a0a" }}
          className="btn text-white border-none w-full rounded-xl font-bold shadow-md hover:opacity-90 flex items-center justify-center gap-2 h-12"
        >
          {submitting ? (
            <>
              <Loader2 size={16} className="animate-spin" /> Submitting Application...
            </>
          ) : (
            "Submit Application"
          )}
        </button>
      </div>
    </form>
  );
}
