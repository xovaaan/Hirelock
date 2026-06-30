"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { updateJobPost } from "@/app/actions";
import { Loader2, Check, FileSpreadsheet, PlusCircle, MinusCircle } from "lucide-react";

interface ApplicationClientProps {
  companyId: string;
  job: {
    id: string;
    title: string;
    department: string;
    type: string;
    location: string;
    description: string;
    status: string;
    applicationFormConfig: any;
    applicationFormSchema: any;
  };
}

export default function ApplicationClient({ companyId, job }: ApplicationClientProps) {
  const router = useRouter();

  // Parse config
  let initialConfig = {
    phone: "Optional",
    location: "Optional",
    linkedin: "Hidden",
    twitter: "Hidden",
    github: "Hidden",
    dribbble: "Hidden",
    website: "Hidden",
  };
  try {
    const parsedConfig = typeof job.applicationFormConfig === "string" 
      ? JSON.parse(job.applicationFormConfig)
      : job.applicationFormConfig;
    if (parsedConfig && Object.keys(parsedConfig).length > 0) {
      initialConfig = { ...initialConfig, ...parsedConfig };
    }
  } catch {}

  const [config, setConfig] = useState(initialConfig);

  // Parse custom questions
  let initialQuestions: Array<{ id: string; label: string; type: "text" | "paragraph" | "select"; required: boolean; options?: string[] }> = [];
  try {
    const parsedSchema = typeof job.applicationFormSchema === "string"
      ? JSON.parse(job.applicationFormSchema)
      : job.applicationFormSchema;
    if (Array.isArray(parsedSchema)) {
      initialQuestions = parsedSchema;
    }
  } catch {}

  const [customQuestions, setCustomQuestions] = useState(initialQuestions);
  const [newQuestionLabel, setNewQuestionLabel] = useState("");
  const [newQuestionType, setNewQuestionType] = useState<"text" | "paragraph" | "select">("text");
  const [newQuestionOptions, setNewQuestionOptions] = useState("");

  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const handleConfigChange = (field: keyof typeof config, value: string) => {
    setConfig(prev => ({ ...prev, [field]: value }));
  };

  const handleAddQuestion = () => {
    if (!newQuestionLabel.trim()) return;

    const newQ = {
      id: Math.random().toString(36).substring(2, 9),
      label: newQuestionLabel.trim(),
      type: newQuestionType,
      required: true,
      options:
        newQuestionType === "select"
          ? newQuestionOptions.split(",").map((o) => o.trim()).filter((o) => o)
          : undefined,
    };

    setCustomQuestions([...customQuestions, newQ]);
    setNewQuestionLabel("");
    setNewQuestionOptions("");
  };

  const handleRemoveQuestion = (id: string) => {
    setCustomQuestions(customQuestions.filter((q) => q.id !== id));
  };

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
        applicationFormConfig: config,
        applicationFormSchema: customQuestions,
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

  return (
    <div className="space-y-8 pb-12">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-gray-900">Application form</h1>
        <p className="text-gray-500 mt-1">
          Here&apos;s where you can edit which fields appear on this job&apos;s application form and if they are required or not. You can further customize the application form by adding additional questions.
        </p>
      </div>

      <form onSubmit={handleSave} className="space-y-8">
        
        {/* Basic Information */}
        <div className="space-y-6">
          <h2 className="text-lg font-bold text-gray-900">Basic information</h2>
          
          <div className="form-control">
            <label className="label text-gray-900 text-sm font-semibold mb-1">Name</label>
            <input type="text" disabled value="Always required" className="input input-sm input-bordered w-full bg-gray-100 border-gray-200 text-gray-500 rounded" />
          </div>

          <div className="form-control">
            <label className="label text-gray-900 text-sm font-semibold mb-1">Email address</label>
            <input type="text" disabled value="Always required" className="input input-sm input-bordered w-full bg-gray-100 border-gray-200 text-gray-500 rounded" />
          </div>

          <div className="form-control">
            <label className="label text-gray-900 text-sm font-semibold mb-1">Phone</label>
            <select
              value={config.phone}
              onChange={(e) => handleConfigChange("phone", e.target.value)}
              className="select select-sm select-bordered w-full bg-white border-gray-300 text-gray-900 focus:border-blue-500 focus:outline-none rounded"
            >
              <option>Hidden</option>
              <option>Optional</option>
              <option>Required</option>
            </select>
          </div>

          <div className="form-control">
            <label className="label text-gray-900 text-sm font-semibold mb-1">Location</label>
            <select
              value={config.location}
              onChange={(e) => handleConfigChange("location", e.target.value)}
              className="select select-sm select-bordered w-full bg-white border-gray-300 text-gray-900 focus:border-blue-500 focus:outline-none rounded"
            >
              <option>Hidden</option>
              <option>Optional</option>
              <option>Required</option>
            </select>
          </div>
        </div>

        {/* Links */}
        <div className="space-y-6 pt-6 border-t border-gray-200">
          <h2 className="text-lg font-bold text-gray-900">Links</h2>

          {["linkedin", "twitter", "github", "dribbble", "website"].map((network) => (
            <div key={network} className="form-control">
              <label className="label text-gray-900 text-sm font-semibold mb-1 capitalize">
                {network === "twitter" ? "X (Twitter)" : network === "website" ? "Website URL" : `${network} profile`}
              </label>
              <select
                value={config[network as keyof typeof config]}
                onChange={(e) => handleConfigChange(network as keyof typeof config, e.target.value)}
                className="select select-sm select-bordered w-full bg-white border-gray-300 text-gray-900 focus:border-blue-500 focus:outline-none rounded"
              >
                <option>Hidden</option>
                <option>Optional</option>
                <option>Required</option>
              </select>
            </div>
          ))}
        </div>

        {/* Custom Questions */}
        <div className="space-y-6 pt-6 border-t border-gray-200">
          <h2 className="text-lg font-bold text-gray-900">Additional Questions</h2>
          <p className="text-sm text-gray-500 -mt-4 mb-4">Add customized questions specific to this role.</p>

          <div className="p-5 rounded-2xl border border-gray-200 bg-gray-50/50">
            {customQuestions.length > 0 && (
              <div className="space-y-2 mb-6">
                {customQuestions.map((q) => (
                  <div
                    key={q.id}
                    className="flex items-center justify-between bg-white p-3 rounded-lg border border-gray-200 shadow-sm"
                  >
                    <div className="text-sm">
                      <span className="font-semibold text-gray-900">{q.label}</span>
                      <span className="text-xs text-gray-400 ml-2 uppercase font-mono">
                        ({q.type})
                      </span>
                      {q.options && (
                        <div className="text-xs text-gray-500 mt-1">
                          Options: {q.options.join(", ")}
                        </div>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveQuestion(q.id)}
                      className="text-gray-400 hover:text-red-500 transition-colors p-1"
                    >
                      <MinusCircle size={16} />
                    </button>
                  </div>
                ))}
              </div>
            )}

            <div className="flex flex-col sm:flex-row gap-3">
              <div className="flex-1">
                <input
                  type="text"
                  placeholder="Question label..."
                  value={newQuestionLabel}
                  onChange={(e) => setNewQuestionLabel(e.target.value)}
                  className="input input-sm input-bordered w-full bg-white border-gray-300 text-gray-900 rounded"
                />
              </div>
              <div className="w-32">
                <select
                  value={newQuestionType}
                  onChange={(e) => setNewQuestionType(e.target.value as any)}
                  className="select select-sm select-bordered w-full bg-white border-gray-300 text-gray-900 rounded"
                >
                  <option value="text">Text input</option>
                  <option value="paragraph">Paragraph</option>
                  <option value="select">Dropdown</option>
                </select>
              </div>
              <button
                type="button"
                onClick={handleAddQuestion}
                className="btn btn-sm bg-white border border-gray-300 hover:bg-gray-50 text-gray-900 rounded flex items-center gap-1 shadow-sm"
              >
                <PlusCircle size={14} /> Add
              </button>
            </div>

            {newQuestionType === "select" && (
              <div className="mt-3">
                <input
                  type="text"
                  placeholder="Enter comma-separated options"
                  value={newQuestionOptions}
                  onChange={(e) => setNewQuestionOptions(e.target.value)}
                  className="input input-sm input-bordered w-full bg-white border-gray-300 text-gray-900 rounded"
                />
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
