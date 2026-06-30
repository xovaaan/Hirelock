"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { updateJobPost } from "@/app/actions";
import { Loader2, Check } from "lucide-react";

interface DescriptionClientProps {
  companyId: string;
  job: {
    id: string;
    title: string;
    department: string;
    type: string;
    location: string;
    description: string;
    status: string;
  };
}

export default function DescriptionClient({ companyId, job }: DescriptionClientProps) {
  const router = useRouter();
  
  const [description, setDescription] = useState(job.description);
  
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
        description,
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

  const insertMarkdown = (prefix: string, suffix: string = "") => {
    const textarea = document.getElementById("description-textarea") as HTMLTextAreaElement;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const text = textarea.value;

    const before = text.substring(0, start);
    const selected = text.substring(start, end);
    const after = text.substring(end);

    const newText = `${before}${prefix}${selected}${suffix}${after}`;
    setDescription(newText);

    setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(start + prefix.length, end + prefix.length);
    }, 0);
  };

  const removeMarkdown = () => {
    const cleanText = description
      .replace(/(\*\*|__)(.*?)\1/g, "$2") // Bold
      .replace(/(\*|_)(.*?)\1/g, "$2")    // Italic
      .replace(/#+\s+(.*)/g, "$1")        // Headers
      .replace(/^[-*+]\s+/gm, "");        // Lists
    setDescription(cleanText);
  };

  const handleAIGenerate = () => {
    // Basic placeholder for AI generation
    if (confirm("Replace current description with an AI-generated template?")) {
      setDescription("## About the role\n\nWe are looking for an experienced professional to join our team...\n\n## Responsibilities\n- \n- \n- \n\n## Requirements\n- \n- \n- \n");
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-gray-900">Job description</h1>
        <p className="text-gray-500 mt-1">
          Here&apos;s where you provide the details of the job. Use the formatting tools to structure your job posting.
        </p>
      </div>

      <form onSubmit={handleSave} className="space-y-8">
        <div className="form-control rounded-xl border border-gray-300 overflow-hidden bg-white shadow-sm focus-within:border-blue-500 focus-within:ring-1 focus-within:ring-blue-500">
          {/* Formatting Toolbar */}
          <div className="flex items-center justify-between p-2 border-b border-gray-200 bg-gray-50">
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => insertMarkdown("**", "**")}
                className="p-1.5 text-gray-600 hover:bg-gray-200 rounded transition-colors"
                title="Bold"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M14 12a4 4 0 0 0 0-8H6v8"/><path d="M15 20a4 4 0 0 0 0-8H6v8Z"/></svg>
              </button>
              <button
                type="button"
                onClick={() => insertMarkdown("_", "_")}
                className="p-1.5 text-gray-600 hover:bg-gray-200 rounded transition-colors"
                title="Italic"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="19" x2="10" y1="4" y2="4"/><line x1="14" x2="5" y1="20" y2="20"/><line x1="15" x2="9" y1="4" y2="20"/></svg>
              </button>
              <div className="w-px h-5 bg-gray-300 mx-1" />
              <button
                type="button"
                onClick={() => insertMarkdown("# ")}
                className="p-1.5 text-gray-600 hover:bg-gray-200 rounded transition-colors font-bold text-sm leading-none flex items-center justify-center w-[28px] h-[28px]"
                title="Heading 1"
              >
                H1
              </button>
              <button
                type="button"
                onClick={() => insertMarkdown("## ")}
                className="p-1.5 text-gray-600 hover:bg-gray-200 rounded transition-colors font-bold text-sm leading-none flex items-center justify-center w-[28px] h-[28px]"
                title="Heading 2"
              >
                H2
              </button>
              <div className="w-px h-5 bg-gray-300 mx-1" />
              <button
                type="button"
                onClick={() => insertMarkdown("- ")}
                className="p-1.5 text-gray-600 hover:bg-gray-200 rounded transition-colors"
                title="Bullet List"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="8" x2="21" y1="6" y2="6"/><line x1="8" x2="21" y1="12" y2="12"/><line x1="8" x2="21" y1="18" y2="18"/><line x1="3" x2="3.01" y1="6" y2="6"/><line x1="3" x2="3.01" y1="12" y2="12"/><line x1="3" x2="3.01" y1="18" y2="18"/></svg>
              </button>
              <div className="w-px h-5 bg-gray-300 mx-1" />
              <button
                type="button"
                onClick={removeMarkdown}
                className="p-1.5 text-gray-600 hover:bg-gray-200 rounded transition-colors text-xs font-semibold px-2 flex items-center gap-1"
                title="Remove formatting"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/><line x1="10" x2="10" y1="11" y2="17"/><line x1="14" x2="14" y1="11" y2="17"/></svg>
                Clear Markdown
              </button>
            </div>
            
            <button
              type="button"
              onClick={handleAIGenerate}
              className="p-1.5 text-blue-600 hover:bg-blue-50 rounded transition-colors text-xs font-bold px-3 flex items-center gap-1.5 border border-blue-200 bg-white shadow-sm"
              title="Generate with AI"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/><path d="M5 3v4"/><path d="M19 17v4"/><path d="M3 5h4"/><path d="M17 19h4"/></svg>
              AI Generate
            </button>
          </div>
          
          <textarea
            id="description-textarea"
            placeholder="Write your job description here..."
            required
            rows={18}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full bg-white text-gray-900 focus:outline-none rounded-b font-sans text-sm p-4 resize-y border-none"
          />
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
