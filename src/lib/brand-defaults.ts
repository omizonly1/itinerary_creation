import type { CompanyProfile, CurrencyCode } from "./types";

export const DEFAULT_COMPANY_PROFILE: Omit<CompanyProfile, "updatedAt"> = {
  id: "default",
  name: "Al Goni Tours and Travels",
  tagline: "Crafting Your Perfect Getaway",
  logoUrl: "/brand/al-goni-logo.png",
  primaryColor: "#A65E46",
  accentColor: "#B8686E",
  address: "Alam Market, Pandua, Hooghly, West Bengal, India, 712149",
  website: "www.algonitours.com",
  email: "info@algonitours.com",
  phoneWhatsapp: "+91 9564620164",
  gstNumber: "19ANLPG7018G1ZW",
  govtId: "WB-07-0140562",
  iataCode: "14041775",
  defaultInclusions: [
    "Accommodation in well-appointed hotels on double/twin sharing basis",
    "Daily breakfast and meals as specified in each day's meal plan",
    "Private air-conditioned vehicle for all airport/station transfers and sightseeing",
    "All toll taxes, parking fees, fuel charges, and driver allowances",
    "Dedicated travel assistance from Al Goni Tours and Travels throughout the trip",
  ],
  defaultExclusions: [
    "Airfare or railway tickets unless explicitly added to the package",
    "Monument entry tickets, camera charges, ropeway, or adventure activity fees",
    "Lunches, room service, laundry, tips, and personal expenses",
    "Travel insurance and applicable GST unless itemized separately",
    "Expenses arising from weather delays, roadblocks, or unforeseen circumstances",
  ],
  termsAndConditions:
    "25% advance deposit required upon confirmation; balance payable 15 days prior to departure. Standard hotel check-in is 2:00 PM and check-out is 11:00 AM. Rates are subject to availability at the time of booking.",
};

export function formatCurrency(amount: number, currency: CurrencyCode): string {
  const safeAmount = Number.isFinite(amount) ? amount : 0;
  try {
    return new Intl.NumberFormat(currency === "INR" ? "en-IN" : "en-US", {
      style: "currency",
      currency,
      maximumFractionDigits: 0,
    }).format(safeAmount);
  } catch {
    return `${currency} ${safeAmount.toLocaleString()}`;
  }
}

export function addDaysToDateString(startDate: string, offsetDays: number): string {
  if (!startDate) return "";
  const parsed = new Date(`${startDate}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return "";
  parsed.setUTCDate(parsed.getUTCDate() + offsetDays);
  return parsed.toISOString().slice(0, 10);
}

export function formatDisplayDate(dateStr: string): string {
  if (!dateStr) return "Flexible Dates";
  const parsed = new Date(`${dateStr}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return parsed.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

export function slugify(text: string): string {
  const cleaned = text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
  return cleaned || "trip-itinerary";
}

