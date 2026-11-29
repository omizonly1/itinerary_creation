import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { connection } from "next/server";

export const dynamic = "force-dynamic";
import { BrandedProposalView } from "@/components/BrandedProposalView";
import { PageShellFallback } from "@/components/PageShellFallback";
import { getCompanyProfile, getItineraryBySlug } from "@/lib/db";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  await connection();
  const { slug } = await params;
  const itinerary = await getItineraryBySlug(slug);
  const brand = await getCompanyProfile();
  return {
    title: itinerary?.title?.trim() || brand.name,
  };
}

async function ShareContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  await connection();
  const { slug } = await params;
  const brand = await getCompanyProfile();
  const itinerary = await getItineraryBySlug(slug);

  if (!itinerary) {
    notFound();
  }

  return (
    <BrandedProposalView
      itinerary={itinerary}
      brand={brand}
      showEditorControls={false}
    />
  );
}

export default function SharedItineraryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense fallback={<PageShellFallback />}>
      <ShareContent params={params} />
    </Suspense>
  );
}

