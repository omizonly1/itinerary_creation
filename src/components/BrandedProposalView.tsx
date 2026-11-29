"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  ArrowLeft,
  BedDouble,
  Calendar,
  Car,
  Check,
  CheckCircle2,
  Compass,
  Copy,
  Globe,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Plane,
  Printer,
  Sparkles,
  Users,
  Utensils,
  XCircle,
} from "lucide-react";
import { formatCurrency, formatDisplayDate } from "@/lib/brand-defaults";
import { buildWhatsAppShareUrl } from "@/lib/whatsapp";
import { useClientOrigin } from "./useClientOrigin";
import type { ActivityCategory, CompanyProfile, Itinerary } from "@/lib/types";

interface BrandedProposalViewProps {
  itinerary: Itinerary;
  brand: CompanyProfile;
  showEditorControls?: boolean;
}

function CategoryIcon({
  category,
  color,
}: {
  category: ActivityCategory;
  color: string;
}) {
  const props = { className: "h-4 w-4", style: { color } };
  switch (category) {
    case "flight":
      return <Plane {...props} />;
    case "hotel":
      return <BedDouble {...props} />;
    case "transfer":
      return <Car {...props} />;
    case "dining":
      return <Utensils {...props} />;
    case "leisure":
      return <Sparkles {...props} />;
    case "sightseeing":
    default:
      return <Compass {...props} />;
  }
}

export function BrandedProposalView({
  itinerary,
  brand,
  showEditorControls = false,
}: BrandedProposalViewProps) {
  const origin = useClientOrigin();
  const [copied, setCopied] = useState(false);
  const pdfTitle = itinerary.title.trim() || brand.name;

  useEffect(() => {
    const previousTitle = document.title;
    document.title = pdfTitle;

    const handleBeforePrint = () => {
      document.title = pdfTitle;
    };
    window.addEventListener("beforeprint", handleBeforePrint);

    return () => {
      window.removeEventListener("beforeprint", handleBeforePrint);
      document.title = previousTitle;
    };
  }, [pdfTitle]);

  async function handleCopyLink() {
    const url = `${window.location.origin}/share/${itinerary.slug}`;
    await navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  function handlePrint() {
    document.title = pdfTitle;
    window.print();
  }

  function buildWhatsAppUrl(): string {
    return buildWhatsAppShareUrl(itinerary, brand, origin);
  }

  return (
    <div className="min-h-screen bg-[#f5efeb] py-6 px-3 sm:px-6 print-reset">
      {/* Floating Non-Print Action Bar */}
      <div className="no-print mx-auto mb-5 flex max-w-4xl flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#e5d8d0] bg-white px-4 py-3 shadow-xs">
        <div className="flex items-center gap-2">
          {showEditorControls ? (
            <Link
              href={`/itineraries/${itinerary.id}`}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#dfd3cc] px-3 py-1.5 text-xs font-semibold text-[#473e39] hover:bg-[#f6efeb]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to Editor</span>
            </Link>
          ) : (
            <span className="text-xs font-semibold text-[#6b5f58]">
              Proposal by {brand.name}
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleCopyLink}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#dfd3cc] px-3 py-1.5 text-xs font-semibold text-[#443b36] hover:bg-[#f6efeb]"
          >
            {copied ? (
              <Check className="h-3.5 w-3.5 text-emerald-600" />
            ) : (
              <Copy className="h-3.5 w-3.5" />
            )}
            <span>{copied ? "Share Link Copied" : "Copy Share Link"}</span>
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

          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center gap-1.5 rounded-lg px-4 py-1.5 text-xs font-semibold text-white shadow-xs hover:opacity-95"
            style={{ backgroundColor: brand.primaryColor }}
          >
            <Printer className="h-3.5 w-3.5" />
            <span>Print / Save as PDF</span>
          </button>
        </div>
      </div>

      {/* Branded Document Sheet */}
      <article className="mx-auto max-w-4xl overflow-hidden rounded-2xl border border-[#e5d8d0] bg-white shadow-md print-reset">
        {/* Top Accent Bar */}
        <div
          className="h-2.5 w-full"
          style={{
            background: `linear-gradient(90deg, ${brand.primaryColor}, ${brand.accentColor})`,
          }}
        />

        {/* Company Letterhead */}
        <header className="border-b border-[#efe6e0] px-6 py-6 sm:px-10">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4">
              <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-[#ede2db] bg-white p-1.5">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={brand.logoUrl}
                  alt={brand.name}
                  className="h-full w-full object-contain"
                />
              </div>
              <div>
                <h1 className="font-serif text-2xl font-bold tracking-tight text-[#111111]">
                  {brand.name}
                </h1>
                <p
                  className="text-sm font-medium italic"
                  style={{ color: brand.primaryColor }}
                >
                  &ldquo;{brand.tagline}&rdquo;
                </p>
                <p className="mt-1 text-xs text-[#5d524c]">{brand.address}</p>
              </div>
            </div>

            <div className="space-y-1 text-xs text-[#453c37] sm:text-right">
              <p className="inline-flex items-center gap-1.5 sm:justify-end">
                <Phone className="h-3.5 w-3.5" style={{ color: brand.primaryColor }} />
                <span className="font-semibold">{brand.phoneWhatsapp}</span>
              </p>
              <p className="flex items-center gap-1.5 sm:justify-end">
                <Mail className="h-3.5 w-3.5" style={{ color: brand.primaryColor }} />
                <span>{brand.email}</span>
              </p>
              <p className="flex items-center gap-1.5 sm:justify-end">
                <Globe className="h-3.5 w-3.5" style={{ color: brand.primaryColor }} />
                <span>{brand.website}</span>
              </p>
            </div>
          </div>
        </header>

        {/* Proposal Title & Client Summary Card */}
        <section className="border-b border-[#efe6e0] bg-[#fcf9f7] px-6 py-7 sm:px-10">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
            <div className="max-w-2xl">
              <p
                className="text-xs font-bold uppercase tracking-widest"
                style={{ color: brand.primaryColor }}
              >
                Prepared Exclusively for {itinerary.clientName}
              </p>
              <h2 className="mt-1.5 font-serif text-2xl font-bold text-[#111111] sm:text-3xl">
                {itinerary.title}
              </h2>
              {itinerary.summary && (
                <p className="mt-3 text-sm leading-relaxed text-[#4f4540]">
                  {itinerary.summary}
                </p>
              )}
            </div>

            {itinerary.packagePrice > 0 && (
              <div
                className="shrink-0 rounded-2xl border bg-white px-5 py-4 text-left sm:text-right shadow-xs"
                style={{ borderColor: `${brand.primaryColor}40` }}
              >
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#7a6d66]">
                  Package Price
                </p>
                <p
                  className="mt-0.5 font-serif text-2xl font-bold"
                  style={{ color: brand.primaryColor }}
                >
                  {formatCurrency(itinerary.packagePrice, itinerary.currency)}
                </p>
                {itinerary.pricePerPerson > 0 && (
                  <p className="mt-0.5 text-xs text-[#695e57]">
                    {formatCurrency(itinerary.pricePerPerson, itinerary.currency)}{" "}
                    per person
                  </p>
                )}
              </div>
            )}
          </div>

          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-xl border border-[#ece0d8] bg-white px-3.5 py-2.5">
              <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#7b6e67]">
                <MapPin className="h-3.5 w-3.5" style={{ color: brand.primaryColor }} />
                Destination
              </p>
              <p className="mt-1 text-sm font-bold text-[#181412]">
                {itinerary.destination}
              </p>
            </div>
            <div className="rounded-xl border border-[#ece0d8] bg-white px-3.5 py-2.5">
              <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#7b6e67]">
                <Calendar className="h-3.5 w-3.5" style={{ color: brand.primaryColor }} />
                Travel Dates
              </p>
              <p className="mt-1 text-sm font-bold text-[#181412]">
                {formatDisplayDate(itinerary.startDate)}
              </p>
            </div>
            <div className="rounded-xl border border-[#ece0d8] bg-white px-3.5 py-2.5">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#7b6e67]">
                Duration
              </p>
              <p className="mt-1 text-sm font-bold text-[#181412]">
                {itinerary.days.length} Days /{" "}
                {Math.max(0, itinerary.days.length - 1)} Nights
              </p>
            </div>
            <div className="rounded-xl border border-[#ece0d8] bg-white px-3.5 py-2.5">
              <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#7b6e67]">
                <Users className="h-3.5 w-3.5" style={{ color: brand.primaryColor }} />
                Travelers
              </p>
              <p className="mt-1 text-sm font-bold text-[#181412]">
                {itinerary.travelerCount} Guests ({itinerary.travelStyle})
              </p>
            </div>
          </div>
        </section>

        {/* Day-by-Day Itinerary */}
        <section className="px-6 py-8 sm:px-10">
          <h3 className="font-serif text-xl font-bold text-[#111111]">
            Day-by-Day Itinerary
          </h3>
          <div className="mt-5 space-y-6">
            {itinerary.days.map((day) => (
              <div
                key={day.id}
                className="print-avoid-break rounded-2xl border border-[#ebe0d9] bg-white p-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#f3eae4] pb-3.5">
                  <div className="flex items-center gap-3">
                    <span
                      className="inline-flex h-9 min-w-[2.5rem] items-center justify-center rounded-xl px-2.5 text-xs font-bold text-white"
                      style={{ backgroundColor: brand.primaryColor }}
                    >
                      Day {day.dayNumber}
                    </span>
                    <div>
                      <h4 className="font-serif text-lg font-bold text-[#111111]">
                        {day.title}
                      </h4>
                      {day.date && (
                        <p className="text-xs font-medium text-[#776a63]">
                          {formatDisplayDate(day.date)}
                        </p>
                      )}
                    </div>
                  </div>

                  {(day.hotelName || (day.mealPlan && day.mealPlan !== "None")) && (
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      {day.hotelName && (
                        <span className="inline-flex items-center gap-1 rounded-full border border-[#e7d9d1] bg-[#fcf8f6] px-2.5 py-1 font-medium text-[#433a35]">
                          <BedDouble
                            className="h-3.5 w-3.5"
                            style={{ color: brand.primaryColor }}
                          />
                          {day.hotelName}
                        </span>
                      )}
                      {day.mealPlan && day.mealPlan !== "None" && (
                        <span
                          className="rounded-full px-2.5 py-1 font-semibold text-white"
                          style={{ backgroundColor: brand.accentColor }}
                        >
                          Meals: {day.mealPlan}
                        </span>
                      )}
                    </div>
                  )}
                </div>

                {day.overview && (
                  <p className="mt-3 text-sm text-[#574d47]">{day.overview}</p>
                )}

                {day.activities.length > 0 && (
                  <div className="mt-4 space-y-3">
                    {day.activities.map((act) => (
                      <div
                        key={act.id}
                        className="flex items-start gap-3 rounded-xl bg-[#fcfaf8] px-3.5 py-2.5"
                      >
                        <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-[#e8dbd3] bg-white">
                          <CategoryIcon
                            category={act.category}
                            color={brand.primaryColor}
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-baseline justify-between gap-2">
                            <p className="text-sm font-bold text-[#181412]">
                              {act.title}
                            </p>
                            <span className="text-xs font-semibold text-[#7b6d65]">
                              {act.timeSlot}
                              {act.location ? ` • ${act.location}` : ""}
                            </span>
                          </div>
                          {act.description && (
                            <p className="mt-1 text-xs leading-relaxed text-[#5c524c]">
                              {act.description}
                            </p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* Inclusions & Exclusions */}
        {(itinerary.inclusions.length > 0 || itinerary.exclusions.length > 0) && (
          <section className="print-avoid-break border-t border-[#efe6e0] bg-[#fcf9f7] px-6 py-7 sm:px-10">
            <div className="grid gap-6 sm:grid-cols-2">
              <div>
                <h3 className="flex items-center gap-2 font-serif text-lg font-bold text-[#111111]">
                  <CheckCircle2 className="h-5 w-5 text-emerald-700" />
                  <span>Package Inclusions</span>
                </h3>
                <ul className="mt-3 space-y-2 text-sm text-[#433a35]">
                  {itinerary.inclusions.map((inc, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-600" />
                      <span>{inc}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h3 className="flex items-center gap-2 font-serif text-lg font-bold text-[#111111]">
                  <XCircle className="h-5 w-5 text-rose-700" />
                  <span>Package Exclusions</span>
                </h3>
                <ul className="mt-3 space-y-2 text-sm text-[#433a35]">
                  {itinerary.exclusions.map((exc, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-rose-600" />
                      <span>{exc}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {itinerary.paymentTerms && (
              <div className="mt-6 rounded-xl border border-[#eaded7] bg-white p-4">
                <p className="text-xs font-bold uppercase tracking-wider text-[#74665f]">
                  Booking, Payment & Cancellation Terms
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-[#574d47]">
                  {itinerary.paymentTerms}
                </p>
              </div>
            )}
          </section>
        )}

        {/* Official Compliance & Contact Footer */}
          <footer
            className="print-avoid-break border-t-2 bg-[#faf7f5] px-6 py-6 text-[#181412] print:bg-white sm:px-10"
            style={{ borderTopColor: brand.primaryColor }}
          >
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                  <p className="font-serif text-base font-bold text-[#111111]">
                    {brand.name}
                  </p>
                  <p className="text-xs text-[#5c524c]">
                    {brand.tagline} • {brand.address}
                  </p>
              </div>
                <div className="space-y-0.5 text-xs text-[#453c37] sm:text-right">
                  <p>
                    Call / WhatsApp:{" "}
                      <span className="font-semibold text-[#111111]">
                        {brand.phoneWhatsapp}
                      </span>
                  </p>
                    <p className="text-[#5c524c]">
                      {brand.email} • {brand.website}
                    </p>
                </div>
              </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#e7dbd4] pt-3 text-[11px] font-semibold tracking-wide text-[#4c423d]">
                  <span>GST: {brand.gstNumber}</span>
                  <span>GOVT ID: {brand.govtId}</span>
                  <span>IATA Code: {brand.iataCode}</span>
                </div>
              </footer>
            </article>
          </div>
          );
}

