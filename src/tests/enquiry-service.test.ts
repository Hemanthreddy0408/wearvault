import { beforeEach, describe, expect, it, vi } from "vitest";

const db = vi.hoisted(() => ({
  product: { findUnique: vi.fn() },
  enquiry: { findFirst: vi.fn(), count: vi.fn(), create: vi.fn() },
}));
vi.mock("@/lib/db", () => ({ prisma: db }));

import { createEnquiry } from "@/server/enquiry-service";

const input = { productId: "prod1", customerName: "Priya  Sharma", customerMobile: "98765 43210", consent: true as const };
const product = { id: "prod1", name: "Linen Shirt", isAvailable: true, category: { name: "Men's Wear" } };

beforeEach(() => {
  vi.resetAllMocks();
  db.product.findUnique.mockResolvedValue(product);
  db.enquiry.findFirst.mockResolvedValue(null);
  db.enquiry.count.mockResolvedValue(0);
  db.enquiry.create.mockImplementation(async ({ data }) => ({ ...data, createdAt: new Date("2026-11-27T05:00:00Z") }));
});

describe("createEnquiry", () => {
  it("saves a normalised enquiry linked to the right product", async () => {
    const r = await createEnquiry(input);
    expect(r.ok).toBe(true);
    const data = db.enquiry.create.mock.calls[0][0].data;
    expect(data).toMatchObject({ customerName: "Priya Sharma", customerMobile: "+919876543210", productId: "prod1", productName: "Linen Shirt", consent: true });
    expect(data.id).toMatch(/^ENQ-\d{8}-[A-Z2-9]{5}$/);
    if (r.ok) expect(r.payload).toMatchObject({ productCategory: "Men's Wear", customerMobile: "+919876543210" });
  });

  it("rejects unknown and unavailable products without saving", async () => {
    db.product.findUnique.mockResolvedValueOnce(null);
    expect(await createEnquiry(input)).toMatchObject({ ok: false, status: 404 });
    db.product.findUnique.mockResolvedValueOnce({ ...product, isAvailable: false });
    expect(await createEnquiry(input)).toMatchObject({ ok: false, status: 409 });
    expect(db.enquiry.create).not.toHaveBeenCalled();
  });

  it("returns the existing enquiry for a rapid duplicate and sends no new notification payload", async () => {
    db.enquiry.findFirst.mockResolvedValue({ id: "ENQ-OLD" });
    const r = await createEnquiry(input);
    expect(r).toMatchObject({ ok: true, duplicate: true, enquiryId: "ENQ-OLD", payload: null });
    expect(db.enquiry.create).not.toHaveBeenCalled();
  });

  it("caps enquiries per mobile number per hour", async () => {
    db.enquiry.count.mockResolvedValue(5);
    expect(await createEnquiry(input)).toMatchObject({ ok: false, status: 429 });
    expect(db.enquiry.create).not.toHaveBeenCalled();
  });

  it("retries on an ID collision, then gives up with a safe error", async () => {
    const { Prisma } = await import("@prisma/client");
    const collision = new Prisma.PrismaClientKnownRequestError("dup", { code: "P2002", clientVersion: "x" });
    db.enquiry.create.mockRejectedValueOnce(collision);
    expect((await createEnquiry(input)).ok).toBe(true);
    expect(db.enquiry.create).toHaveBeenCalledTimes(2);

    db.enquiry.create.mockReset().mockRejectedValue(new Error("connection lost"));
    const r = await createEnquiry(input);
    expect(r).toMatchObject({ ok: false, status: 500 });
    if (!r.ok) expect(r.error).not.toMatch(/connection/);
  });
});
