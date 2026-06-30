"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { addCandidateNote } from "@/app/actions";
import { MessageSquare, Loader2 } from "lucide-react";

export default function CandidateNoteForm({ candidateId }: { candidateId: string }) {
  const router = useRouter();
  const [noteText, setNoteText] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteText.trim()) return;

    setSubmitting(true);
    try {
      await addCandidateNote(candidateId, noteText.trim());
      setNoteText("");
      router.refresh();
    } catch (err) {
      console.error("Failed to add note", err);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <textarea
        placeholder="Write a comment or interview review..."
        required
        rows={3}
        value={noteText}
        onChange={(e) => setNoteText(e.target.value)}
        className="textarea textarea-bordered w-full bg-white border border-gray-200 text-gray-900 pl-4 pt-3 focus:border-blue-500 focus:outline-none rounded-lg text-xs leading-relaxed shadow-sm"
      />
      <button
        type="submit"
        disabled={submitting || !noteText.trim()}
        className="btn btn-xs bg-indigo-600 hover:bg-indigo-700 text-white border-none w-full rounded flex items-center justify-center gap-1.5 shadow-sm"
      >
        {submitting ? (
          <>
            <Loader2 size={12} className="animate-spin" /> Saving...
          </>
        ) : (
          <>
            <MessageSquare size={12} /> Add Review
          </>
        )}
      </button>
    </form>
  );
}
