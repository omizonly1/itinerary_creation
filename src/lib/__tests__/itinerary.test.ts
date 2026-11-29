import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { after, describe, it } from "node:test";

const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "algoni-test-"));
process.env.ITINERARY_DATA_FILE = path.join(tempDir, "store.json");

import {
  DEFAULT_COMPANY_PROFILE,
  addDaysToDateString,
  formatCurrency,
} from "../brand-defaults";
import {
  createItinerary,
  deleteItinerary,
  duplicateItinerary,
  getCompanyProfile,
  getItineraryById,
  getItineraryBySlug,
  listItineraries,
  resetCompanyProfile,
  updateCompanyProfile,
  updateItinerary,
} from "../db";
import { generateItineraryDraft } from "../generator";
import { buildTemplateItinerary } from "../templates";

after(() => {
  try {
    fs.rmSync(tempDir, { recursive: true, force: true });
  } catch {
    // Windows file handle cleanup best-effort
  }
});

describe("Al Goni Tours and Travels Brand & Itinerary Suite", () => {
  it("seeds default Al Goni company details and credentials", async () => {
    const profile = await getCompanyProfile();
    assert.equal(profile.name, "Al Goni Tours and Travels");
    assert.equal(profile.tagline, "Crafting Your Perfect Getaway");
    assert.equal(profile.gstNumber, "19ANLPG7018G1ZW");
    assert.equal(profile.govtId, "WB-07-0140562");
    assert.equal(profile.iataCode, "14041775");
    assert.equal(profile.phoneWhatsapp, "+91 9564620164");
    assert.equal(profile.logoUrl, "/brand/al-goni-logo.png");
  });

  it("updates and resets company profile cleanly", async () => {
    const updated = await updateCompanyProfile({
      tagline: "Your World, Our Care",
    });
    assert.equal(updated.tagline, "Your World, Our Care");

    const reset = await resetCompanyProfile();
    assert.equal(reset.tagline, DEFAULT_COMPANY_PROFILE.tagline);
  });

  it("generates matched Darjeeling & custom destination itineraries", async () => {
    const darjeeling = buildTemplateItinerary({
      clientName: "Test Guest",
      destination: "Darjeeling & Gangtok",
      startDate: "2026-12-10",
      durationDays: 5,
      travelerCount: 2,
      travelStyle: "Family",
      budgetTier: "Premium",
      currency: "INR",
      pace: "Balanced",
    });

    assert.equal(darjeeling.days.length, 5);
    assert.equal(darjeeling.days[0].date, "2026-12-10");
    assert.equal(darjeeling.days[4].date, "2026-12-14");
    assert.ok(darjeeling.packagePrice > 0);

    const custom = await generateItineraryDraft({
      clientName: "Sadia Khan",
      destination: "Singapore & Sentosa",
      startDate: "2027-01-15",
      durationDays: 4,
      travelerCount: 3,
      travelStyle: "Leisure",
      budgetTier: "Standard",
      currency: "INR",
      pace: "Balanced",
      mode: "template",
    });

    assert.equal(custom.source, "template");
    assert.equal(custom.days.length, 4);
    assert.equal(custom.packagePrice, custom.pricePerPerson * 3);
  });

  it("supports full CRUD, duplication, and slug lookup", async () => {
    const initialCount = (await listItineraries()).length;
    assert.ok(initialCount >= 2);

    const draft = buildTemplateItinerary({
      clientName: "Imran Hossain",
      destination: "Kashmir",
      startDate: "2027-02-01",
      durationDays: 5,
      travelerCount: 2,
      travelStyle: "Honeymoon",
      budgetTier: "Luxury",
      currency: "INR",
      pace: "Relaxed",
    });

    const created = await createItinerary({
      status: "draft",
      title: draft.title,
      clientName: "Imran Hossain",
      clientPhone: "+91 9000000000",
      clientEmail: "imran@example.com",
      destination: "Kashmir",
      startDate: "2027-02-01",
      endDate: addDaysToDateString("2027-02-01", 4),
      durationDays: 5,
      travelerCount: 2,
      travelStyle: "Honeymoon",
      currency: "INR",
      packagePrice: draft.packagePrice,
      pricePerPerson: draft.pricePerPerson,
      summary: draft.summary,
      inclusions: DEFAULT_COMPANY_PROFILE.defaultInclusions,
      exclusions: DEFAULT_COMPANY_PROFILE.defaultExclusions,
      paymentTerms: DEFAULT_COMPANY_PROFILE.termsAndConditions,
      internalNotes: "",
      days: draft.days,
    });

    assert.equal((await getItineraryById(created.id))?.clientName, "Imran Hossain");
    assert.equal((await getItineraryBySlug(created.slug))?.id, created.id);

    const updated = await updateItinerary(created.id, { status: "approved" });
    assert.equal(updated?.status, "approved");

    const copy = await duplicateItinerary(created.id);
    assert.ok(copy);
    assert.equal(copy.status, "draft");
    assert.notEqual(copy.id, created.id);
    assert.notEqual(copy.slug, created.slug);

    assert.equal(await deleteItinerary(created.id), true);
    assert.equal(await deleteItinerary(copy.id), true);
    assert.equal((await listItineraries()).length, initialCount);
  });

  it("formats INR currency cleanly", () => {
    const formatted = formatCurrency(45000, "INR");
    assert.ok(formatted.includes("45,000"));
  });
});
