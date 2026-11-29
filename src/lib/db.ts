import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { getStore } from "@netlify/blobs";
import {
  DEFAULT_COMPANY_PROFILE,
  addDaysToDateString,
  slugify,
} from "./brand-defaults";
import { buildTemplateItinerary } from "./templates";
import type { CompanyProfile, Itinerary, ItineraryStatus } from "./types";

interface StoreState {
  companyProfile: CompanyProfile;
  itineraries: Itinerary[];
  seededSamples: boolean;
}

const BLOB_STORE_NAME = "algoni-itineraries";
const BLOB_STATE_KEY = "store-v1";
const BLOB_TIMEOUT_MS = 2000;
const BLOB_BACKOFF_MS = 60_000;

let memoryFallbackState: StoreState | null = null;
let writeQueue: Promise<unknown> = Promise.resolve();
let blobsDisabledUntil = 0;

function withTimeout<T>(promise: Promise<T>, ms: number, label: string): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => {
      reject(new Error(`${label} timed out after ${ms}ms`));
    }, ms);
    promise.then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      (err) => {
        clearTimeout(timer);
        reject(err);
      }
    );
  });
}

function getSafeBlobStore() {
  return getStore({
    name: BLOB_STORE_NAME,
    fetch: (input, init) =>
      fetch(input, {
        ...init,
        signal: init?.signal ?? AbortSignal.timeout(1500),
      }),
  });
}

function createInitialState(): StoreState {
  const now = new Date().toISOString();
  const sample1Start = addDaysToDateString(now.slice(0, 10), 21);
  const darjeeling = buildTemplateItinerary({
    clientName: "Aarav & Meera Sen",
    clientPhone: "+91 9830011223",
    clientEmail: "aarav.sen@example.com",
    destination: "Darjeeling & Gangtok",
    startDate: sample1Start,
    durationDays: 5,
    travelerCount: 2,
    travelStyle: "Family",
    budgetTier: "Premium",
    currency: "INR",
    pace: "Balanced",
    interests: "Kanchenjunga sunrise, tea gardens, Tsomgo Lake",
  });

  const sample2Start = addDaysToDateString(now.slice(0, 10), 35);
  const rajasthan = buildTemplateItinerary({
    clientName: "Rohan Chatterjee & Family",
    clientPhone: "+91 9874500199",
    clientEmail: "rohan.c@example.com",
    destination: "Jaipur, Jodhpur & Udaipur, Rajasthan",
    startDate: sample2Start,
    durationDays: 6,
    travelerCount: 4,
    travelStyle: "Leisure",
    budgetTier: "Standard",
    currency: "INR",
    pace: "Balanced",
    interests: "Heritage forts, Lake Pichola sunset cruise, local cuisine",
  });

  return {
    companyProfile: {
      ...DEFAULT_COMPANY_PROFILE,
      defaultInclusions: [...DEFAULT_COMPANY_PROFILE.defaultInclusions],
      defaultExclusions: [...DEFAULT_COMPANY_PROFILE.defaultExclusions],
      updatedAt: now,
    },
    itineraries: [
      {
        id: crypto.randomUUID(),
        slug: "darjeeling-gangtok-himalayan-escape-sample",
        status: "sent",
        title: darjeeling.title,
        clientName: "Aarav & Meera Sen",
        clientPhone: "+91 9830011223",
        clientEmail: "aarav.sen@example.com",
        destination: "Darjeeling & Gangtok",
        startDate: sample1Start,
        endDate: addDaysToDateString(sample1Start, 4),
        durationDays: 5,
        travelerCount: 2,
        travelStyle: "Family",
        currency: "INR",
        packagePrice: darjeeling.packagePrice,
        pricePerPerson: darjeeling.pricePerPerson,
        summary: darjeeling.summary,
        inclusions: [...DEFAULT_COMPANY_PROFILE.defaultInclusions],
        exclusions: [...DEFAULT_COMPANY_PROFILE.defaultExclusions],
        paymentTerms: DEFAULT_COMPANY_PROFILE.termsAndConditions,
        internalNotes: "Client prefers valley-view room in Darjeeling.",
        days: darjeeling.days,
        createdAt: now,
        updatedAt: now,
      },
      {
        id: crypto.randomUUID(),
        slug: "royal-rajasthan-heritage-circuit-sample",
        status: "draft",
        title: rajasthan.title,
        clientName: "Rohan Chatterjee & Family",
        clientPhone: "+91 9874500199",
        clientEmail: "rohan.c@example.com",
        destination: "Jaipur, Jodhpur & Udaipur, Rajasthan",
        startDate: sample2Start,
        endDate: addDaysToDateString(sample2Start, 5),
        durationDays: 6,
        travelerCount: 4,
        travelStyle: "Leisure",
        currency: "INR",
        packagePrice: rajasthan.packagePrice,
        pricePerPerson: rajasthan.pricePerPerson,
        summary: rajasthan.summary,
        inclusions: [...DEFAULT_COMPANY_PROFILE.defaultInclusions],
        exclusions: [...DEFAULT_COMPANY_PROFILE.defaultExclusions],
        paymentTerms: DEFAULT_COMPANY_PROFILE.termsAndConditions,
        internalNotes: "Include Innova Crysta for 4 adults + luggage.",
        days: rajasthan.days,
        createdAt: now,
        updatedAt: now,
      },
    ],
    seededSamples: true,
  };
}

function isNetlifyRuntime(): boolean {
  return Boolean(
    process.env.NETLIFY ||
      process.env.NETLIFY_BLOBS_CONTEXT ||
      (globalThis as { netlifyBlobsContext?: unknown }).netlifyBlobsContext
  );
}

function resolveCandidateFilePaths(): string[] {
  if (process.env.ITINERARY_DATA_FILE) {
    return [process.env.ITINERARY_DATA_FILE];
  }
  const primary = path.join(process.cwd(), "data", "algoni-store.json");
  const tmpFallback = path.join(
    os.tmpdir(),
    "algoni-itineraries",
    "algoni-store.json"
  );
  return [primary, tmpFallback];
}

function readFromFileSystem(): StoreState | null {
  for (const filePath of resolveCandidateFilePaths()) {
    try {
      if (fs.existsSync(/*turbopackIgnore: true*/ filePath)) {
        const raw = fs.readFileSync(/*turbopackIgnore: true*/ filePath, "utf8");
        const parsed = JSON.parse(raw) as StoreState;
        if (parsed && parsed.companyProfile && Array.isArray(parsed.itineraries)) {
          return parsed;
        }
      }
    } catch {
      // Try next path or fall back gracefully
    }
  }
  return null;
}

function writeToFileSystem(state: StoreState): boolean {
  const serialized = JSON.stringify(state, null, 2);
  for (const filePath of resolveCandidateFilePaths()) {
    try {
      fs.mkdirSync(/*turbopackIgnore: true*/ path.dirname(filePath), {
        recursive: true,
      });
      fs.writeFileSync(/*turbopackIgnore: true*/ filePath, serialized, "utf8");
      return true;
    } catch {
      // Read-only filesystem (e.g. serverless bundle); try /tmp fallback
    }
  }
  return false;
}

async function loadState(): Promise<StoreState> {
  if (
    !process.env.ITINERARY_DATA_FILE &&
    isNetlifyRuntime() &&
    Date.now() >= blobsDisabledUntil
  ) {
    try {
      const store = getSafeBlobStore();
      const blobState = (await withTimeout(
        store.get(BLOB_STATE_KEY, { type: "json" }),
        BLOB_TIMEOUT_MS,
        "Netlify Blobs read"
      )) as StoreState | null;

      if (
        blobState &&
        blobState.companyProfile &&
        Array.isArray(blobState.itineraries)
      ) {
        memoryFallbackState = blobState;
        return blobState;
      }

      const initial = createInitialState();
      await withTimeout(
        store.setJSON(BLOB_STATE_KEY, initial),
        BLOB_TIMEOUT_MS,
        "Netlify Blobs seed"
      );
      memoryFallbackState = initial;
      return initial;
    } catch {
      blobsDisabledUntil = Date.now() + BLOB_BACKOFF_MS;
      // Fall through to /tmp or memory fallback if Blobs is slow/unavailable
    }
  }

  const fromDisk = readFromFileSystem();
  if (fromDisk) {
    memoryFallbackState = fromDisk;
    return fromDisk;
  }

  if (memoryFallbackState && !process.env.ITINERARY_DATA_FILE) {
    return memoryFallbackState;
  }

  const initial = createInitialState();
  writeToFileSystem(initial);
  memoryFallbackState = initial;
  return initial;
}

async function persistState(state: StoreState): Promise<void> {
  memoryFallbackState = state;

  if (
    !process.env.ITINERARY_DATA_FILE &&
    isNetlifyRuntime() &&
    Date.now() >= blobsDisabledUntil
  ) {
    try {
      const store = getSafeBlobStore();
      await withTimeout(
        store.setJSON(BLOB_STATE_KEY, state),
        BLOB_TIMEOUT_MS,
        "Netlify Blobs write"
      );
      return;
    } catch {
      blobsDisabledUntil = Date.now() + BLOB_BACKOFF_MS;
      // Fall through to /tmp or memory fallback
    }
  }

  writeToFileSystem(state);
}

function enqueueMutation<T>(fn: (state: StoreState) => T | Promise<T>): Promise<T> {
  const run = writeQueue.then(async () => {
    const state = await loadState();
    const result = await fn(state);
    await persistState(state);
    return result;
  });
  writeQueue = run.catch(() => {});
  return run;
}

export async function getCompanyProfile(): Promise<CompanyProfile> {
  const state = await loadState();
  return state.companyProfile;
}

export async function updateCompanyProfile(
  patch: Partial<Omit<CompanyProfile, "id" | "updatedAt">>
): Promise<CompanyProfile> {
  return enqueueMutation((state) => {
    const updated: CompanyProfile = {
      ...state.companyProfile,
      ...patch,
      id: "default",
      updatedAt: new Date().toISOString(),
    };
    state.companyProfile = updated;
    return updated;
  });
}

export async function resetCompanyProfile(): Promise<CompanyProfile> {
  return updateCompanyProfile({
    ...DEFAULT_COMPANY_PROFILE,
    defaultInclusions: [...DEFAULT_COMPANY_PROFILE.defaultInclusions],
    defaultExclusions: [...DEFAULT_COMPANY_PROFILE.defaultExclusions],
  });
}

export async function listItineraries(filters?: {
  query?: string;
  status?: ItineraryStatus | "all";
}): Promise<Itinerary[]> {
  const state = await loadState();
  let items = [...state.itineraries].sort((a, b) =>
    b.updatedAt.localeCompare(a.updatedAt)
  );

  if (filters?.status && filters.status !== "all") {
    items = items.filter((item) => item.status === filters.status);
  }

  if (filters?.query?.trim()) {
    const q = filters.query.trim().toLowerCase();
    items = items.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.destination.toLowerCase().includes(q) ||
        item.clientName.toLowerCase().includes(q)
    );
  }

  return items;
}

export async function getItineraryById(id: string): Promise<Itinerary | null> {
  const state = await loadState();
  return state.itineraries.find((item) => item.id === id) ?? null;
}

export async function getItineraryBySlug(
  slug: string
): Promise<Itinerary | null> {
  const state = await loadState();
  return state.itineraries.find((item) => item.slug === slug) ?? null;
}

function buildUniqueSlug(existing: Itinerary[], baseTitle: string): string {
  const base = slugify(baseTitle);
  const suffix = crypto.randomUUID().slice(0, 6);
  const candidate = `${base}-${suffix}`;
  if (!existing.some((item) => item.slug === candidate)) {
    return candidate;
  }
  return `${base}-${Date.now().toString(36)}`;
}

export async function createItinerary(
  input: Omit<Itinerary, "id" | "slug" | "createdAt" | "updatedAt"> & {
    slug?: string;
  }
): Promise<Itinerary> {
  return enqueueMutation((state) => {
    const now = new Date().toISOString();
    const id = crypto.randomUUID();
    const slug =
      input.slug?.trim() ||
      buildUniqueSlug(state.itineraries, input.title || input.destination);

    const record: Itinerary = {
      ...input,
      id,
      slug,
      createdAt: now,
      updatedAt: now,
    };
    state.itineraries.unshift(record);
    return record;
  });
}

export async function updateItinerary(
  id: string,
  patch: Partial<Omit<Itinerary, "id" | "createdAt" | "updatedAt">>
): Promise<Itinerary | null> {
  return enqueueMutation((state) => {
    const index = state.itineraries.findIndex((item) => item.id === id);
    if (index === -1) return null;

    const existing = state.itineraries[index];
    const durationDays =
      patch.days !== undefined
        ? Math.max(1, patch.days.length)
        : patch.durationDays ?? existing.durationDays;

    const startDate = patch.startDate ?? existing.startDate;
    const endDate =
      patch.endDate ??
      (startDate
        ? addDaysToDateString(startDate, Math.max(0, durationDays - 1))
        : existing.endDate);

    const updated: Itinerary = {
      ...existing,
      ...patch,
      id: existing.id,
      durationDays,
      startDate,
      endDate,
      createdAt: existing.createdAt,
      updatedAt: new Date().toISOString(),
    };

    state.itineraries[index] = updated;
    return updated;
  });
}

export async function duplicateItinerary(id: string): Promise<Itinerary | null> {
  const existing = await getItineraryById(id);
  if (!existing) return null;

  return createItinerary({
    status: "draft",
    title: `${existing.title} (Copy)`,
    clientName: existing.clientName,
    clientPhone: existing.clientPhone,
    clientEmail: existing.clientEmail,
    destination: existing.destination,
    startDate: existing.startDate,
    endDate: existing.endDate,
    durationDays: existing.durationDays,
    travelerCount: existing.travelerCount,
    travelStyle: existing.travelStyle,
    currency: existing.currency,
    packagePrice: existing.packagePrice,
    pricePerPerson: existing.pricePerPerson,
    summary: existing.summary,
    inclusions: [...existing.inclusions],
    exclusions: [...existing.exclusions],
    paymentTerms: existing.paymentTerms,
    internalNotes: existing.internalNotes,
    days: existing.days.map((d) => ({
      ...d,
      id: crypto.randomUUID(),
      activities: d.activities.map((a) => ({
        ...a,
        id: crypto.randomUUID(),
      })),
    })),
  });
}

export async function deleteItinerary(id: string): Promise<boolean> {
  return enqueueMutation((state) => {
    const before = state.itineraries.length;
    state.itineraries = state.itineraries.filter((item) => item.id !== id);
    return state.itineraries.length < before;
  });
}
