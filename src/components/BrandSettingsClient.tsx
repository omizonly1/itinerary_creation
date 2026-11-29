"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Check, RotateCcw, Save, Upload } from "lucide-react";
import type { CompanyProfile } from "@/lib/types";

interface BrandSettingsClientProps {
  initialProfile: CompanyProfile;
}

export function BrandSettingsClient({
  initialProfile,
}: BrandSettingsClientProps) {
  const router = useRouter();
  const [profile, setProfile] = useState<CompanyProfile>(initialProfile);
  const [inclusionsText, setInclusionsText] = useState(
    initialProfile.defaultInclusions.join("\n")
  );
  const [exclusionsText, setExclusionsText] = useState(
    initialProfile.defaultExclusions.join("\n")
  );
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [savedBanner, setSavedBanner] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSavedBanner(null);

    try {
      const res = await fetch("/api/brand", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...profile,
          defaultInclusions: inclusionsText
            .split("\n")
            .map((line) => line.trim())
            .filter(Boolean),
          defaultExclusions: exclusionsText
            .split("\n")
            .map((line) => line.trim())
            .filter(Boolean),
        }),
      });
      const data = (await res.json()) as {
        profile?: CompanyProfile;
        error?: string;
      };
      if (!res.ok || !data.profile) {
        throw new Error(data.error || "Failed to save company settings");
      }
      setProfile(data.profile);
      setSavedBanner("Company branding & compliance details saved.");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save settings");
    } finally {
      setSaving(false);
    }
  }

  async function handleLogoUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setError(null);
    setSavedBanner(null);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/brand/logo", {
        method: "POST",
        body: formData,
      });
      const data = (await res.json()) as {
        logoUrl?: string;
        profile?: CompanyProfile;
        error?: string;
      };
      if (!res.ok || !data.logoUrl) {
        throw new Error(data.error || "Logo upload failed");
      }
      setProfile((prev) => ({
        ...prev,
        logoUrl: data.logoUrl!,
      }));
      setSavedBanner("Company logo updated successfully.");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Logo upload failed");
    } finally {
      setUploading(false);
    }
  }

  async function handleReset() {
    if (
      !window.confirm(
        "Reset company details and colors back to Al Goni Tours and Travels defaults?"
      )
    ) {
      return;
    }
    setSaving(true);
    setError(null);
    try {
      const res = await fetch("/api/brand", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reset: true }),
      });
      const data = (await res.json()) as { profile: CompanyProfile };
      if (res.ok && data.profile) {
        setProfile(data.profile);
        setInclusionsText(data.profile.defaultInclusions.join("\n"));
        setExclusionsText(data.profile.defaultExclusions.join("\n"));
        setSavedBanner("Restored Al Goni Tours and Travels default profile.");
        router.refresh();
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-serif text-2xl font-bold text-[#181412] sm:text-3xl">
            Company Details & Brand Identity
          </h1>
          <p className="mt-1 text-sm text-[#665b55]">
            Appears on every generated itinerary preview, PDF export, and client
            share link.
          </p>
        </div>

        <button
          type="button"
          onClick={handleReset}
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-xl border border-[#dfd3cc] bg-white px-4 py-2 text-xs font-semibold text-[#4c423d] hover:bg-[#f6efeb]"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>Reset Al Goni Defaults</span>
        </button>
      </div>

      {/* Live Brand Header & Footer Preview */}
      <div className="mb-8 overflow-hidden rounded-2xl border border-[#e5d8d0] bg-white shadow-xs">
        <div
          className="h-2 w-full"
          style={{
            background: `linear-gradient(90deg, ${profile.primaryColor}, ${profile.accentColor})`,
          }}
        />
        <div className="flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-[#eadfd8] bg-white p-1.5">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={profile.logoUrl}
                alt={profile.name}
                className="h-full w-full object-contain"
              />
            </div>
            <div>
              <p className="font-serif text-xl font-bold text-[#181412]">
                {profile.name}
              </p>
              <p
                className="text-sm font-medium italic"
                style={{ color: profile.primaryColor }}
              >
                &ldquo;{profile.tagline}&rdquo;
              </p>
              <p className="mt-1 text-xs text-[#6c615b]">{profile.address}</p>
            </div>
          </div>

          <div className="text-xs text-[#544a44] sm:text-right space-y-0.5">
            <p className="font-semibold">{profile.phoneWhatsapp}</p>
            <p>{profile.email}</p>
            <p>{profile.website}</p>
            <p className="pt-1 font-medium text-[#7c6f68]">
              GST: {profile.gstNumber} • GOVT ID: {profile.govtId} • IATA:{" "}
              {profile.iataCode}
            </p>
          </div>
        </div>
      </div>

      <form
        onSubmit={handleSave}
        className="space-y-6 rounded-2xl border border-[#e8dcd5] bg-white p-6 shadow-xs sm:p-8"
      >
        {savedBanner && (
          <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">
            <Check className="h-4 w-4" />
            <span>{savedBanner}</span>
          </div>
        )}
        {error && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
            {error}
          </div>
        )}

        {/* Logo Upload & Colors */}
        <div className="grid gap-6 border-b border-[#f0e7e1] pb-6 sm:grid-cols-3">
          <div>
            <label className="block text-xs font-semibold text-[#473e39]">
              Company Logo (PNG / JPG / WebP / SVG)
            </label>
            <label className="mt-2 inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#d9cbc3] bg-[#fcf9f7] px-4 py-2.5 text-sm font-semibold text-[#3f3631] hover:bg-[#f2e8e2]">
              <Upload className="h-4 w-4 text-[#a65e46]" />
              <span>{uploading ? "Uploading..." : "Upload New Logo"}</span>
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp,image/svg+xml"
                onChange={handleLogoUpload}
                className="hidden"
              />
            </label>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#473e39]">
              Primary Brand Color
            </label>
            <div className="mt-2 flex items-center gap-3">
              <input
                type="color"
                value={profile.primaryColor}
                onChange={(e) =>
                  setProfile({ ...profile, primaryColor: e.target.value })
                }
                className="h-10 w-14 cursor-pointer rounded-lg border border-[#dfd3cc] p-1"
              />
              <input
                type="text"
                value={profile.primaryColor}
                onChange={(e) =>
                  setProfile({ ...profile, primaryColor: e.target.value })
                }
                className="w-full rounded-xl border border-[#dfd3cc] px-3 py-2 text-sm font-mono"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#473e39]">
              Accent Color
            </label>
            <div className="mt-2 flex items-center gap-3">
              <input
                type="color"
                value={profile.accentColor}
                onChange={(e) =>
                  setProfile({ ...profile, accentColor: e.target.value })
                }
                className="h-10 w-14 cursor-pointer rounded-lg border border-[#dfd3cc] p-1"
              />
              <input
                type="text"
                value={profile.accentColor}
                onChange={(e) =>
                  setProfile({ ...profile, accentColor: e.target.value })
                }
                className="w-full rounded-xl border border-[#dfd3cc] px-3 py-2 text-sm font-mono"
              />
            </div>
          </div>
        </div>

        {/* Core Info */}
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold text-[#473e39]">
              Company Name
            </label>
            <input
              type="text"
              required
              value={profile.name}
              onChange={(e) => setProfile({ ...profile, name: e.target.value })}
              className="mt-1.5 w-full rounded-xl border border-[#dfd3cc] px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#473e39]">
              Tagline
            </label>
            <input
              type="text"
              value={profile.tagline}
              onChange={(e) =>
                setProfile({ ...profile, tagline: e.target.value })
              }
              className="mt-1.5 w-full rounded-xl border border-[#dfd3cc] px-3.5 py-2.5 text-sm"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-[#473e39]">
              Office Address
            </label>
            <input
              type="text"
              value={profile.address}
              onChange={(e) =>
                setProfile({ ...profile, address: e.target.value })
              }
              className="mt-1.5 w-full rounded-xl border border-[#dfd3cc] px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#473e39]">
              Website
            </label>
            <input
              type="text"
              value={profile.website}
              onChange={(e) =>
                setProfile({ ...profile, website: e.target.value })
              }
              className="mt-1.5 w-full rounded-xl border border-[#dfd3cc] px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#473e39]">
              Email
            </label>
            <input
              type="email"
              value={profile.email}
              onChange={(e) =>
                setProfile({ ...profile, email: e.target.value })
              }
              className="mt-1.5 w-full rounded-xl border border-[#dfd3cc] px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#473e39]">
              Call / WhatsApp
            </label>
            <input
              type="text"
              value={profile.phoneWhatsapp}
              onChange={(e) =>
                setProfile({ ...profile, phoneWhatsapp: e.target.value })
              }
              className="mt-1.5 w-full rounded-xl border border-[#dfd3cc] px-3.5 py-2.5 text-sm"
            />
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#473e39]">
                GST Number
              </label>
              <input
                type="text"
                value={profile.gstNumber}
                onChange={(e) =>
                  setProfile({ ...profile, gstNumber: e.target.value })
                }
                className="mt-1.5 w-full rounded-xl border border-[#dfd3cc] px-3 py-2.5 text-xs font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#473e39]">
                GOVT ID
              </label>
              <input
                type="text"
                value={profile.govtId}
                onChange={(e) =>
                  setProfile({ ...profile, govtId: e.target.value })
                }
                className="mt-1.5 w-full rounded-xl border border-[#dfd3cc] px-3 py-2.5 text-xs font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#473e39]">
                IATA Code
              </label>
              <input
                type="text"
                value={profile.iataCode}
                onChange={(e) =>
                  setProfile({ ...profile, iataCode: e.target.value })
                }
                className="mt-1.5 w-full rounded-xl border border-[#dfd3cc] px-3 py-2.5 text-xs font-mono"
              />
            </div>
          </div>
        </div>

        {/* Default Inclusions / Exclusions / Terms */}
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold text-[#473e39]">
              Default Inclusions (One per line)
            </label>
            <textarea
              rows={5}
              value={inclusionsText}
              onChange={(e) => setInclusionsText(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-[#dfd3cc] px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#473e39]">
              Default Exclusions (One per line)
            </label>
            <textarea
              rows={5}
              value={exclusionsText}
              onChange={(e) => setExclusionsText(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-[#dfd3cc] px-3.5 py-2.5 text-sm"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#473e39]">
            Default Payment & Cancellation Terms
          </label>
          <textarea
            rows={3}
            value={profile.termsAndConditions}
            onChange={(e) =>
              setProfile({ ...profile, termsAndConditions: e.target.value })
            }
            className="mt-1.5 w-full rounded-xl border border-[#dfd3cc] px-3.5 py-2.5 text-sm"
          />
        </div>

        <div className="flex justify-end border-t border-[#f0e7e1] pt-5">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl px-6 py-2.5 text-sm font-semibold text-white shadow-sm hover:opacity-95 disabled:opacity-60"
            style={{ backgroundColor: profile.primaryColor }}
          >
            <Save className="h-4 w-4" />
            <span>{saving ? "Saving..." : "Save Brand Settings"}</span>
          </button>
        </div>
      </form>
    </div>
  );
}

