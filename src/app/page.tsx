import { Suspense } from "react";
import { connection } from "next/server";

export const dynamic = "force-dynamic";
import { AppHeader } from "@/components/AppHeader";
import { DashboardClient } from "@/components/DashboardClient";
import { PageShellFallback } from "@/components/PageShellFallback";
import { getCompanyProfile, listItineraries } from "@/lib/db";

async function DashboardContent() {
  await connection();
  const brand = await getCompanyProfile();
  const itineraries = await listItineraries();

  return (
    <>
      <AppHeader brand={brand} />
      <main className="flex-1">
        <DashboardClient initialItineraries={itineraries} brand={brand} />
      </main>
    </>
  );
}

export default function HomePage() {
  return (
    <Suspense fallback={<PageShellFallback />}>
      <DashboardContent />
    </Suspense>
  );
}
