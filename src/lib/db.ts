import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import {
  DEFAULT_COMPANY_PROFILE,
  addDaysToDateString,
  slugify,
} from "./brand-defaults";
import { buildTemplateItinerary } from "./templates";
import type { CompanyProfile, Itinerary, ItineraryStatus } from "./types";

const DATA_DIR = path.join(process.cwd(), "data");
const DEFAULT_DB_PATH = path.join(DATA_DIR, "algoni-itineraries.db");

let cachedDb: DatabaseSync | null = null;
let cachedDbPath = "";

function resolveDbPath(): string {
  return process.env.ITINERARY_DB_PATH || DEFAULT_DB_PATH;
}

function getDb(): DatabaseSync {
  const dbPath = resolveDbPath();
  if (cachedDb && cachedDbPath === dbPath) {
    return cachedDb;
  }

  fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  const db = new DatabaseSync(dbPath);
  db.exec(`
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS meta (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS company_profile (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      tagline TEXT NOT NULL,
      logo_url TEXT NOT NULL,
      primary_color TEXT NOT NULL,
      accent_color TEXT NOT NULL,
      address TEXT NOT NULL,
      website TEXT NOT NULL,
      email TEXT NOT NULL,
      phone_whatsapp TEXT NOT NULL,
      gst_number TEXT NOT NULL,
      govt_id TEXT NOT NULL,
      iata_code TEXT NOT NULL,
      default_inclusions_json TEXT NOT NULL,
      default_exclusions_json TEXT NOT NULL,
      terms_and_conditions TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS itineraries (
      id TEXT PRIMARY KEY,
      slug TEXT NOT NULL UNIQUE,
      status TEXT NOT NULL,
      title TEXT NOT NULL,
      client_name TEXT NOT NULL,
      client_phone TEXT NOT NULL,
      client_email TEXT NOT NULL,
      destination TEXT NOT NULL,
      start_date TEXT NOT NULL,
      end_date TEXT NOT NULL,
      duration_days INTEGER NOT NULL,
      traveler_count INTEGER NOT NULL,
      travel_style TEXT NOT NULL,
      currency TEXT NOT NULL,
      package_price REAL NOT NULL,
      price_per_person REAL NOT NULL,
      summary TEXT NOT NULL,
      inclusions_json TEXT NOT NULL,
      exclusions_json TEXT NOT NULL,
      payment_terms TEXT NOT NULL,
      internal_notes TEXT NOT NULL,
      days_json TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_itineraries_updated_at ON itineraries(updated_at DESC);
    CREATE INDEX IF NOT EXISTS idx_itineraries_status ON itineraries(status);
  `);

  ensureSeedData(db);
  cachedDb = db;
  cachedDbPath = dbPath;
  return db;
}

function ensureSeedData(db: DatabaseSync): void {
  const existingBrand = db
    .prepare("SELECT id FROM company_profile WHERE id = 'default'")
    .get();

  if (!existingBrand) {
    const now = new Date().toISOString();
    db.prepare(
      `INSERT INTO company_profile (
        id, name, tagline, logo_url, primary_color, accent_color,
        address, website, email, phone_whatsapp, gst_number, govt_id, iata_code,
        default_inclusions_json, default_exclusions_json, terms_and_conditions, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      DEFAULT_COMPANY_PROFILE.id,
      DEFAULT_COMPANY_PROFILE.name,
      DEFAULT_COMPANY_PROFILE.tagline,
      DEFAULT_COMPANY_PROFILE.logoUrl,
      DEFAULT_COMPANY_PROFILE.primaryColor,
      DEFAULT_COMPANY_PROFILE.accentColor,
      DEFAULT_COMPANY_PROFILE.address,
      DEFAULT_COMPANY_PROFILE.website,
      DEFAULT_COMPANY_PROFILE.email,
      DEFAULT_COMPANY_PROFILE.phoneWhatsapp,
      DEFAULT_COMPANY_PROFILE.gstNumber,
      DEFAULT_COMPANY_PROFILE.govtId,
      DEFAULT_COMPANY_PROFILE.iataCode,
      JSON.stringify(DEFAULT_COMPANY_PROFILE.defaultInclusions),
      JSON.stringify(DEFAULT_COMPANY_PROFILE.defaultExclusions),
      DEFAULT_COMPANY_PROFILE.termsAndConditions,
      now
    );
  }

  const seededFlag = db
    .prepare("SELECT value FROM meta WHERE key = 'seeded_samples'")
    .get() as { value: string } | undefined;

  if (!seededFlag) {
    const countRow = db
      .prepare("SELECT COUNT(*) as cnt FROM itineraries")
      .get() as { cnt: number };

    if (countRow.cnt === 0) {
      const sample1Start = addDaysToDateString(
        new Date().toISOString().slice(0, 10),
        21
      );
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

      const sample2Start = addDaysToDateString(
        new Date().toISOString().slice(0, 10),
        35
      );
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

      insertItineraryRow(db, {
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
        inclusions: DEFAULT_COMPANY_PROFILE.defaultInclusions,
        exclusions: DEFAULT_COMPANY_PROFILE.defaultExclusions,
        paymentTerms: DEFAULT_COMPANY_PROFILE.termsAndConditions,
        internalNotes: "Client prefers valley-view room in Darjeeling.",
        days: darjeeling.days,
      });

      insertItineraryRow(db, {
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
        inclusions: DEFAULT_COMPANY_PROFILE.defaultInclusions,
        exclusions: DEFAULT_COMPANY_PROFILE.defaultExclusions,
        paymentTerms: DEFAULT_COMPANY_PROFILE.termsAndConditions,
        internalNotes: "Include Innova Crysta for 4 adults + luggage.",
        days: rajasthan.days,
      });
    }

    db.prepare(
      "INSERT OR REPLACE INTO meta (key, value) VALUES ('seeded_samples', '1')"
    ).run();
  }
}

function parseJsonArray(raw: string, fallback: string[] = []): string[] {
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
}

function mapBrandRow(row: Record<string, unknown>): CompanyProfile {
  return {
    id: String(row.id),
    name: String(row.name),
    tagline: String(row.tagline),
    logoUrl: String(row.logo_url),
    primaryColor: String(row.primary_color),
    accentColor: String(row.accent_color),
    address: String(row.address),
    website: String(row.website),
    email: String(row.email),
    phoneWhatsapp: String(row.phone_whatsapp),
    gstNumber: String(row.gst_number),
    govtId: String(row.govt_id),
    iataCode: String(row.iata_code),
    defaultInclusions: parseJsonArray(String(row.default_inclusions_json)),
    defaultExclusions: parseJsonArray(String(row.default_exclusions_json)),
    termsAndConditions: String(row.terms_and_conditions),
    updatedAt: String(row.updated_at),
  };
}

function mapItineraryRow(row: Record<string, unknown>): Itinerary {
  let days = [];
  try {
    days = JSON.parse(String(row.days_json));
  } catch {
    days = [];
  }

  return {
    id: String(row.id),
    slug: String(row.slug),
    status: String(row.status) as ItineraryStatus,
    title: String(row.title),
    clientName: String(row.client_name),
    clientPhone: String(row.client_phone),
    clientEmail: String(row.client_email),
    destination: String(row.destination),
    startDate: String(row.start_date),
    endDate: String(row.end_date),
    durationDays: Number(row.duration_days),
    travelerCount: Number(row.traveler_count),
    travelStyle: String(row.travel_style) as Itinerary["travelStyle"],
    currency: String(row.currency) as Itinerary["currency"],
    packagePrice: Number(row.package_price),
    pricePerPerson: Number(row.price_per_person),
    summary: String(row.summary),
    inclusions: parseJsonArray(String(row.inclusions_json)),
    exclusions: parseJsonArray(String(row.exclusions_json)),
    paymentTerms: String(row.payment_terms),
    internalNotes: String(row.internal_notes),
    days: Array.isArray(days) ? days : [],
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
  };
}

function insertItineraryRow(
  db: DatabaseSync,
  data: Omit<Itinerary, "createdAt" | "updatedAt">
): Itinerary {
  const now = new Date().toISOString();
  db.prepare(
    `INSERT INTO itineraries (
      id, slug, status, title, client_name, client_phone, client_email,
      destination, start_date, end_date, duration_days, traveler_count,
      travel_style, currency, package_price, price_per_person, summary,
      inclusions_json, exclusions_json, payment_terms, internal_notes,
      days_json, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    data.id,
    data.slug,
    data.status,
    data.title,
    data.clientName,
    data.clientPhone,
    data.clientEmail,
    data.destination,
    data.startDate,
    data.endDate,
    data.durationDays,
    data.travelerCount,
    data.travelStyle,
    data.currency,
    data.packagePrice,
    data.pricePerPerson,
    data.summary,
    JSON.stringify(data.inclusions),
    JSON.stringify(data.exclusions),
    data.paymentTerms,
    data.internalNotes,
    JSON.stringify(data.days),
    now,
    now
  );

  return {
    ...data,
    createdAt: now,
    updatedAt: now,
  };
}

export function getCompanyProfile(): CompanyProfile {
  const db = getDb();
  const row = db
    .prepare("SELECT * FROM company_profile WHERE id = 'default'")
    .get() as Record<string, unknown> | undefined;
  if (!row) {
    throw new Error("Default company profile not found");
  }
  return mapBrandRow(row);
}

export function updateCompanyProfile(
  patch: Partial<Omit<CompanyProfile, "id" | "updatedAt">>
): CompanyProfile {
  const db = getDb();
  const current = getCompanyProfile();
  const updated: CompanyProfile = {
    ...current,
    ...patch,
    id: "default",
    updatedAt: new Date().toISOString(),
  };

  db.prepare(
    `UPDATE company_profile SET
      name = ?, tagline = ?, logo_url = ?, primary_color = ?, accent_color = ?,
      address = ?, website = ?, email = ?, phone_whatsapp = ?,
      gst_number = ?, govt_id = ?, iata_code = ?,
      default_inclusions_json = ?, default_exclusions_json = ?,
      terms_and_conditions = ?, updated_at = ?
    WHERE id = 'default'`
  ).run(
    updated.name,
    updated.tagline,
    updated.logoUrl,
    updated.primaryColor,
    updated.accentColor,
    updated.address,
    updated.website,
    updated.email,
    updated.phoneWhatsapp,
    updated.gstNumber,
    updated.govtId,
    updated.iataCode,
    JSON.stringify(updated.defaultInclusions),
    JSON.stringify(updated.defaultExclusions),
    updated.termsAndConditions,
    updated.updatedAt
  );

  return updated;
}

export function resetCompanyProfile(): CompanyProfile {
  return updateCompanyProfile({
    ...DEFAULT_COMPANY_PROFILE,
  });
}

export function listItineraries(filters?: {
  query?: string;
  status?: ItineraryStatus | "all";
}): Itinerary[] {
  const db = getDb();
  const rows = db
    .prepare("SELECT * FROM itineraries ORDER BY updated_at DESC")
    .all() as Record<string, unknown>[];

  let items = rows.map(mapItineraryRow);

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

export function getItineraryById(id: string): Itinerary | null {
  const db = getDb();
  const row = db
    .prepare("SELECT * FROM itineraries WHERE id = ?")
    .get(id) as Record<string, unknown> | undefined;
  return row ? mapItineraryRow(row) : null;
}

export function getItineraryBySlug(slug: string): Itinerary | null {
  const db = getDb();
  const row = db
    .prepare("SELECT * FROM itineraries WHERE slug = ?")
    .get(slug) as Record<string, unknown> | undefined;
  return row ? mapItineraryRow(row) : null;
}

export function generateUniqueSlug(db: DatabaseSync, baseTitle: string): string {
  const base = slugify(baseTitle);
  const suffix = crypto.randomUUID().slice(0, 6);
  const candidate = `${base}-${suffix}`;
  const exists = db
    .prepare("SELECT 1 FROM itineraries WHERE slug = ?")
    .get(candidate);
  if (!exists) return candidate;
  return `${base}-${Date.now().toString(36)}`;
}

export function createItinerary(
  input: Omit<Itinerary, "id" | "slug" | "createdAt" | "updatedAt"> & {
    slug?: string;
  }
): Itinerary {
  const db = getDb();
  const id = crypto.randomUUID();
  const slug = input.slug?.trim() || generateUniqueSlug(db, input.title || input.destination);

  return insertItineraryRow(db, {
    ...input,
    id,
    slug,
  });
}

export function updateItinerary(
  id: string,
  patch: Partial<Omit<Itinerary, "id" | "createdAt" | "updatedAt">>
): Itinerary | null {
  const db = getDb();
  const existing = getItineraryById(id);
  if (!existing) return null;

  const durationDays =
    patch.days !== undefined
      ? Math.max(1, patch.days.length)
      : patch.durationDays ?? existing.durationDays;

  const startDate = patch.startDate ?? existing.startDate;
  const endDate =
    patch.endDate ??
    (startDate ? addDaysToDateString(startDate, Math.max(0, durationDays - 1)) : existing.endDate);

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

  db.prepare(
    `UPDATE itineraries SET
      slug = ?, status = ?, title = ?, client_name = ?, client_phone = ?, client_email = ?,
      destination = ?, start_date = ?, end_date = ?, duration_days = ?, traveler_count = ?,
      travel_style = ?, currency = ?, package_price = ?, price_per_person = ?, summary = ?,
      inclusions_json = ?, exclusions_json = ?, payment_terms = ?, internal_notes = ?,
      days_json = ?, updated_at = ?
    WHERE id = ?`
  ).run(
    updated.slug,
    updated.status,
    updated.title,
    updated.clientName,
    updated.clientPhone,
    updated.clientEmail,
    updated.destination,
    updated.startDate,
    updated.endDate,
    updated.durationDays,
    updated.travelerCount,
    updated.travelStyle,
    updated.currency,
    updated.packagePrice,
    updated.pricePerPerson,
    updated.summary,
    JSON.stringify(updated.inclusions),
    JSON.stringify(updated.exclusions),
    updated.paymentTerms,
    updated.internalNotes,
    JSON.stringify(updated.days),
    updated.updatedAt,
    id
  );

  return updated;
}

export function duplicateItinerary(id: string): Itinerary | null {
  const existing = getItineraryById(id);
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

export function deleteItinerary(id: string): boolean {
  const db = getDb();
  const result = db.prepare("DELETE FROM itineraries WHERE id = ?").run(id);
  return Number(result.changes) > 0;
}

