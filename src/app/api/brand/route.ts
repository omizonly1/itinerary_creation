import { NextResponse } from "next/server";
import {
  getCompanyProfile,
  resetCompanyProfile,
  updateCompanyProfile,
} from "@/lib/db";

export async function GET() {
  try {
    const profile = await getCompanyProfile();
    return NextResponse.json({
      profile,
      aiConfigured: Boolean(process.env.GEMINI_API_KEY?.trim()),
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to load brand settings" },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request) {
  try {
    const body = (await request.json()) as Record<string, unknown>;
    if (body.reset === true) {
      const profile = await resetCompanyProfile();
      return NextResponse.json({ profile });
    }

    const patch: Record<string, unknown> = {};
    const stringFields = [
      "name",
      "tagline",
      "logoUrl",
      "primaryColor",
      "accentColor",
      "address",
      "website",
      "email",
      "phoneWhatsapp",
      "gstNumber",
      "govtId",
      "iataCode",
      "termsAndConditions",
    ] as const;

    for (const key of stringFields) {
      if (typeof body[key] === "string") {
        patch[key] = body[key];
      }
    }

    if (Array.isArray(body.defaultInclusions)) {
      patch.defaultInclusions = body.defaultInclusions
        .map((item) => String(item).trim())
        .filter(Boolean);
    }
    if (Array.isArray(body.defaultExclusions)) {
      patch.defaultExclusions = body.defaultExclusions
        .map((item) => String(item).trim())
        .filter(Boolean);
    }

    const profile = await updateCompanyProfile(patch);
    return NextResponse.json({ profile });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to update brand settings" },
      { status: 400 }
    );
  }
}
