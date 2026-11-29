"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowRight, FilePlus2, Sparkles } from "lucide-react";
import { addDaysToDateString } from "@/lib/brand-defaults";
import type {
  BudgetTier,
  CompanyProfile,
  CurrencyCode,
  TravelStyle,
  TripPace,
} from "@/lib/types";

interface NewItineraryClientProps {
  brand: CompanyProfile;
  aiConfigured: boolean;
}

const POPULAR_DESTINATIONS = [
  "Darjeeling & Gangtok",
  "Kashmir Valley",
  "Kerala Backwaters",
  "Rajasthan Heritage",
  "Dubai & Abu Dhabi",
  "Goa Beach Retreat",
  "Bali, Indonesia",
  "Thailand (Bangkok & Phuket)",
];

export function NewItineraryClient({
  brand,
  aiConfigured,
}: NewItineraryClientProps) {
  const router = useRouter();

  const defaultStart = addDaysToDateString(
    new Date().toISOString().slice(0, 10),
    14
  );

  const [clientName, setClientName] = useState("");
  const [clientPhone, setClientPhone] = useState("");
  const [clientEmail, setClientEmail] = useState("");
  const [destination, setDestination] = useState("");
  const [title, setTitle] = useState("");
  const [startDate, setStartDate] = useState(defaultStart);
  const [durationDays, setDurationDays] = useState(5);
  const [travelerCount, setTravelerCount] = useState(2);
  const [travelStyle, setTravelStyle] = useState<TravelStyle>("Family");
  const [budgetTier, setBudgetTier] = useState<BudgetTier>("Standard");
  const [currency, setCurrency] = useState<CurrencyCode>("INR");
  const [pace, setPace] = useState<TripPace>("Balanced");
  const [interests, setInterests] = useState("");
  const [specialRequests, setSpecialRequests] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleGenerate(e: React.FormEvent) {
    e.preventDefault();
    if (!destination.trim()) {
      setError("Please enter a destination to generate the itinerary.");
      return;
    }

    setError(null);
    setIsSubmitting(true);
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim() || undefined,
          clientName: clientName.trim() || "Valued Guest",
          clientPhone,
          clientEmail,
          destination,
          startDate,
          durationDays,
          travelerCount,
          travelStyle,
          budgetTier,
          currency,
          pace,
          interests,
          specialRequests,
        }),
      });
      const data = (await res.json()) as {
        itinerary?: { id: string };
        error?: string;
      };
      if (!res.ok || !data.itinerary) {
        throw new Error(data.error || "Failed to generate itinerary");
      }
      router.push(`/itineraries/${data.itinerary.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
      setIsSubmitting(false);
    }
  }

  async function handleCreateBlank() {
    setError(null);
    setIsSubmitting(true);
    try {
      const res = await fetch("/api/itineraries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim() || undefined,
          clientName: clientName.trim() || "Valued Guest",
          clientPhone,
          clientEmail,
          destination: destination.trim() || "Custom Destination",
          startDate,
          durationDays,
          travelerCount,
          travelStyle,
          currency,
        }),
      });
      const data = (await res.json()) as {
        itinerary?: { id: string };
        error?: string;
      };
      if (!res.ok || !data.itinerary) {
        throw new Error(data.error || "Failed to create blank itinerary");
      }
      router.push(`/itineraries/${data.itinerary.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
      setIsSubmitting(false);
    }
  }

  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-8 sm:px-6">
      <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-serif text-2xl font-bold text-[#181412] sm:text-3xl">
            Generate Trip Itinerary
          </h1>
          <p className="mt-1 text-sm text-[#665b55]">
            Enter the trip brief below to generate a structured day-by-day draft
            for <span className="font-semibold">{brand.name}</span>.
          </p>
        </div>
        <div className="inline-flex items-center gap-2 self-start rounded-full border border-[#e7d6cd] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#6e4638]">
          <Sparkles className="h-3.5 w-3.5 text-[#a65e46]" />
          <span>
            {aiConfigured
              ? "Gemini AI + Smart Templates Active"
              : "Smart Destination Engine Active"}
          </span>
        </div>
      </div>

      <form
        onSubmit={handleGenerate}
        className="space-y-6 rounded-2xl border border-[#e8dcd5] bg-white p-6 shadow-xs sm:p-8"
      >
        {error && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
            {error}
          </div>
        )}

        {/* Quick Destination Chips */}
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-[#746760]">
            Popular Destinations (Quick Fill)
          </label>
          <div className="mt-2 flex flex-wrap gap-2">
            {POPULAR_DESTINATIONS.map((dest) => (
              <button
                key={dest}
                type="button"
                onClick={() => setDestination(dest)}
                className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                  destination === dest
                    ? "border-transparent text-white"
                    : "border-[#e3d7d0] bg-[#fcf9f7] text-[#4e443e] hover:bg-[#f2e8e2]"
                }`}
                style={
                  destination === dest
                    ? { backgroundColor: brand.primaryColor }
                    : undefined
                }
              >
                {dest}
              </button>
            ))}
          </div>
        </div>

        {/* Client Details */}
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="block text-xs font-semibold text-[#473e39]">
              Client Name
            </label>
            <input
              type="text"
              value={clientName}
              onChange={(e) => setClientName(e.target.value)}
              placeholder="e.g. Mr. Rahul Mondal"
              className="mt-1.5 w-full rounded-xl border border-[#dfd3cc] px-3.5 py-2.5 text-sm focus:border-[#a65e46] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#473e39]">
              Client WhatsApp / Phone
            </label>
            <input
              type="text"
              value={clientPhone}
              onChange={(e) => setClientPhone(e.target.value)}
              placeholder="+91 98XXXXXXXX"
              className="mt-1.5 w-full rounded-xl border border-[#dfd3cc] px-3.5 py-2.5 text-sm focus:border-[#a65e46] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#473e39]">
              Client Email
            </label>
            <input
              type="email"
              value={clientEmail}
              onChange={(e) => setClientEmail(e.target.value)}
              placeholder="client@example.com"
              className="mt-1.5 w-full rounded-xl border border-[#dfd3cc] px-3.5 py-2.5 text-sm focus:border-[#a65e46] focus:outline-none"
            />
          </div>
        </div>

        {/* Destination & Package Title */}
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold text-[#473e39]">
              Destination *
            </label>
            <input
              type="text"
              required
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
              placeholder="e.g. Darjeeling & Gangtok, Kashmir, Dubai..."
              className="mt-1.5 w-full rounded-xl border border-[#dfd3cc] px-3.5 py-2.5 text-sm focus:border-[#a65e46] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#473e39]">
              Custom Package Title (Optional)
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Auto-generated if left blank"
              className="mt-1.5 w-full rounded-xl border border-[#dfd3cc] px-3.5 py-2.5 text-sm focus:border-[#a65e46] focus:outline-none"
            />
          </div>
        </div>

        {/* Dates & Group */}
        <div className="grid gap-4 sm:grid-cols-4">
          <div>
            <label className="block text-xs font-semibold text-[#473e39]">
              Start Date
            </label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-[#dfd3cc] px-3.5 py-2.5 text-sm focus:border-[#a65e46] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#473e39]">
              Duration (Days)
            </label>
            <input
              type="number"
              min={1}
              max={21}
              value={durationDays}
              onChange={(e) => setDurationDays(Number(e.target.value) || 1)}
              className="mt-1.5 w-full rounded-xl border border-[#dfd3cc] px-3.5 py-2.5 text-sm focus:border-[#a65e46] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#473e39]">
              Travelers (Pax)
            </label>
            <input
              type="number"
              min={1}
              max={100}
              value={travelerCount}
              onChange={(e) => setTravelerCount(Number(e.target.value) || 1)}
              className="mt-1.5 w-full rounded-xl border border-[#dfd3cc] px-3.5 py-2.5 text-sm focus:border-[#a65e46] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#473e39]">
              Currency
            </label>
            <select
              value={currency}
              onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
              className="mt-1.5 w-full rounded-xl border border-[#dfd3cc] bg-white px-3.5 py-2.5 text-sm focus:border-[#a65e46] focus:outline-none"
            >
              <option value="INR">INR (₹)</option>
              <option value="USD">USD ($)</option>
              <option value="EUR">EUR (€)</option>
              <option value="AED">AED</option>
            </select>
          </div>
        </div>

        {/* Style, Budget, Pace */}
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="block text-xs font-semibold text-[#473e39]">
              Travel Style
            </label>
            <select
              value={travelStyle}
              onChange={(e) => setTravelStyle(e.target.value as TravelStyle)}
              className="mt-1.5 w-full rounded-xl border border-[#dfd3cc] bg-white px-3.5 py-2.5 text-sm focus:border-[#a65e46] focus:outline-none"
            >
              {[
                "Leisure",
                "Family",
                "Honeymoon",
                "Adventure",
                "Luxury",
                "Pilgrimage",
                "Corporate",
              ].map((style) => (
                <option key={style} value={style}>
                  {style}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#473e39]">
              Hotel & Budget Tier
            </label>
            <select
              value={budgetTier}
              onChange={(e) => setBudgetTier(e.target.value as BudgetTier)}
              className="mt-1.5 w-full rounded-xl border border-[#dfd3cc] bg-white px-3.5 py-2.5 text-sm focus:border-[#a65e46] focus:outline-none"
            >
              {["Budget", "Standard", "Premium", "Luxury"].map((tier) => (
                <option key={tier} value={tier}>
                  {tier}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#473e39]">
              Daily Pace
            </label>
            <select
              value={pace}
              onChange={(e) => setPace(e.target.value as TripPace)}
              className="mt-1.5 w-full rounded-xl border border-[#dfd3cc] bg-white px-3.5 py-2.5 text-sm focus:border-[#a65e46] focus:outline-none"
            >
              {["Relaxed", "Balanced", "Packed"].map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Interests & Notes */}
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold text-[#473e39]">
              Key Interests / Highlights
            </label>
            <input
              type="text"
              value={interests}
              onChange={(e) => setInterests(e.target.value)}
              placeholder="e.g. Heritage forts, local food, snow views, river rafting"
              className="mt-1.5 w-full rounded-xl border border-[#dfd3cc] px-3.5 py-2.5 text-sm focus:border-[#a65e46] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#473e39]">
              Special Requests / Agent Notes
            </label>
            <input
              type="text"
              value={specialRequests}
              onChange={(e) => setSpecialRequests(e.target.value)}
              placeholder="e.g. Vegetarian meals, senior-friendly pace, Innova Crysta"
              className="mt-1.5 w-full rounded-xl border border-[#dfd3cc] px-3.5 py-2.5 text-sm focus:border-[#a65e46] focus:outline-none"
            />
          </div>
        </div>

        <div className="flex flex-col-reverse gap-3 border-t border-[#f0e7e1] pt-5 sm:flex-row sm:items-center sm:justify-between">
          <button
            type="button"
            disabled={isSubmitting}
            onClick={handleCreateBlank}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#dcd0c8] bg-white px-4 py-2.5 text-sm font-semibold text-[#433a35] hover:bg-[#f7f0ec] disabled:opacity-50"
          >
            <FilePlus2 className="h-4 w-4" />
            <span>Start Blank Draft Instead</span>
          </button>

          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex items-center justify-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold text-white shadow-sm hover:opacity-95 disabled:opacity-60"
            style={{ backgroundColor: brand.primaryColor }}
          >
            <Sparkles className="h-4 w-4" />
            <span>
              {isSubmitting ? "Generating Draft..." : "Generate Itinerary Draft"}
            </span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </form>
    </div>
  );
}

