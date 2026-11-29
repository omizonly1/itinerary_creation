import { NextResponse } from "next/server";
import { addDaysToDateString } from "@/lib/brand-defaults";
import { createItinerary, getCompanyProfile } from "@/lib/db";
import { generateItineraryDraft } from "@/lib/generator";
import type { GenerateItineraryInput } from "@/lib/types";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Partial<GenerateItineraryInput>;
    const destination = body.destination?.trim();
    if (!destination) {
      return NextResponse.json(
        { error: "Destination is required." },
        { status: 400 }
      );
    }

    const startDate =
      body.startDate || addDaysToDateString(new Date().toISOString().slice(0, 10), 14);
    const durationDays = Math.max(1, Math.min(21, Number(body.durationDays) || 4));
    const travelerCount = Math.max(1, Math.min(100, Number(body.travelerCount) || 2));

    const input: GenerateItineraryInput = {
      title: body.title,
      clientName: body.clientName?.trim() || "Valued Guest",
      clientPhone: body.clientPhone?.trim() || "",
      clientEmail: body.clientEmail?.trim() || "",
      destination,
      startDate,
      durationDays,
      travelerCount,
      travelStyle: body.travelStyle || "Leisure",
      budgetTier: body.budgetTier || "Standard",
      currency: body.currency || "INR",
      pace: body.pace || "Balanced",
      interests: body.interests?.trim() || "",
      specialRequests: body.specialRequests?.trim() || "",
      mode: body.mode || "auto",
    };

    const draft = await generateItineraryDraft(input);
    const brand = await getCompanyProfile();

    const itinerary = await createItinerary({
      status: "draft",
      title: draft.title,
      clientName: input.clientName,
      clientPhone: input.clientPhone || "",
      clientEmail: input.clientEmail || "",
      destination: input.destination,
      startDate,
      endDate: addDaysToDateString(startDate, Math.max(0, draft.days.length - 1)),
      durationDays: draft.days.length,
      travelerCount,
      travelStyle: input.travelStyle,
      currency: input.currency,
      packagePrice: draft.packagePrice,
      pricePerPerson: draft.pricePerPerson,
      summary: draft.summary,
      inclusions:
        draft.inclusions && draft.inclusions.length > 0
          ? draft.inclusions
          : [...brand.defaultInclusions],
      exclusions:
        draft.exclusions && draft.exclusions.length > 0
          ? draft.exclusions
          : [...brand.defaultExclusions],
      paymentTerms: brand.termsAndConditions,
      internalNotes: input.specialRequests || "",
      days: draft.days,
    });

    return NextResponse.json(
      {
        itinerary,
        source: draft.source,
        warning: draft.warning,
      },
      { status: 201 }
    );
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Generation failed" },
      { status: 500 }
    );
  }
}
