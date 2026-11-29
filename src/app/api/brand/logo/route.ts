import fs from "node:fs";
import path from "node:path";
import { NextResponse } from "next/server";
import { updateCompanyProfile } from "@/lib/db";

const UPLOAD_DIR = path.join(process.cwd(), "data", "uploads");
const DEFAULT_LOGO_PATH = path.join(process.cwd(), "public", "brand", "al-goni-logo.png");

const MIME_TO_EXT: Record<string, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
  "image/svg+xml": "svg",
};

const EXT_TO_MIME: Record<string, string> = {
  png: "image/png",
  jpg: "image/jpeg",
  webp: "image/webp",
  svg: "image/svg+xml",
};

function findUploadedLogo(): { filePath: string; mimeType: string } | null {
  if (!fs.existsSync(UPLOAD_DIR)) return null;
  for (const ext of Object.keys(EXT_TO_MIME)) {
    const candidate = path.join(UPLOAD_DIR, `brand-logo.${ext}`);
    if (fs.existsSync(candidate)) {
      return { filePath: candidate, mimeType: EXT_TO_MIME[ext] };
    }
  }
  return null;
}

export async function GET() {
  const uploaded = findUploadedLogo();
  const target = uploaded ?? {
    filePath: DEFAULT_LOGO_PATH,
    mimeType: "image/png",
  };

  if (!fs.existsSync(/*turbopackIgnore: true*/ target.filePath)) {
    return NextResponse.json({ error: "Logo not found" }, { status: 404 });
  }

  const buffer = fs.readFileSync(/*turbopackIgnore: true*/ target.filePath);
  return new NextResponse(buffer, {
    status: 200,
    headers: {
      "Content-Type": target.mimeType,
      "Cache-Control": "no-store",
    },
  });
}

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "No image file provided" }, { status: 400 });
    }

    const ext = MIME_TO_EXT[file.type];
    if (!ext) {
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

    fs.mkdirSync(UPLOAD_DIR, { recursive: true });
    for (const existingExt of Object.keys(EXT_TO_MIME)) {
      const oldPath = path.join(UPLOAD_DIR, `brand-logo.${existingExt}`);
      if (fs.existsSync(oldPath)) {
        fs.unlinkSync(oldPath);
      }
    }

    const bytes = Buffer.from(await file.arrayBuffer());
    const destPath = path.join(UPLOAD_DIR, `brand-logo.${ext}`);
    fs.writeFileSync(destPath, bytes);

    const logoUrl = `/api/brand/logo?v=${Date.now()}`;
    const profile = updateCompanyProfile({ logoUrl });

    return NextResponse.json({ logoUrl, profile });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to upload logo" },
      { status: 500 }
    );
  }
}

