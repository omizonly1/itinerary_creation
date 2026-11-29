"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  Calendar,
  Check,
  Copy,
  CopyPlus,
  Edit3,
  Eye,
  MapPin,
  MessageCircle,
  Plus,
  Search,
  Trash2,
  Users,
} from "lucide-react";
import { formatCurrency, formatDisplayDate } from "@/lib/brand-defaults";
import { buildWhatsAppShareUrl } from "@/lib/whatsapp";
import { useClientOrigin } from "./useClientOrigin";
import type { CompanyProfile, Itinerary, ItineraryStatus } from "@/lib/types";

interface DashboardClientProps {
  initialItineraries: Itinerary[];
  brand: CompanyProfile;
}

const STATUS_BADGE: Record<
  ItineraryStatus,
  { label: string; classes: string }
> = {
  draft: {
    label: "Draft",
    classes: "bg-amber-50 text-amber-800 border-amber-200",
  },
  sent: {
    label: "Sent to Client",
    classes: "bg-sky-50 text-sky-800 border-sky-200",
  },
  approved: {
    label: "Approved",
    classes: "bg-emerald-50 text-emerald-800 border-emerald-200",
  },
};

export function DashboardClient({
  initialItineraries,
  brand,
}: DashboardClientProps) {
  const origin = useClientOrigin();
  const [itineraries, setItineraries] =
    useState<Itinerary[]>(initialItineraries);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<ItineraryStatus | "all">(
    "all"
  );
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const stats = useMemo(() => {
    return {
      total: itineraries.length,
      draft: itineraries.filter((i) => i.status === "draft").length,
      sent: itineraries.filter((i) => i.status === "sent").length,
      approved: itineraries.filter((i) => i.status === "approved").length,
    };
  }, [itineraries]);

  const filtered = useMemo(() => {
    return itineraries.filter((item) => {
      if (statusFilter !== "all" && item.status !== statusFilter) return false;
      if (!query.trim()) return true;
      const q = query.trim().toLowerCase();
      return (
        item.title.toLowerCase().includes(q) ||
        item.destination.toLowerCase().includes(q) ||
        item.clientName.toLowerCase().includes(q)
      );
    });
  }, [itineraries, query, statusFilter]);

  async function handleDuplicate(id: string) {
    setBusyId(id);
    try {
      const res = await fetch(`/api/itineraries/${id}/duplicate`, {
        method: "POST",
      });
      if (res.ok) {
        const data = (await res.json()) as { itinerary: Itinerary };
        setItineraries((prev) => [data.itinerary, ...prev]);
      }
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(id: string, title: string) {
    if (!window.confirm(`Delete itinerary "${title}"? This cannot be undone.`)) {
      return;
    }
    setBusyId(id);
    try {
      const res = await fetch(`/api/itineraries/${id}`, { method: "DELETE" });
      if (res.ok) {
        setItineraries((prev) => prev.filter((item) => item.id !== id));
      }
    } finally {
      setBusyId(null);
    }
  }

  async function handleCopyShareLink(item: Itinerary) {
    const shareUrl = `${window.location.origin}/share/${item.slug}`;
    await navigator.clipboard.writeText(shareUrl);
    setCopiedId(item.id);
    setTimeout(() => setCopiedId((prev) => (prev === item.id ? null : prev)), 2000);
  }

  function buildWhatsAppUrl(item: Itinerary): string {
    return buildWhatsAppShareUrl(item, brand, origin);
  }

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Hero Banner */}
      <section className="mb-8 rounded-2xl border border-[#e8dcd5] bg-white p-6 shadow-xs sm:p-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-[#ead6ce] bg-[#fcf6f3] px-3 py-1 text-xs font-semibold text-[#8f4c36]">
              <span>IATA: {brand.iataCode}</span>
              <span>•</span>
              <span>GST: {brand.gstNumber}</span>
              <span>•</span>
              <span>{brand.phoneWhatsapp}</span>
            </div>
            <h1 className="font-serif text-2xl font-bold tracking-tight text-[#181412] sm:text-3xl">
              {brand.name} — Itinerary Workspace
            </h1>
            <p className="mt-2 text-sm text-[#615751] sm:text-base">
              Generate bespoke day-by-day travel proposals, customize stays and
              pricing, and export branded PDFs or shareable client links.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/settings"
              className="rounded-xl border border-[#ded2cb] bg-white px-4 py-2.5 text-sm font-semibold text-[#3f3733] hover:bg-[#f7f1ed] transition-colors"
            >
              Company Details & Logo
            </Link>
            <Link
              href="/itineraries/new"
              className="inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:opacity-95 transition-opacity"
              style={{ backgroundColor: brand.primaryColor }}
            >
              <Plus className="h-4 w-4" />
              <span>Generate New Itinerary</span>
            </Link>
          </div>
        </div>

        {/* Summary Stats */}
        <div className="mt-6 grid grid-cols-2 gap-3 border-t border-[#efe7e2] pt-6 sm:grid-cols-4">
          {[
            { label: "Total Proposals", value: stats.total },
            { label: "Drafts", value: stats.draft },
            { label: "Sent to Clients", value: stats.sent },
            { label: "Approved Trips", value: stats.approved },
          ].map((stat) => (
            <div
              key={stat.label}
              className="rounded-xl border border-[#f0e8e3] bg-[#fcfaf8] px-4 py-3"
            >
              <p className="text-xs font-medium text-[#756962]">{stat.label}</p>
              <p className="mt-1 text-2xl font-bold text-[#181412]">
                {stat.value}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Search & Filter */}
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8b7e76]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by destination, client name, or title..."
            className="w-full rounded-xl border border-[#dfd4cd] bg-white py-2.5 pl-10 pr-4 text-sm text-[#181412] placeholder:text-[#9a8e87] focus:border-[#a65e46] focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {(["all", "draft", "sent", "approved"] as const).map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setStatusFilter(status)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold capitalize transition-colors ${
                statusFilter === status
                  ? "text-white"
                  : "border border-[#e3d8d1] bg-white text-[#574d47] hover:bg-[#f4ece7]"
              }`}
              style={
                statusFilter === status
                  ? { backgroundColor: brand.primaryColor }
                  : undefined
              }
            >
              {status === "all" ? "All Itineraries" : status}
            </button>
          ))}
        </div>
      </div>

      {/* Itineraries List */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#dccfc7] bg-white p-12 text-center">
          <p className="font-serif text-lg font-semibold text-[#181412]">
            No matching itineraries found
          </p>
          <p className="mt-1 text-sm text-[#6d625c]">
            Try clearing your search filter or generate a fresh branded trip
            itinerary.
          </p>
          <Link
            href="/itineraries/new"
            className="mt-5 inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-white"
            style={{ backgroundColor: brand.primaryColor }}
          >
            <Plus className="h-4 w-4" />
            <span>Create Itinerary</span>
          </Link>
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {filtered.map((item) => {
            const badge = STATUS_BADGE[item.status] ?? STATUS_BADGE.draft;
            return (
              <article
                key={item.id}
                className="flex flex-col justify-between rounded-2xl border border-[#e8ddd6] bg-white p-5 shadow-xs transition-shadow hover:shadow-md"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span
                        className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${badge.classes}`}
                      >
                        {badge.label}
                      </span>
                      <h2 className="mt-2 font-serif text-xl font-bold text-[#181412]">
                        {item.title}
                      </h2>
                    </div>
                    {item.packagePrice > 0 && (
                      <div className="text-right shrink-0">
                        <p className="text-[11px] font-medium uppercase tracking-wider text-[#7f726b]">
                          Total Quote
                        </p>
                        <p
                          className="text-base font-bold"
                          style={{ color: brand.primaryColor }}
                        >
                          {formatCurrency(item.packagePrice, item.currency)}
                        </p>
                      </div>
                    )}
                  </div>

                  <p className="mt-1.5 text-sm font-medium text-[#4f4640]">
                    Client: <span className="text-[#181412]">{item.clientName}</span>
                  </p>

                  <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-[#695e58]">
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5 text-[#a65e46]" />
                      {item.destination}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Calendar className="h-3.5 w-3.5 text-[#a65e46]" />
                      {formatDisplayDate(item.startDate)} ({item.durationDays}{" "}
                      Days)
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Users className="h-3.5 w-3.5 text-[#a65e46]" />
                      {item.travelerCount} Guests • {item.travelStyle}
                    </span>
                  </div>

                  {item.summary && (
                    <p className="mt-3 line-clamp-2 text-sm text-[#645a54]">
                      {item.summary}
                    </p>
                  )}
                </div>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-[#f1e8e2] pt-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      href={`/itineraries/${item.id}`}
                      className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold text-white"
                      style={{ backgroundColor: brand.primaryColor }}
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                      <span>Edit</span>
                    </Link>
                    <Link
                      href={`/itineraries/${item.id}/preview`}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#dfd3cc] bg-[#fcfaf8] px-3 py-1.5 text-xs font-semibold text-[#312b27] hover:bg-[#f2e9e4]"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      <span>Preview / PDF</span>
                    </Link>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleCopyShareLink(item)}
                      title="Copy client share link"
                      className="inline-flex items-center gap-1 rounded-lg border border-[#e6dbd4] px-2.5 py-1.5 text-xs font-medium text-[#4a413c] hover:bg-[#f6efeb]"
                    >
                      {copiedId === item.id ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-emerald-600" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          <span>Link</span>
                        </>
                      )}
                    </button>

                    <a
                      href={buildWhatsAppUrl(item)}
                      target="_blank"
                      rel="noopener noreferrer"
                      title="Share via WhatsApp"
                      className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 text-xs font-medium text-emerald-800 hover:bg-emerald-100"
                    >
                      <MessageCircle className="h-3.5 w-3.5" />
                      <span className="hidden sm:inline">WhatsApp</span>
                    </a>

                    <button
                      type="button"
                      disabled={busyId === item.id}
                      onClick={() => handleDuplicate(item.id)}
                      title="Duplicate itinerary"
                      className="rounded-lg border border-[#e6dbd4] p-1.5 text-[#5b504a] hover:bg-[#f6efeb] disabled:opacity-50"
                    >
                      <CopyPlus className="h-3.5 w-3.5" />
                    </button>

                    <button
                      type="button"
                      disabled={busyId === item.id}
                      onClick={() => handleDelete(item.id, item.title)}
                      title="Delete itinerary"
                      className="rounded-lg border border-[#f2d6d6] p-1.5 text-rose-700 hover:bg-rose-50 disabled:opacity-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

