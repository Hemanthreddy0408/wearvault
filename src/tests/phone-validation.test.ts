import { describe, expect, it } from "vitest";
import { formatIndianPhone, normalizeIndianMobile } from "@/lib/phone";
import { enquirySchema, productSchema } from "@/lib/validation";

describe("normalizeIndianMobile", () => {
  it.each([["9876543210"], ["98765 43210"], ["+91 98765 43210"], ["919876543210"], ["09876543210"], ["+91-98765-43210"]])("accepts %s", (input) => {
    expect(normalizeIndianMobile(input)).toBe("9876543210");
  });
  it.each([["1234567890"], ["5876543210"], ["98765"], ["98765432100"], ["abcdefghij"], ["9999999999"], ["+1 9876543210"], [""]])("rejects %s", (input) => {
    expect(normalizeIndianMobile(input)).toBeNull();
  });
  it("formats the dealer number for display", () => {
    expect(formatIndianPhone("+918074179519")).toBe("+91 80741 79519");
  });
});

describe("enquirySchema", () => {
  const valid = { productId: "p1", customerName: "Priya Sharma", customerMobile: "9876543210", consent: true };
  it("accepts valid input", () => expect(enquirySchema.safeParse(valid).success).toBe(true));
  it("accepts non-latin names", () => expect(enquirySchema.safeParse({ ...valid, customerName: "கார்த்திக் ராஜா" }).success).toBe(true));
  it("rejects an invalid mobile with a helpful message", () => {
    const r = enquirySchema.safeParse({ ...valid, customerMobile: "1234567890" });
    expect(r.success).toBe(false);
    if (!r.success) expect(r.error.issues[0].message).toMatch(/valid 10-digit Indian mobile/);
  });
  it("requires consent", () => expect(enquirySchema.safeParse({ ...valid, consent: false }).success).toBe(false));
  it("rejects names with digits or markup", () => {
    expect(enquirySchema.safeParse({ ...valid, customerName: "<script>1" }).success).toBe(false);
    expect(enquirySchema.safeParse({ ...valid, customerName: "A" }).success).toBe(false);
  });
  it("rejects a filled honeypot", () => expect(enquirySchema.safeParse({ ...valid, website: "http://spam" }).success).toBe(false));
});

describe("productSchema", () => {
  const base = { name: "Shirt", description: "A very nice shirt.", categoryId: "c1", images: ["https://res.cloudinary.com/x/a.jpg"], sizes: ["M", "M", "L"], colors: [] };
  it("dedupes sizes and defaults flags", () => {
    const r = productSchema.parse(base);
    expect(r.sizes).toEqual(["M", "L"]);
    expect(r.isAvailable).toBe(true);
  });
  it("allows null price", () => expect(productSchema.safeParse({ ...base, price: null }).success).toBe(true));
  it("rejects javascript: image URLs and missing images", () => {
    expect(productSchema.safeParse({ ...base, images: ["javascript:alert(1)"] }).success).toBe(false);
    expect(productSchema.safeParse({ ...base, images: [] }).success).toBe(false);
  });
});
