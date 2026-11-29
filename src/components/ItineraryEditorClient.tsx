"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Check,
  Copy,
  Eye,
  MessageCircle,
  Plus,
  RotateCcw,
  Save,
  Trash2,
} from "lucide-react";
import { addDaysToDateString } from "@/lib/brand-defaults";
import { buildWhatsAppShareUrl } from "@/lib/whatsapp";
import { useClientOrigin } from "./useClientOrigin";
import type {
  ActivityCategory,
  ActivityItem,
  CompanyProfile,
  CurrencyCode,
  Itinerary,
  ItineraryDay,
  ItineraryStatus,
  MealPlan,
  TravelStyle,
} from "@/lib/types";

interface ItineraryEditorClientProps {
  initialItinerary: Itinerary;
  brand: CompanyProfile;
}

const CATEGORIES: Array<{ value: ActivityCategory; label: string }> = [
  { value: "transfer", label: "Transfer / Pickup" },
  { value: "flight", label: "Flight / Rail" },
  { value: "hotel", label: "Hotel / Check-in" },
  { value: "sightseeing", label: "Sightseeing" },
  { value: "dining", label: "Dining / Meal" },
  { value: "leisure", label: "Leisure / Shopping" },
];

const MEAL_PLANS: Array<{ value: MealPlan; label: string }> = [
  { value: "CP", label: "CP (Breakfast)" },
  { value: "MAP", label: "MAP (Breakfast + Dinner)" },
  { value: "AP", label: "AP (All Meals)" },
  { value: "EP", label: "EP (Room Only)" },
  { value: "None", label: "None" },
];

function renumberDays(days: ItineraryDay[], startDate: string): ItineraryDay[] {
  return days.map((day, idx) => ({
    ...day,
    dayNumber: idx + 1,
    date: startDate ? addDaysToDateString(startDate, idx) : day.date,
  }));
}

export function ItineraryEditorClient({
  initialItinerary,
  brand,
}: ItineraryEditorClientProps) {
  const router = useRouter();
  const origin = useClientOrigin();
  const [itinerary, setItinerary] = useState<Itinerary>(initialItinerary);
  const [inclusionsText, setInclusionsText] = useState(
    initialItinerary.inclusions.join("\n")
  );
  const [exclusionsText, setExclusionsText] = useState(
    initialItinerary.exclusions.join("\n")
  );
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  function patchItinerary(partial: Partial<Itinerary>) {
    setItinerary((prev) => ({ ...prev, ...partial }));
    setDirty(true);
    setSaveMessage(null);
  }

  function handleStartDateChange(newStart: string) {
    const nextDays = renumberDays(itinerary.days, newStart);
    const nextEnd = newStart
      ? addDaysToDateString(newStart, Math.max(0, nextDays.length - 1))
      : itinerary.endDate;
    patchItinerary({
      startDate: newStart,
      endDate: nextEnd,
      days: nextDays,
    });
  }

  function handlePricePerPersonChange(val: number) {
    const clean = Math.max(0, val);
    patchItinerary({
      pricePerPerson: clean,
      packagePrice: clean * Math.max(1, itinerary.travelerCount),
    });
  }

  function handleTravelerCountChange(val: number) {
    const pax = Math.max(1, val);
    patchItinerary({
      travelerCount: pax,
      packagePrice:
        itinerary.pricePerPerson > 0
          ? itinerary.pricePerPerson * pax
          : itinerary.packagePrice,
    });
  }

  function updateDay(dayId: string, partial: Partial<ItineraryDay>) {
    const nextDays = itinerary.days.map((d) =>
      d.id === dayId ? { ...d, ...partial } : d
    );
    patchItinerary({ days: nextDays });
  }

  function addDay() {
    const nextIndex = itinerary.days.length;
    const newDay: ItineraryDay = {
      id: crypto.randomUUID(),
      dayNumber: nextIndex + 1,
      date: addDaysToDateString(itinerary.startDate, nextIndex),
      title: `${itinerary.destination} — Day ${nextIndex + 1}`,
      overview: "",
      hotelName: "",
      mealPlan: "CP",
      activities: [
        {
          id: crypto.randomUUID(),
          timeSlot: "09:30 AM",
          category: "sightseeing",
          title: "Curated Sightseeing",
          location: itinerary.destination,
          description: "",
          notes: "",
        },
      ],
    };
    const nextDays = renumberDays([...itinerary.days, newDay], itinerary.startDate);
    patchItinerary({
      days: nextDays,
      durationDays: nextDays.length,
      endDate: addDaysToDateString(
        itinerary.startDate,
        Math.max(0, nextDays.length - 1)
      ),
    });
  }

  function removeDay(dayId: string) {
    if (itinerary.days.length <= 1) return;
    const remaining = renumberDays(
      itinerary.days.filter((d) => d.id !== dayId),
      itinerary.startDate
    );
    patchItinerary({
      days: remaining,
      durationDays: remaining.length,
      endDate: addDaysToDateString(
        itinerary.startDate,
        Math.max(0, remaining.length - 1)
      ),
    });
  }

  function moveDay(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= itinerary.days.length) return;
    const copy = [...itinerary.days];
    const [moved] = copy.splice(index, 1);
    copy.splice(target, 0, moved);
    patchItinerary({ days: renumberDays(copy, itinerary.startDate) });
  }

  function addActivity(dayId: string) {
    const newItem: ActivityItem = {
      id: crypto.randomUUID(),
      timeSlot: "10:00 AM",
      category: "sightseeing",
      title: "",
      location: itinerary.destination,
      description: "",
      notes: "",
    };
    const nextDays = itinerary.days.map((d) =>
      d.id === dayId ? { ...d, activities: [...d.activities, newItem] } : d
    );
    patchItinerary({ days: nextDays });
  }

  function updateActivity(
    dayId: string,
    activityId: string,
    partial: Partial<ActivityItem>
  ) {
    const nextDays = itinerary.days.map((d) =>
      d.id === dayId
        ? {
            ...d,
            activities: d.activities.map((a) =>
              a.id === activityId ? { ...a, ...partial } : a
            ),
          }
        : d
    );
    patchItinerary({ days: nextDays });
  }

  function removeActivity(dayId: string, activityId: string) {
    const nextDays = itinerary.days.map((d) =>
      d.id === dayId
        ? {
            ...d,
            activities: d.activities.filter((a) => a.id !== activityId),
          }
        : d
    );
    patchItinerary({ days: nextDays });
  }

  function moveActivity(dayId: string, index: number, direction: -1 | 1) {
    const nextDays = itinerary.days.map((d) => {
      if (d.id !== dayId) return d;
      const target = index + direction;
      if (target < 0 || target >= d.activities.length) return d;
      const copy = [...d.activities];
      const [moved] = copy.splice(index, 1);
      copy.splice(target, 0, moved);
      return { ...d, activities: copy };
    });
    patchItinerary({ days: nextDays });
  }

  function loadBrandDefaults() {
    setInclusionsText(brand.defaultInclusions.join("\n"));
    setExclusionsText(brand.defaultExclusions.join("\n"));
    patchItinerary({ paymentTerms: brand.termsAndConditions });
  }

  async function saveChanges(): Promise<boolean> {
    setSaving(true);
    setError(null);
    setSaveMessage(null);
    try {
      const payload = {
        ...itinerary,
        durationDays: itinerary.days.length,
        inclusions: inclusionsText
          .split("\n")
          .map((l) => l.trim())
          .filter(Boolean),
        exclusions: exclusionsText
          .split("\n")
          .map((l) => l.trim())
          .filter(Boolean),
      };
      const res = await fetch(`/api/itineraries/${itinerary.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as {
        itinerary?: Itinerary;
        error?: string;
      };
      if (!res.ok || !data.itinerary) {
        throw new Error(data.error || "Failed to save itinerary");
      }
      setItinerary(data.itinerary);
      setDirty(false);
      setSaveMessage("Saved");
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save changes");
      return false;
    } finally {
      setSaving(false);
    }
  }

  async function copyShareLink() {
    const url = `${window.location.origin}/share/${itinerary.slug}`;
    await navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  function buildWhatsAppUrl(): string {
    return buildWhatsAppShareUrl(itinerary, brand, origin);
  }

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:px-8">
      {/* Top Action Toolbar */}
      <div className="mb-6 flex flex-col gap-4 rounded-2xl border border-[#e7dbd4] bg-white p-4 shadow-xs sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#dfd3cc] px-3 py-1.5 text-xs font-semibold text-[#473e39] hover:bg-[#f6efeb]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Dashboard</span>
          </Link>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#877971]">
              Editing Proposal
            </p>
            <p className="font-serif text-base font-bold text-[#181412] line-clamp-1">
              {itinerary.title || "Untitled Itinerary"}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={itinerary.status}
            onChange={(e) =>
              patchItinerary({ status: e.target.value as ItineraryStatus })
            }
            className="rounded-lg border border-[#dcd0c9] bg-[#fcf9f7] px-3 py-1.5 text-xs font-semibold text-[#312925]"
          >
            <option value="draft">Status: Draft</option>
            <option value="sent">Status: Sent to Client</option>
            <option value="approved">Status: Approved</option>
          </select>

          <button
            type="button"
            onClick={copyShareLink}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#dcd0c9] px-3 py-1.5 text-xs font-semibold text-[#423833] hover:bg-[#f6efeb]"
          >
            {copied ? (
              <Check className="h-3.5 w-3.5 text-emerald-600" />
            ) : (
              <Copy className="h-3.5 w-3.5" />
            )}
            <span>{copied ? "Link Copied" : "Share Link"}</span>
          </button>

          <a
            href={buildWhatsAppUrl()}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-800 hover:bg-emerald-100"
          >
            <MessageCircle className="h-3.5 w-3.5" />
            <span>WhatsApp</span>
          </a>

          <Link
            href={`/itineraries/${itinerary.id}/preview`}
            onClick={async (e) => {
              if (dirty) {
                e.preventDefault();
                const ok = await saveChanges();
                if (ok) {
                  router.push(`/itineraries/${itinerary.id}/preview`);
                }
              }
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#dcd0c9] bg-[#fcfaf8] px-3 py-1.5 text-xs font-semibold text-[#2e2622] hover:bg-[#f3eae4]"
          >
            <Eye className="h-3.5 w-3.5" />
            <span>Preview & PDF</span>
          </Link>

          <button
            type="button"
            onClick={saveChanges}
            disabled={saving}
            className="inline-flex items-center gap-1.5 rounded-lg px-4 py-1.5 text-xs font-semibold text-white shadow-xs hover:opacity-95 disabled:opacity-60"
            style={{ backgroundColor: brand.primaryColor }}
          >
            <Save className="h-3.5 w-3.5" />
            <span>
              {saving ? "Saving..." : dirty ? "Save Changes*" : saveMessage || "Saved"}
            </span>
          </button>
        </div>
      </div>

      {error && (
        <div className="mb-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
          {error}
        </div>
      )}

      {/* Trip Overview & Client Details */}
      <section className="mb-8 rounded-2xl border border-[#e7dbd4] bg-white p-6 shadow-xs">
        <h2 className="font-serif text-lg font-bold text-[#181412]">
          Trip Overview & Client Quote
        </h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-[#544a44]">
              Proposal Title
            </label>
            <input
              type="text"
              value={itinerary.title}
              onChange={(e) => patchItinerary({ title: e.target.value })}
              className="mt-1 w-full rounded-xl border border-[#dfd3cc] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#544a44]">
              Destination
            </label>
            <input
              type="text"
              value={itinerary.destination}
              onChange={(e) => patchItinerary({ destination: e.target.value })}
              className="mt-1 w-full rounded-xl border border-[#dfd3cc] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#544a44]">
              Travel Style
            </label>
            <select
              value={itinerary.travelStyle}
              onChange={(e) =>
                patchItinerary({ travelStyle: e.target.value as TravelStyle })
              }
              className="mt-1 w-full rounded-xl border border-[#dfd3cc] bg-white px-3 py-2 text-sm"
            >
              {[
                "Leisure",
                "Family",
                "Honeymoon",
                "Adventure",
                "Luxury",
                "Pilgrimage",
                "Corporate",
              ].map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#544a44]">
              Client Name
            </label>
            <input
              type="text"
              value={itinerary.clientName}
              onChange={(e) => patchItinerary({ clientName: e.target.value })}
              className="mt-1 w-full rounded-xl border border-[#dfd3cc] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#544a44]">
              Client Phone / WhatsApp
            </label>
            <input
              type="text"
              value={itinerary.clientPhone}
              onChange={(e) => patchItinerary({ clientPhone: e.target.value })}
              className="mt-1 w-full rounded-xl border border-[#dfd3cc] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#544a44]">
              Client Email
            </label>
            <input
              type="email"
              value={itinerary.clientEmail}
              onChange={(e) => patchItinerary({ clientEmail: e.target.value })}
              className="mt-1 w-full rounded-xl border border-[#dfd3cc] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#544a44]">
              Start Date
            </label>
            <input
              type="date"
              value={itinerary.startDate}
              onChange={(e) => handleStartDateChange(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[#dfd3cc] px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#544a44]">
              Travelers (Pax)
            </label>
            <input
              type="number"
              min={1}
              value={itinerary.travelerCount}
              onChange={(e) =>
                handleTravelerCountChange(Number(e.target.value) || 1)
              }
              className="mt-1 w-full rounded-xl border border-[#dfd3cc] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#544a44]">
              Currency
            </label>
            <select
              value={itinerary.currency}
              onChange={(e) =>
                patchItinerary({ currency: e.target.value as CurrencyCode })
              }
              className="mt-1 w-full rounded-xl border border-[#dfd3cc] bg-white px-3 py-2 text-sm"
            >
              <option value="INR">INR (₹)</option>
              <option value="USD">USD ($)</option>
              <option value="EUR">EUR (€)</option>
              <option value="AED">AED</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#544a44]">
              Price Per Person
            </label>
            <input
              type="number"
              min={0}
              value={itinerary.pricePerPerson}
              onChange={(e) =>
                handlePricePerPersonChange(Number(e.target.value) || 0)
              }
              className="mt-1 w-full rounded-xl border border-[#dfd3cc] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#544a44]">
              Total Package Quote
            </label>
            <input
              type="number"
              min={0}
              value={itinerary.packagePrice}
              onChange={(e) =>
                patchItinerary({
                  packagePrice: Math.max(0, Number(e.target.value) || 0),
                })
              }
              className="mt-1 w-full rounded-xl border border-[#dfd3cc] px-3 py-2 text-sm font-semibold"
            />
          </div>

          <div className="sm:col-span-2 lg:col-span-4">
            <label className="block text-xs font-semibold text-[#544a44]">
              Trip Executive Summary (Shown to Client)
            </label>
            <textarea
              rows={2}
              value={itinerary.summary}
              onChange={(e) => patchItinerary({ summary: e.target.value })}
              className="mt-1 w-full rounded-xl border border-[#dfd3cc] px-3 py-2 text-sm"
            />
          </div>
        </div>
      </section>

      {/* Day-by-Day Builder */}
      <section className="mb-8 space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-serif text-xl font-bold text-[#181412]">
              Day-by-Day Schedule ({itinerary.days.length} Days)
            </h2>
            <p className="text-xs text-[#6e625b]">
              Customize hotels, meal plans, and timed activities for each day.
            </p>
          </div>
          <button
            type="button"
            onClick={addDay}
            className="inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold text-white shadow-xs"
            style={{ backgroundColor: brand.primaryColor }}
          >
            <Plus className="h-4 w-4" />
            <span>Add Day</span>
          </button>
        </div>

        {itinerary.days.map((day, dayIndex) => (
          <div
            key={day.id}
            className="overflow-hidden rounded-2xl border border-[#e7dbd4] bg-white shadow-xs"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#f0e7e1] bg-[#fcf9f7] px-5 py-3.5">
              <div className="flex items-center gap-3">
                <span
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-xs font-bold text-white"
                  style={{ backgroundColor: brand.primaryColor }}
                >
                  D{day.dayNumber}
                </span>
                <div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#7e7068]">
                    Day {day.dayNumber} {day.date ? `• ${day.date}` : ""}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={dayIndex === 0}
                  onClick={() => moveDay(dayIndex, -1)}
                  title="Move day up"
                  className="rounded-lg border border-[#e2d6cf] bg-white p-1.5 text-[#584d47] hover:bg-[#f5ece7] disabled:opacity-40"
                >
                  <ArrowUp className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  disabled={dayIndex === itinerary.days.length - 1}
                  onClick={() => moveDay(dayIndex, 1)}
                  title="Move day down"
                  className="rounded-lg border border-[#e2d6cf] bg-white p-1.5 text-[#584d47] hover:bg-[#f5ece7] disabled:opacity-40"
                >
                  <ArrowDown className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  disabled={itinerary.days.length <= 1}
                  onClick={() => removeDay(day.id)}
                  title="Remove day"
                  className="rounded-lg border border-rose-200 bg-white p-1.5 text-rose-700 hover:bg-rose-50 disabled:opacity-40"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            <div className="space-y-4 p-5">
              <div className="grid gap-3 sm:grid-cols-3">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-[#544a44]">
                    Day Headline
                  </label>
                  <input
                    type="text"
                    value={day.title}
                    onChange={(e) =>
                      updateDay(day.id, { title: e.target.value })
                    }
                    className="mt-1 w-full rounded-xl border border-[#dfd3cc] px-3 py-2 text-sm font-medium"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#544a44]">
                    Date
                  </label>
                  <input
                    type="date"
                    value={day.date}
                    onChange={(e) =>
                      updateDay(day.id, { date: e.target.value })
                    }
                    className="mt-1 w-full rounded-xl border border-[#dfd3cc] px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-[#544a44]">
                    Stay / Hotel Name
                  </label>
                  <input
                    type="text"
                    value={day.hotelName}
                    onChange={(e) =>
                      updateDay(day.id, { hotelName: e.target.value })
                    }
                    placeholder="e.g. Mayfair Heritage, Darjeeling"
                    className="mt-1 w-full rounded-xl border border-[#dfd3cc] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#544a44]">
                    Meal Plan
                  </label>
                  <select
                    value={day.mealPlan}
                    onChange={(e) =>
                      updateDay(day.id, {
                        mealPlan: e.target.value as MealPlan,
                      })
                    }
                    className="mt-1 w-full rounded-xl border border-[#dfd3cc] bg-white px-3 py-2 text-sm"
                  >
                    {MEAL_PLANS.map((mp) => (
                      <option key={mp.value} value={mp.value}>
                        {mp.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#544a44]">
                  Day Overview
                </label>
                <textarea
                  rows={2}
                  value={day.overview}
                  onChange={(e) =>
                    updateDay(day.id, { overview: e.target.value })
                  }
                  className="mt-1 w-full rounded-xl border border-[#dfd3cc] px-3 py-2 text-sm"
                />
              </div>

              {/* Activities */}
              <div className="space-y-3 border-t border-[#f3eae4] pt-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#746760]">
                    Activities & Transfers ({day.activities.length})
                  </span>
                  <button
                    type="button"
                    onClick={() => addActivity(day.id)}
                    className="inline-flex items-center gap-1 rounded-lg border border-[#dfd3cc] bg-[#fcf9f7] px-2.5 py-1 text-xs font-semibold text-[#413833] hover:bg-[#f2e8e2]"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Add Activity</span>
                  </button>
                </div>

                {day.activities.map((act, actIdx) => (
                  <div
                    key={act.id}
                    className="rounded-xl border border-[#ebe0d9] bg-[#fdfbfa] p-3.5"
                  >
                    <div className="grid gap-2.5 sm:grid-cols-12">
                      <div className="sm:col-span-2">
                        <input
                          type="text"
                          value={act.timeSlot}
                          onChange={(e) =>
                            updateActivity(day.id, act.id, {
                              timeSlot: e.target.value,
                            })
                          }
                          placeholder="09:30 AM"
                          className="w-full rounded-lg border border-[#dfd3cc] bg-white px-2.5 py-1.5 text-xs font-medium"
                        />
                      </div>
                      <div className="sm:col-span-3">
                        <select
                          value={act.category}
                          onChange={(e) =>
                            updateActivity(day.id, act.id, {
                              category: e.target.value as ActivityCategory,
                            })
                          }
                          className="w-full rounded-lg border border-[#dfd3cc] bg-white px-2.5 py-1.5 text-xs"
                        >
                          {CATEGORIES.map((c) => (
                            <option key={c.value} value={c.value}>
                              {c.label}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="sm:col-span-4">
                        <input
                          type="text"
                          value={act.title}
                          onChange={(e) =>
                            updateActivity(day.id, act.id, {
                              title: e.target.value,
                            })
                          }
                          placeholder="Activity title"
                          className="w-full rounded-lg border border-[#dfd3cc] bg-white px-2.5 py-1.5 text-xs font-semibold"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <input
                          type="text"
                          value={act.location}
                          onChange={(e) =>
                            updateActivity(day.id, act.id, {
                              location: e.target.value,
                            })
                          }
                          placeholder="Location"
                          className="w-full rounded-lg border border-[#dfd3cc] bg-white px-2.5 py-1.5 text-xs"
                        />
                      </div>
                      <div className="flex items-center justify-end gap-1 sm:col-span-1">
                        <button
                          type="button"
                          disabled={actIdx === 0}
                          onClick={() => moveActivity(day.id, actIdx, -1)}
                          className="rounded p-1 text-[#675b54] hover:bg-[#efe6e0] disabled:opacity-30"
                        >
                          <ArrowUp className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={actIdx === day.activities.length - 1}
                          onClick={() => moveActivity(day.id, actIdx, 1)}
                          className="rounded p-1 text-[#675b54] hover:bg-[#efe6e0] disabled:opacity-30"
                        >
                          <ArrowDown className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => removeActivity(day.id, act.id)}
                          className="rounded p-1 text-rose-700 hover:bg-rose-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                    <textarea
                      rows={2}
                      value={act.description}
                      onChange={(e) =>
                        updateActivity(day.id, act.id, {
                          description: e.target.value,
                        })
                      }
                      placeholder="Description / details shown to the client..."
                      className="mt-2 w-full rounded-lg border border-[#e3d8d1] bg-white px-2.5 py-1.5 text-xs text-[#4b423c]"
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
        ))}
      </section>

      {/* Inclusions, Exclusions & Terms */}
      <section className="rounded-2xl border border-[#e7dbd4] bg-white p-6 shadow-xs">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-serif text-lg font-bold text-[#181412]">
            Package Inclusions, Exclusions & Terms
          </h2>
          <button
            type="button"
            onClick={loadBrandDefaults}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#dfd3cc] px-3 py-1.5 text-xs font-semibold text-[#4c423d] hover:bg-[#f6efeb]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Load Al Goni Defaults</span>
          </button>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold text-[#544a44]">
              Inclusions (One per line)
            </label>
            <textarea
              rows={5}
              value={inclusionsText}
              onChange={(e) => {
                setInclusionsText(e.target.value);
                setDirty(true);
              }}
              className="mt-1.5 w-full rounded-xl border border-[#dfd3cc] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#544a44]">
              Exclusions (One per line)
            </label>
            <textarea
              rows={5}
              value={exclusionsText}
              onChange={(e) => {
                setExclusionsText(e.target.value);
                setDirty(true);
              }}
              className="mt-1.5 w-full rounded-xl border border-[#dfd3cc] px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold text-[#544a44]">
              Payment & Cancellation Terms
            </label>
            <textarea
              rows={3}
              value={itinerary.paymentTerms}
              onChange={(e) => patchItinerary({ paymentTerms: e.target.value })}
              className="mt-1.5 w-full rounded-xl border border-[#dfd3cc] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#544a44]">
              Internal Agent Notes (Not printed on client proposal)
            </label>
            <textarea
              rows={3}
              value={itinerary.internalNotes}
              onChange={(e) => patchItinerary({ internalNotes: e.target.value })}
              className="mt-1.5 w-full rounded-xl border border-[#dfd3cc] bg-[#fcf9f7] px-3 py-2 text-sm"
            />
          </div>
        </div>
      </section>
    </div>
  );
}

