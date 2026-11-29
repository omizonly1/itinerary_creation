export type ItineraryStatus = "draft" | "sent" | "approved";

export type CurrencyCode = "INR" | "USD" | "EUR" | "AED";

export type MealPlan = "EP" | "CP" | "MAP" | "AP" | "None";

export type ActivityCategory =
  | "flight"
  | "hotel"
  | "sightseeing"
  | "dining"
  | "transfer"
  | "leisure";

export type TravelStyle =
  | "Leisure"
  | "Family"
  | "Honeymoon"
  | "Adventure"
  | "Luxury"
  | "Pilgrimage"
  | "Corporate";

export type BudgetTier = "Budget" | "Standard" | "Premium" | "Luxury";

export type TripPace = "Relaxed" | "Balanced" | "Packed";

export interface CompanyProfile {
  id: string;
  name: string;
  tagline: string;
  logoUrl: string;
  primaryColor: string;
  accentColor: string;
  address: string;
  website: string;
  email: string;
  phoneWhatsapp: string;
  gstNumber: string;
  govtId: string;
  iataCode: string;
  defaultInclusions: string[];
  defaultExclusions: string[];
  termsAndConditions: string;
  updatedAt: string;
}

export interface ActivityItem {
  id: string;
  timeSlot: string;
  category: ActivityCategory;
  title: string;
  location: string;
  description: string;
  notes: string;
}

export interface ItineraryDay {
  id: string;
  dayNumber: number;
  date: string;
  title: string;
  overview: string;
  hotelName: string;
  mealPlan: MealPlan;
  activities: ActivityItem[];
}

export interface Itinerary {
  id: string;
  slug: string;
  status: ItineraryStatus;
  title: string;
  clientName: string;
  clientPhone: string;
  clientEmail: string;
  destination: string;
  startDate: string;
  endDate: string;
  durationDays: number;
  travelerCount: number;
  travelStyle: TravelStyle;
  currency: CurrencyCode;
  packagePrice: number;
  pricePerPerson: number;
  summary: string;
  inclusions: string[];
  exclusions: string[];
  paymentTerms: string;
  internalNotes: string;
  days: ItineraryDay[];
  createdAt: string;
  updatedAt: string;
}

export interface GenerateItineraryInput {
  title?: string;
  clientName: string;
  clientPhone?: string;
  clientEmail?: string;
  destination: string;
  startDate: string;
  durationDays: number;
  travelerCount: number;
  travelStyle: TravelStyle;
  budgetTier: BudgetTier;
  currency: CurrencyCode;
  pace: TripPace;
  interests?: string;
  specialRequests?: string;
  mode?: "auto" | "template";
}

