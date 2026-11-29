import { GoogleGenAI, Type } from "@google/genai";
import { addDaysToDateString } from "./brand-defaults";
import { buildTemplateItinerary } from "./templates";
import type {
  ActivityCategory,
  GenerateItineraryInput,
  ItineraryDay,
  MealPlan,
} from "./types";

const VALID_CATEGORIES = new Set<ActivityCategory>([
  "flight",
  "hotel",
  "sightseeing",
  "dining",
  "transfer",
  "leisure",
]);

const VALID_MEAL_PLANS = new Set<MealPlan>(["EP", "CP", "MAP", "AP", "None"]);

export interface GeneratedDraftResult {
  source: "gemini" | "template";
  title: string;
  summary: string;
  pricePerPerson: number;
  packagePrice: number;
  days: ItineraryDay[];
  inclusions?: string[];
  exclusions?: string[];
  warning?: string;
}

export async function generateItineraryDraft(
  input: GenerateItineraryInput
): Promise<GeneratedDraftResult> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || input.mode === "template") {
    const template = buildTemplateItinerary(input);
    return {
      source: "template",
      ...template,
    };
  }

  try {
    const ai = new GoogleGenAI({ apiKey });
    const model = process.env.GEMINI_MODEL?.trim() || "gemini-2.5-flash";
    const daysCount = Math.max(1, Math.min(21, Math.round(input.durationDays || 4)));
    const pax = Math.max(1, Math.round(input.travelerCount || 2));

    const prompt = [
      `Create a detailed, realistic ${daysCount}-day travel itinerary for ${input.destination}.`,
      `Client Name: ${input.clientName || "Valued Guest"}`,
      `Travelers: ${pax} (${input.travelStyle} trip)`,
      `Budget Tier: ${input.budgetTier} (Currency: ${input.currency})`,
      `Trip Pace: ${input.pace}`,
      input.startDate ? `Start Date: ${input.startDate}` : "",
      input.interests ? `Interests: ${input.interests}` : "",
      input.specialRequests ? `Special Requests: ${input.specialRequests}` : "",
      "Ensure realistic local travel times, practical hotel suggestions matching the budget tier, and accurate estimated package pricing per person in the requested currency.",
    ]
      .filter(Boolean)
      .join("\n");

    const response = await ai.models.generateContent({
      model,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            summary: { type: Type.STRING },
            pricePerPerson: { type: Type.NUMBER },
            inclusions: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            exclusions: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            days: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  dayNumber: { type: Type.NUMBER },
                  title: { type: Type.STRING },
                  overview: { type: Type.STRING },
                  hotelName: { type: Type.STRING },
                  mealPlan: { type: Type.STRING },
                  activities: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        timeSlot: { type: Type.STRING },
                        category: { type: Type.STRING },
                        title: { type: Type.STRING },
                        location: { type: Type.STRING },
                        description: { type: Type.STRING },
                      },
                      required: ["timeSlot", "category", "title", "location", "description"],
                    },
                  },
                },
                required: ["dayNumber", "title", "overview", "hotelName", "mealPlan", "activities"],
              },
            },
          },
          required: ["title", "summary", "pricePerPerson", "days"],
        },
      },
    });

    const rawText = response.text;
    if (!rawText) {
      throw new Error("Empty response from Gemini API");
    }

    const parsed = JSON.parse(rawText) as {
      title?: string;
      summary?: string;
      pricePerPerson?: number;
      inclusions?: string[];
      exclusions?: string[];
      days?: Array<{
        dayNumber?: number;
        title?: string;
        overview?: string;
        hotelName?: string;
        mealPlan?: string;
        activities?: Array<{
          timeSlot?: string;
          category?: string;
          title?: string;
          location?: string;
          description?: string;
        }>;
      }>;
    };

    if (!Array.isArray(parsed.days) || parsed.days.length === 0) {
      throw new Error("AI returned no itinerary days");
    }

    const normalizedDays: ItineraryDay[] = parsed.days.map((day, index) => {
      const dayNumber = index + 1;
      const mealPlan = VALID_MEAL_PLANS.has(day.mealPlan as MealPlan)
        ? (day.mealPlan as MealPlan)
        : "CP";

      return {
        id: crypto.randomUUID(),
        dayNumber,
        date: addDaysToDateString(input.startDate, index),
        title: String(day.title || `Day ${dayNumber} in ${input.destination}`),
        overview: String(day.overview || ""),
        hotelName: String(day.hotelName || ""),
        mealPlan,
        activities: Array.isArray(day.activities)
          ? day.activities.map((act) => ({
              id: crypto.randomUUID(),
              timeSlot: String(act.timeSlot || "09:30 AM"),
              category: VALID_CATEGORIES.has(act.category as ActivityCategory)
                ? (act.category as ActivityCategory)
                : "sightseeing",
              title: String(act.title || "Sightseeing"),
              location: String(act.location || input.destination),
              description: String(act.description || ""),
              notes: "",
            }))
          : [],
      };
    });

    const pricePerPerson = Math.max(0, Math.round(Number(parsed.pricePerPerson) || 15000));
    return {
      source: "gemini",
      title:
        input.title?.trim() ||
        String(parsed.title || `${daysCount}-Day ${input.destination} Getaway`),
      summary: String(parsed.summary || ""),
      pricePerPerson,
      packagePrice: pricePerPerson * pax,
      days: normalizedDays,
      inclusions: Array.isArray(parsed.inclusions) ? parsed.inclusions : undefined,
      exclusions: Array.isArray(parsed.exclusions) ? parsed.exclusions : undefined,
    };
  } catch (err) {
    const fallback = buildTemplateItinerary(input);
    return {
      source: "template",
      ...fallback,
      warning:
        err instanceof Error
          ? `Used smart template engine (${err.message})`
          : "Used smart template engine",
    };
  }
}

