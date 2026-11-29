import { NextResponse } from "next/server";
import { getCompanyProfile, updateCompanyProfile } from "@/lib/db";

const ALLOWED_TYPES = new Set([
  "image/png",
  "image/jpeg",
  "image/webp",
  "image/svg+xml",
]);

export async function GET(request: Request) {
  try {
    const profile = await getCompanyProfile();
    if (profile.logoUrl.startsWith("data:")) {
      const match = /^data:([^;]+);base64,(.+)$/.exec(profile.logoUrl);
      if (match) {
        const mimeType = match[1];
        const bytes = Buffer.from(match[2], "base64");
        return new NextResponse(bytes, {
          status: 200,
          headers: {
            "Content-Type": mimeType,
            "Cache-Control": "no-store",
          },
        });
      }
    }

    const fallbackUrl = new URL("/brand/al-goni-logo.png", request.url);
    return NextResponse.redirect(fallbackUrl);
  } catch {
    const fallbackUrl = new URL("/brand/al-goni-logo.png", request.url);
    return NextResponse.redirect(fallbackUrl);
  }
}

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "No image file provided" }, { status: 400 });
    }

    if (!ALLOWED_TYPES.has(file.type)) {
      return NextResponse.json(
        { error: "Unsupported format. Please upload PNG, JPG, WebP, or SVG." },
        { status: 400 }
      );
    }

    if (file.size > 2 * 1024 * 1024) {
      return NextResponse.json(
        { error: "Logo file must be 2 MB or smaller." },
        { status: 400 }
      );
    }

    const bytes = Buffer.from(await file.arrayBuffer());
    const logoUrl = `data:${file.type};base64,${bytes.toString("base64")}`;
    const profile = await updateCompanyProfile({ logoUrl });

    return NextResponse.json({ logoUrl, profile });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to upload logo" },
      { status: 500 }
    );
  }
}
