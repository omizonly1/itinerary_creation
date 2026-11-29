import { notFound } from "next/navigation";
import { Suspense } from "react";
import { connection } from "next/server";

export const dynamic = "force-dynamic";
import { AppHeader } from "@/components/AppHeader";
import { ItineraryEditorClient } from "@/components/ItineraryEditorClient";
import { PageShellFallback } from "@/components/PageShellFallback";
import { getCompanyProfile, getItineraryById } from "@/lib/db";

async function EditorContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await connection();
  const { id } = await params;
  const brand = await getCompanyProfile();
  const itinerary = await getItineraryById(id);

  if (!itinerary) {
    notFound();
  }

  return (
    <>
      <AppHeader brand={brand} />
      <main className="flex-1">
        <ItineraryEditorClient initialItinerary={itinerary} brand={brand} />
      </main>
    </>
  );
}

export default function ItineraryEditorPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<PageShellFallback />}>
      <EditorContent params={params} />
    </Suspense>
  );
}

