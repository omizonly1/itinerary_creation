import { NextResponse } from "next/server";
import { duplicateItinerary } from "@/lib/db";

export async function POST(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const copy = await duplicateItinerary(id);
  if (!copy) {
    return NextResponse.json({ error: "Itinerary not found" }, { status: 404 });
  }
  return NextResponse.json({ itinerary: copy }, { status: 201 });
}
