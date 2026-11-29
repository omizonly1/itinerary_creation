import { formatCurrency, formatDisplayDate } from "./brand-defaults";
import type { CompanyProfile, Itinerary } from "./types";

export function buildWhatsAppShareUrl(
  itinerary: Itinerary,
  brand: CompanyProfile,
  origin: string
): string {
  const shareUrl = `${origin}/share/${itinerary.slug}`;
  const daysCount = itinerary.days?.length || itinerary.durationDays;
  const text = [
    `Greetings from *${brand.name}* (${brand.tagline})!`,
    ``,
    `Dear ${itinerary.clientName}, please find your customized trip itinerary:`,
    `*${itinerary.title}*`,
    `Destination: ${itinerary.destination}`,
    itinerary.startDate
      ? `Dates: ${formatDisplayDate(itinerary.startDate)} (${daysCount} Days)`
      : `Duration: ${daysCount} Days`,
    `Travelers: ${itinerary.travelerCount}`,
    itinerary.packagePrice > 0
      ? `Package Quote: ${formatCurrency(itinerary.packagePrice, itinerary.currency)}`
      : "",
    ``,
    `View full branded proposal: ${shareUrl}`,
    `Call/WhatsApp: ${brand.phoneWhatsapp}`,
  ]
    .filter(Boolean)
    .join("\n");

  const cleanPhone = itinerary.clientPhone.replace(/[^\d]/g, "");
  return cleanPhone
    ? `https://wa.me/${cleanPhone}?text=${encodeURIComponent(text)}`
    : `https://wa.me/?text=${encodeURIComponent(text)}`;
}
