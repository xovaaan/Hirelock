"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Settings,
  Upload,
  Check,
  Building,
  Image as ImageIcon,
  Palette,
  Type,
  Loader2,
  AlertCircle,
} from "lucide-react";
import { updateCompanySettings } from "@/app/actions";

interface SettingsClientProps {
  company: {
    id: string;
    name: string;
    slug: string;
    logoFileId: string | null;
    bannerFileId: string | null;
    primaryColor: string;
    fontFamily: string;
    industry: string | null;
    teamSize: string | null;
    logo?: { id: string; name: string } | null;
    banner?: { id: string; name: string } | null;
  };
}

const BRAND_COLORS = [
  { name: "Neon Blue", value: "#3b82f6" },
  { name: "Indigo Flame", value: "#6366f1" },
  { name: "Emerald Mint", value: "#10b981" },
  { name: "Rose Crimson", value: "#f43f5e" },
  { name: "Violet Electric", value: "#8b5cf6" },
  { name: "Amber Gold", value: "#f59e0b" },
];

const FONTS = [
  { name: "Inter (Sans)", value: "sans" },
  { name: "Merriweather (Serif)", value: "serif" },
  { name: "Fira Code (Mono)", value: "mono" },
];

export default function SettingsClient({ company }: SettingsClientProps) {
  const router = useRouter();

  // Form states
  const [name, setName] = useState(company.name);
  const [primaryColor, setPrimaryColor] = useState(company.primaryColor);
  const [fontFamily, setFontFamily] = useState(company.fontFamily);
  const [industry, setIndustry] = useState(company.industry || "Technology");
  const [teamSize, setTeamSize] = useState(company.teamSize || "1-10");

  // Logo upload state
  const [logoFileId, setLogoFileId] = useState(company.logoFileId || "");
  const [logoUrl, setLogoUrl] = useState(
    company.logoFileId ? `/api/files/${company.logoFileId}` : ""
  );
  const [uploadingLogo, setUploadingLogo] = useState(false);

  // Banner upload state
  const [bannerFileId, setBannerFileId] = useState(company.bannerFileId || "");
  const [bannerUrl, setBannerUrl] = useState(
    company.bannerFileId ? `/api/files/${company.bannerFileId}` : ""
  );
  const [uploadingBanner, setUploadingBanner] = useState(false);

  // UI state
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  // Logo Uploader
  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingLogo(true);
    setErrorMsg("");
    setSuccessMsg("");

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
      setErrorMsg("Failed to upload logo due to network error.");
    } finally {
      setUploadingLogo(false);
    }
  };

  // Banner Uploader
  const handleBannerUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingBanner(true);
    setErrorMsg("");
    setSuccessMsg("");

    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await fetch("/api/files/upload", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      if (data.success) {
        setBannerFileId(data.fileId);
        setBannerUrl(data.url);
      } else {
        setErrorMsg(data.error || "Failed to upload banner.");
      }
    } catch {
      setErrorMsg("Failed to upload banner due to network error.");
    } finally {
      setUploadingBanner(false);
    }
  };

  // Save Settings Submit
  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setErrorMsg("Company Name is required.");
      return;
    }

    setSaving(true);
    setErrorMsg("");
    setSuccessMsg("");

    try {
      await updateCompanySettings(company.id, {
        name: name.trim(),
        primaryColor,
        fontFamily,
        industry,
        teamSize,
        logoFileId: logoFileId || undefined,
        bannerFileId: bannerFileId || undefined,
      });

      setSuccessMsg("Branding and settings updated successfully!");
      router.refresh();
    } catch (err: any) {
      setErrorMsg(err.message || "Failed to save settings.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-gray-900">Career Board Settings</h1>
        <p className="text-gray-500 mt-1">
          Customize your public job board logo, colors, font families, and branding layouts.
        </p>
      </div>

      {errorMsg && (
        <div className="alert alert-error bg-red-50 border border-red-200 text-red-700 text-sm flex items-start gap-2 p-3 rounded-lg">
          <AlertCircle size={16} className="shrink-0 mt-0.5" />
          <span>{errorMsg}</span>
        </div>
      )}

      {successMsg && (
        <div className="alert alert-success bg-green-50 border border-green-200 text-green-700 text-sm flex items-start gap-2 p-3 rounded-lg">
          <Check size={16} className="shrink-0 mt-0.5 text-green-600" />
          <span>{successMsg}</span>
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-8">
        {/* Section 1: Core Details */}
        <div className="bg-white border border-gray-200 p-6 rounded-2xl space-y-6 shadow-sm">
          <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2 border-b border-gray-100 pb-3">
            <Building size={18} className="text-blue-500" /> Company Profile
          </h3>

          <div className="grid sm:grid-cols-2 gap-6">
            <div className="form-control">
              <label className="label text-gray-500 text-xs font-bold uppercase tracking-wider mb-2">
                Company Display Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="input input-bordered w-full bg-gray-50 border-gray-200 text-gray-900 focus:border-blue-500 focus:outline-none rounded-lg"
              />
            </div>

            <div className="form-control">
              <label className="label text-gray-500 text-xs font-bold uppercase tracking-wider mb-2">
                Slug (Read Only)
              </label>
              <input
                type="text"
                disabled
                value={company.slug}
                className="input input-bordered w-full bg-gray-100 border-gray-200 text-gray-500 font-mono text-sm rounded-lg"
              />
            </div>

            <div className="form-control">
              <label className="label text-gray-500 text-xs font-bold uppercase tracking-wider mb-2">
                Industry
              </label>
              <select
                value={industry}
                onChange={(e) => setIndustry(e.target.value)}
                className="select select-bordered w-full bg-gray-50 border-gray-200 text-gray-900 focus:border-blue-500 focus:outline-none rounded-lg"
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

            <div className="form-control">
              <label className="label text-gray-500 text-xs font-bold uppercase tracking-wider mb-2">
                Team Size
              </label>
              <select
                value={teamSize}
                onChange={(e) => setTeamSize(e.target.value)}
                className="select select-bordered w-full bg-gray-50 border-gray-200 text-gray-900 focus:border-blue-500 focus:outline-none rounded-lg"
              >
                <option>1-10</option>
                <option>11-50</option>
                <option>51-200</option>
                <option>201+</option>
              </select>
            </div>
          </div>
        </div>

        {/* Section 2: Visual Branding */}
        <div className="bg-white border border-gray-200 p-6 rounded-2xl space-y-6 shadow-sm">
          <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2 border-b border-gray-100 pb-3">
            <Palette size={18} className="text-blue-500" /> Page Theme & Colors
          </h3>

          <div className="space-y-6">
            {/* Brand Color Pick */}
            <div className="form-control">
              <label className="label text-gray-500 text-xs font-bold uppercase tracking-wider mb-2">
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
                        ? "border-gray-900 scale-105"
                        : "border-transparent opacity-85"
                    }`}
                  >
                    {primaryColor === c.value && (
                      <Check size={14} className="text-black bg-white rounded-full p-0.5" />
                    )}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-3 mt-4">
                <input
                  type="color"
                  value={primaryColor}
                  onChange={(e) => setPrimaryColor(e.target.value)}
                  className="w-10 h-8 rounded border border-gray-200 bg-transparent cursor-pointer p-0"
                />
                <span className="text-sm font-mono text-gray-500">{primaryColor}</span>
              </div>
            </div>

            {/* Font Family selector */}
            <div className="form-control max-w-sm">
              <label className="label text-gray-500 text-xs font-bold uppercase tracking-wider mb-2">
                Font Family
              </label>
              <div className="relative">
                <Type size={16} className="absolute left-3 top-3.5 text-gray-400" />
                <select
                  value={fontFamily}
                  onChange={(e) => setFontFamily(e.target.value)}
                  className="select select-bordered w-full bg-gray-50 border-gray-200 text-gray-900 pl-10 focus:border-blue-500 focus:outline-none rounded-lg"
                >
                  {FONTS.map((font) => (
                    <option key={font.value} value={font.value}>
                      {font.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Section 3: Visual Assets */}
        <div className="bg-white border border-gray-200 p-6 rounded-2xl space-y-6 shadow-sm">
          <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2 border-b border-gray-100 pb-3">
            <ImageIcon size={18} className="text-blue-500" /> Visual Assets
          </h3>

          <div className="grid md:grid-cols-2 gap-6">
            {/* Logo upload */}
            <div className="form-control p-4 border border-gray-100 rounded-xl bg-gray-50/50">
              <label className="label text-gray-500 text-xs font-bold uppercase tracking-wider mb-3">
                Company logo Icon
              </label>
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-xl bg-white border border-gray-200 flex items-center justify-center overflow-hidden shrink-0 shadow-sm">
                  {logoUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={logoUrl} alt="Logo" className="w-full h-full object-contain p-2" />
                  ) : (
                    <Building size={20} className="text-gray-400" />
                  )}
                </div>
                <div className="flex-1">
                  <label className="btn btn-xs bg-white border border-gray-300 text-gray-700 hover:bg-gray-50 hover:text-gray-900 rounded cursor-pointer flex items-center gap-1.5 w-max shadow-sm">
                    <Upload size={12} />
                    {uploadingLogo ? "Uploading..." : "Replace Logo"}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleLogoUpload}
                      className="hidden"
                    />
                  </label>
                  <p className="text-[10px] text-gray-500 mt-1.5">
                    Will show on careers page top bar and job list.
                  </p>
                </div>
              </div>
            </div>

            {/* Banner upload */}
            <div className="form-control p-4 border border-gray-100 rounded-xl bg-gray-50/50">
              <label className="label text-gray-500 text-xs font-bold uppercase tracking-wider mb-3">
                Careers Cover Banner
              </label>
              <div className="space-y-3">
                <div className="h-16 w-full rounded-lg bg-gray-100 border border-gray-200 flex items-center justify-center overflow-hidden shadow-sm">
                  {bannerUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={bannerUrl}
                      alt="Banner"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <ImageIcon size={20} className="text-gray-400" />
                  )}
                </div>
                <label className="btn btn-xs bg-white border border-gray-300 text-gray-700 hover:bg-gray-50 hover:text-gray-900 rounded cursor-pointer flex items-center gap-1.5 w-max shadow-sm">
                  <Upload size={12} />
                  {uploadingBanner ? "Uploading..." : "Replace Banner"}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleBannerUpload}
                    className="hidden"
                  />
                </label>
                <p className="text-[10px] text-gray-500">
                  Wide layout banner. Shows at top of your public career site.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Submit */}
        <div className="flex justify-end pt-4">
          <button
            type="submit"
            disabled={saving}
            className="btn bg-[#0a0a0a] hover:bg-gray-800 text-white border-none px-8 rounded-xl flex items-center gap-2 shadow-sm font-bold"
          >
            {saving ? (
              <>
                <Loader2 size={16} className="animate-spin" /> Saving...
              </>
            ) : (
              "Save Changes"
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
