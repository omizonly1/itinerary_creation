import { NextResponse } from "next/server";
import { addDaysToDateString } from "@/lib/brand-defaults";
import {
  createItinerary,
  getCompanyProfile,
  listItineraries,
} from "@/lib/db";
import type { ItineraryDay, ItineraryStatus } from "@/lib/types";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const query = searchParams.get("q") || undefined;
    const statusParam = searchParams.get("status") || "all";
    const status =
      statusParam === "draft" || statusParam === "sent" || statusParam === "approved"
        ? (statusParam as ItineraryStatus)
        : "all";

    const itineraries = await listItineraries({ query, status });
    return NextResponse.json({ itineraries });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to list itineraries" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Record<string, unknown>;
    const brand = await getCompanyProfile();

    const durationDays = Math.max(1, Math.min(21, Number(body.durationDays) || 3));
    const startDate =
      typeof body.startDate === "string" && body.startDate
        ? body.startDate
        : addDaysToDateString(new Date().toISOString().slice(0, 10), 14);
    const endDate =
      typeof body.endDate === "string" && body.endDate
        ? body.endDate
        : addDaysToDateString(startDate, durationDays - 1);

    const destination =
      typeof body.destination === "string" && body.destination.trim()
        ? body.destination.trim()
        : "Custom Destination";
    const title =
      typeof body.title === "string" && body.title.trim()
        ? body.title.trim()
        : `${durationDays}-Day ${destination} Itinerary`;

    const days: ItineraryDay[] = Array.isArray(body.days)
      ? (body.days as ItineraryDay[])
      : Array.from({ length: durationDays }, (_, idx) => ({
          id: crypto.randomUUID(),
          dayNumber: idx + 1,
          date: addDaysToDateString(startDate, idx),
          title:
            idx === 0
              ? `Arrival in ${destination}`
              : idx === durationDays - 1 && durationDays > 1
                ? `Departure from ${destination}`
                : `${destination} Exploration — Day ${idx + 1}`,
          overview: "",
          hotelName: idx === durationDays - 1 && durationDays > 1 ? "Check-out" : "",
          mealPlan: "CP",
          activities: [],
        }));

    const travelerCount = Math.max(1, Number(body.travelerCount) || 2);
    const pricePerPerson = Math.max(0, Number(body.pricePerPerson) || 0);
    const packagePrice =
      body.packagePrice !== undefined
        ? Math.max(0, Number(body.packagePrice) || 0)
        : pricePerPerson * travelerCount;

    const itinerary = await createItinerary({
      status:
        body.status === "sent" || body.status === "approved"
          ? body.status
          : "draft",
      title,
      clientName:
        typeof body.clientName === "string" && body.clientName.trim()
          ? body.clientName.trim()
          : "Valued Guest",
      clientPhone: typeof body.clientPhone === "string" ? body.clientPhone : "",
      clientEmail: typeof body.clientEmail === "string" ? body.clientEmail : "",
      destination,
      startDate,
      endDate,
      durationDays: days.length,
      travelerCount,
      travelStyle:
        typeof body.travelStyle === "string"
          ? (body.travelStyle as never)
          : "Leisure",
      currency:
        body.currency === "USD" ||
        body.currency === "EUR" ||
        body.currency === "AED"
          ? body.currency
          : "INR",
      packagePrice,
      pricePerPerson,
      summary: typeof body.summary === "string" ? body.summary : "",
      inclusions: Array.isArray(body.inclusions)
        ? (body.inclusions as string[])
        : [...brand.defaultInclusions],
      exclusions: Array.isArray(body.exclusions)
        ? (body.exclusions as string[])
        : [...brand.defaultExclusions],
      paymentTerms:
        typeof body.paymentTerms === "string"
          ? body.paymentTerms
          : brand.termsAndConditions,
      internalNotes:
        typeof body.internalNotes === "string" ? body.internalNotes : "",
      days,
    });

    return NextResponse.json({ itinerary }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to create itinerary" },
      { status: 400 }
    );
  }
}
