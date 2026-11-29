import { Suspense } from "react";
import { connection } from "next/server";

export const dynamic = "force-dynamic";
import { AppHeader } from "@/components/AppHeader";
import { NewItineraryClient } from "@/components/NewItineraryClient";
import { PageShellFallback } from "@/components/PageShellFallback";
import { getCompanyProfile } from "@/lib/db";

async function NewItineraryContent() {
  await connection();
  const brand = await getCompanyProfile();
  const aiConfigured = Boolean(process.env.GEMINI_API_KEY?.trim());

  return (
    <>
      <AppHeader brand={brand} />
      <main className="flex-1">
        <NewItineraryClient brand={brand} aiConfigured={aiConfigured} />
      </main>
    </>
  );
}

export default function NewItineraryPage() {
  return (
    <Suspense fallback={<PageShellFallback />}>
      <NewItineraryContent />
    </Suspense>
  );
}

