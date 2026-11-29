import { Suspense } from "react";
import { connection } from "next/server";

export const dynamic = "force-dynamic";
import { AppHeader } from "@/components/AppHeader";
import { BrandSettingsClient } from "@/components/BrandSettingsClient";
import { PageShellFallback } from "@/components/PageShellFallback";
import { getCompanyProfile } from "@/lib/db";

async function SettingsContent() {
  await connection();
  const brand = await getCompanyProfile();

  return (
    <>
      <AppHeader brand={brand} />
      <main className="flex-1">
        <BrandSettingsClient initialProfile={brand} />
      </main>
    </>
  );
}

export default function SettingsPage() {
  return (
    <Suspense fallback={<PageShellFallback />}>
      <SettingsContent />
    </Suspense>
  );
}

