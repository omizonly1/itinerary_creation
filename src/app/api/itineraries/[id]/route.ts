import { NextResponse } from "next/server";
import {
  deleteItinerary,
  getItineraryById,
  updateItinerary,
} from "@/lib/db";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const itinerary = await getItineraryById(id);
  if (!itinerary) {
    return NextResponse.json({ error: "Itinerary not found" }, { status: 404 });
  }
  return NextResponse.json({ itinerary });
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const body = (await request.json()) as Record<string, unknown>;
    const updated = await updateItinerary(id, body);
    if (!updated) {
      return NextResponse.json({ error: "Itinerary not found" }, { status: 404 });
    }
    return NextResponse.json({ itinerary: updated });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to update itinerary" },
      { status: 400 }
    );
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const deleted = await deleteItinerary(id);
  if (!deleted) {
    return NextResponse.json({ error: "Itinerary not found" }, { status: 404 });
  }
  return NextResponse.json({ deleted: true });
}
