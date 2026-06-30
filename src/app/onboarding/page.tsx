"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { authClient } from "@/lib/auth-client";
import {
  createCompanyOnboarding,
  isSlugAvailable,
} from "@/app/actions";
import {
  Building2,
  Palette,
  Loader2,
  Check,
  AlertCircle,
  Upload,
  Globe,
  Briefcase,
} from "lucide-react";

const BRAND_COLORS = [
  { name: "Neon Blue", value: "#3b82f6" },
  { name: "Indigo Flame", value: "#6366f1" },
  { name: "Emerald Mint", value: "#10b981" },
  { name: "Rose Crimson", value: "#f43f5e" },
  { name: "Violet Electric", value: "#8b5cf6" },
  { name: "Amber Gold", value: "#f59e0b" },
];

export default function OnboardingPage() {
  const { data: sessionData, isPending } = authClient.useSession();
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [userSession, setUserSession] = useState<any>(null);
  const [loadingSession, setLoadingSession] = useState(true);

  // Form Fields
  const [companyName, setCompanyName] = useState("");
  const [slug, setSlug] = useState("");
  const [slugStatus, setSlugStatus] = useState<"idle" | "checking" | "available" | "taken">("idle");
  const [logoFileId, setLogoFileId] = useState("");
  const [logoUrl, setLogoUrl] = useState("");
  const [primaryColor, setPrimaryColor] = useState("#3b82f6");
  const [industry, setIndustry] = useState("Technology");
  const [teamSize, setTeamSize] = useState("1-10");
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  // Check auth session
  useEffect(() => {
    if (!isPending) {
      if (!sessionData?.user) {
        router.push("/auth/sign-in");
      } else {
        setUserSession(sessionData.user);
      }
      setLoadingSession(false);
    }
  }, [sessionData, isPending, router]);

  // Handle name change and auto-generate slug
  const handleNameChange = (val: string) => {
    setCompanyName(val);
    if (step === 1 && slugStatus === "idle") {
      const generated = val
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)+/g, "");
      setSlug(generated);
    }
  };

  // Check slug availability
  useEffect(() => {
    if (!slug) {
      setSlugStatus("idle");
      return;
    }
    const delayDebounce = setTimeout(async () => {
      setSlugStatus("checking");
      try {
        const available = await isSlugAvailable(slug);
        setSlugStatus(available ? "available" : "taken");
      } catch {
        setSlugStatus("taken");
      }
    }, 500);

    return () => clearTimeout(delayDebounce);
  }, [slug]);

  // Handle logo upload
  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingLogo(true);
    setErrorMsg("");

    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await fetch("/api/files/upload", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      if (data.success) {
        setLogoFileId(data.fileId);
        setLogoUrl(data.url);
      } else {
        setErrorMsg(data.error || "Failed to upload logo.");
      }
    } catch {
      setErrorMsg("Failed to upload logo due to server error.");
    } finally {
      setUploadingLogo(false);
    }
  };

  // Submit onboarding
  const handleSubmit = async () => {
    if (!companyName || !slug) {
      setErrorMsg("Company Name and Slug are required.");
      return;
    }
    if (slugStatus === "taken") {
      setErrorMsg("This slug is already in use.");
      return;
    }

    setSubmitting(true);
    setErrorMsg("");

    try {
      const result = await createCompanyOnboarding({
        name: companyName,
        slug: slug,
        logoFileId: logoFileId || undefined,
        primaryColor: primaryColor,
        industry: industry,
        teamSize: teamSize,
      });

      router.push(`/dashboard/${result.slug}/candidates`);
      router.refresh();
    } catch (err: any) {
      setErrorMsg(err.message || "Something went wrong during onboarding.");
      setSubmitting(false);
    }
  };

  if (loadingSession) {
    return (
      <div className="bg-black text-white min-h-screen flex items-center justify-center">
        <Loader2 className="animate-spin text-blue-500" size={32} />
      </div>
    );
  }

  return (
    <div className="bg-black text-white min-h-screen font-sans flex flex-col items-center justify-center p-6 relative">
      {/* Glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-blue-600/5 rounded-full blur-[120px] pointer-events-none" />

      <div className="w-full max-w-xl bg-neutral-950 border border-white/10 rounded-3xl p-8 shadow-2xl relative">
        {/* Progress Header */}
        <div className="flex justify-between items-center mb-8 border-b border-white/10 pb-4">
          <div>
            <span className="text-xs font-semibold text-blue-400 uppercase tracking-widest">
              Step {step} of 3
            </span>
            <h2 className="text-2xl font-bold mt-1">
              {step === 1 && "Create Company Profile"}
              {step === 2 && "Company Custom Branding"}
              {step === 3 && "Industry Details"}
            </h2>
          </div>
          <div className="flex gap-1.5">
            {[1, 2, 3].map((s) => (
              <div
                key={s}
                className={`w-8 h-1.5 rounded-full transition-all duration-300 ${
                  s === step
                    ? "bg-blue-500 w-12"
                    : s < step
                    ? "bg-blue-600"
                    : "bg-neutral-800"
                }`}
              />
            ))}
          </div>
        </div>

        {errorMsg && (
          <div className="alert alert-error bg-red-950/40 border border-red-500/30 text-red-200 text-sm mb-6 flex items-start gap-2 p-3 rounded-lg">
            <AlertCircle size={16} className="shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* STEP 1: Company Name & Slug */}
        {step === 1 && (
          <div className="space-y-6">
            <div className="form-control">
              <label className="label text-neutral-400 text-xs font-semibold uppercase tracking-wider mb-2">
                Company Name
              </label>
              <div className="relative">
                <Building2 size={16} className="absolute left-3 top-3.5 text-neutral-500" />
                <input
                  type="text"
                  placeholder="e.g. Acme Corporation"
                  value={companyName}
                  onChange={(e) => handleNameChange(e.target.value)}
                  className="input input-bordered w-full bg-neutral-900 border-white/10 pl-10 text-white focus:border-blue-500 focus:outline-none rounded-lg"
                />
              </div>
            </div>

            <div className="form-control">
              <label className="label text-neutral-400 text-xs font-semibold uppercase tracking-wider mb-2">
                Career Page URL Slug
              </label>
              <div className="relative">
                <Globe size={16} className="absolute left-3 top-3.5 text-neutral-500" />
                <input
                  type="text"
                  placeholder="e.g. acme"
                  value={slug}
                  onChange={(e) => setSlug(e.target.value.toLowerCase().replace(/\s+/g, "-"))}
                  className="input input-bordered w-full bg-neutral-900 border-white/10 pl-10 pr-24 text-white focus:border-blue-500 focus:outline-none rounded-lg font-mono text-sm"
                />
                <div className="absolute right-3 top-3 flex items-center">
                  {slugStatus === "checking" && (
                    <Loader2 size={14} className="animate-spin text-neutral-500" />
                  )}
                  {slugStatus === "available" && (
                    <span className="text-xs font-semibold text-green-400 flex items-center gap-1">
                      <Check size={14} /> Available
                    </span>
                  )}
                  {slugStatus === "taken" && (
                    <span className="text-xs font-semibold text-red-400 flex items-center gap-1">
                      <AlertCircle size={14} /> Taken
                    </span>
                  )}
                </div>
              </div>
              <p className="text-xs text-neutral-500 mt-2">
                Your public job board will be hosted at:{" "}
                <span className="font-mono text-blue-400">/careers/{slug || "[slug]"}</span>
              </p>
            </div>
          </div>
        )}

        {/* STEP 2: Branding Color & Logo */}
        {step === 2 && (
          <div className="space-y-6">
            {/* Logo Upload */}
            <div className="form-control">
              <label className="label text-neutral-400 text-xs font-semibold uppercase tracking-wider mb-2">
                Company Logo
              </label>
              <div className="flex items-center gap-6 p-4 rounded-xl border border-white/10 bg-neutral-900/50">
                <div className="w-16 h-16 rounded-xl border border-white/10 bg-black flex items-center justify-center overflow-hidden shrink-0">
                  {logoUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={logoUrl} alt="Logo" className="w-full h-full object-contain" />
                  ) : (
                    <Building2 size={24} className="text-neutral-600" />
                  )}
                </div>

                <div className="flex-1">
                  <label className="btn btn-sm btn-outline border-white/20 hover:bg-white hover:text-black rounded-lg cursor-pointer flex items-center gap-2 w-max">
                    <Upload size={14} />
                    {uploadingLogo ? "Uploading..." : "Upload Logo"}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleLogoUpload}
                      className="hidden"
                    />
                  </label>
                  <p className="text-xs text-neutral-500 mt-2">
                    Supports PNG, JPG. Stored directly in your NeonDB.
                  </p>
                </div>
              </div>
            </div>

            {/* Brand Color Pick */}
            <div className="form-control">
              <label className="label text-neutral-400 text-xs font-semibold uppercase tracking-wider mb-2">
                Brand Accent Color
              </label>
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
                {BRAND_COLORS.map((c) => (
                  <button
                    key={c.value}
                    type="button"
                    onClick={() => setPrimaryColor(c.value)}
                    style={{ backgroundColor: c.value }}
                    className={`h-10 rounded-lg flex items-center justify-center border-2 transition-all ${
                      primaryColor === c.value
                        ? "border-white scale-105 shadow-lg shadow-white/10"
                        : "border-transparent opacity-80 hover:opacity-100"
                    }`}
                    title={c.name}
                  >
                    {primaryColor === c.value && (
                      <Check size={16} className="text-black bg-white rounded-full p-0.5" />
                    )}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-3 mt-4">
                <input
                  type="color"
                  value={primaryColor}
                  onChange={(e) => setPrimaryColor(e.target.value)}
                  className="w-10 h-8 rounded border border-white/10 bg-transparent cursor-pointer"
                />
                <span className="text-sm font-mono text-neutral-400">{primaryColor}</span>
              </div>
            </div>
          </div>
        )}

        {/* STEP 3: Industry & Team size */}
        {step === 3 && (
          <div className="space-y-6">
            <div className="form-control">
              <label className="label text-neutral-400 text-xs font-semibold uppercase tracking-wider mb-2">
                Industry
              </label>
              <div className="relative">
                <Briefcase size={16} className="absolute left-3 top-3.5 text-neutral-500" />
                <select
                  value={industry}
                  onChange={(e) => setIndustry(e.target.value)}
                  className="select select-bordered w-full bg-neutral-900 border-white/10 pl-10 text-white focus:border-blue-500 focus:outline-none rounded-lg"
                >
                  <option>Technology & Software</option>
                  <option>Healthcare & Medicine</option>
                  <option>Finance & Banking</option>
                  <option>Education & EdTech</option>
                  <option>Creative & Marketing</option>
                  <option>Retail & E-commerce</option>
                  <option>Other</option>
                </select>
              </div>
            </div>

            <div className="form-control">
              <label className="label text-neutral-400 text-xs font-semibold uppercase tracking-wider mb-2">
                Team Size
              </label>
              <div className="grid grid-cols-4 gap-2">
                {["1-10", "11-50", "51-200", "201+"].map((size) => (
                  <button
                    key={size}
                    type="button"
                    onClick={() => setTeamSize(size)}
                    className={`py-3 rounded-lg border text-sm font-semibold transition-all ${
                      teamSize === size
                        ? "border-blue-500 bg-blue-500/10 text-blue-400"
                        : "border-white/10 bg-neutral-900 hover:border-white/20"
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Navigation Buttons */}
        <div className="flex justify-between items-center mt-10 pt-6 border-t border-white/10">
          {step > 1 ? (
            <button
              type="button"
              onClick={() => setStep(step - 1)}
              className="btn btn-sm btn-ghost hover:bg-white/5 rounded-lg text-neutral-400 hover:text-white"
            >
              Back
            </button>
          ) : (
            <div />
          )}

          {step < 3 ? (
            <button
              type="button"
              disabled={
                step === 1 &&
                (!companyName || !slug || slugStatus !== "available")
              }
              onClick={() => setStep(step + 1)}
              className="btn btn-sm bg-blue-600 hover:bg-blue-700 text-white border-none px-6 rounded-lg disabled:opacity-50"
            >
              Continue
            </button>
          ) : (
            <button
              type="button"
              disabled={submitting}
              onClick={handleSubmit}
              className="btn btn-sm bg-gradient-to-r from-blue-600 to-indigo-500 hover:from-blue-700 hover:to-indigo-600 text-white border-none px-8 rounded-lg flex items-center gap-2 shadow-lg shadow-blue-500/20"
            >
              {submitting ? (
                <>
                  <Loader2 size={16} className="animate-spin" /> Finalizing...
                </>
              ) : (
                "Finish & Launch"
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
