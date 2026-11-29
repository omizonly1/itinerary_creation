import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { connection } from "next/server";

export const dynamic = "force-dynamic";
import { BrandedProposalView } from "@/components/BrandedProposalView";
import { PageShellFallback } from "@/components/PageShellFallback";
import { getCompanyProfile, getItineraryById } from "@/lib/db";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  await connection();
  const { id } = await params;
  const itinerary = await getItineraryById(id);
  const brand = await getCompanyProfile();
  return {
    title: itinerary?.title?.trim() || brand.name,
  };
}

async function PreviewContent({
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
    <BrandedProposalView
      itinerary={itinerary}
      brand={brand}
      showEditorControls={true}
    />
  );
}

export default function ItineraryPreviewPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<PageShellFallback />}>
      <PreviewContent params={params} />
    </Suspense>
  );
}

