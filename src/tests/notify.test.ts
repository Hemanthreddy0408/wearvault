import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const db = vi.hoisted(() => ({ notificationLog: { upsert: vi.fn(), update: vi.fn() } }));
const email = vi.hoisted(() => ({ sendEnquiryEmail: vi.fn() }));
const sms = vi.hoisted(() => ({ sendEnquirySms: vi.fn() }));
vi.mock("@/lib/db", () => ({ prisma: db }));
vi.mock("@/services/email", () => email);
vi.mock("@/services/sms", () => sms);

import { deliver, notifyDealer } from "@/services/notify";
import type { EnquiryPayload } from "@/services/email-template";

const payload: EnquiryPayload = { enquiryId: "ENQ-1", customerName: "Priya", customerMobile: "+919876543210", productId: "p1", productName: "Shirt", productCategory: "Men's Wear", createdAt: new Date() };
const instant = async () => {};
const lastUpdate = () => db.notificationLog.update.mock.calls.at(-1)![0].data;

beforeEach(() => vi.resetAllMocks());

describe("deliver", () => {
  it("records SENT only when the provider accepted", async () => {
    email.sendEnquiryEmail.mockResolvedValue({ status: "SENT", response: "ok" });
    await deliver("EMAIL", payload, instant);
    expect(lastUpdate()).toMatchObject({ deliveryStatus: "SENT", attempts: { increment: 1 } });
  });

  it("retries temporary failures and succeeds", async () => {
    email.sendEnquiryEmail.mockResolvedValueOnce({ status: "FAILED", response: "503", retryable: true }).mockResolvedValueOnce({ status: "SENT", response: "ok" });
    await deliver("EMAIL", payload, instant);
    expect(email.sendEnquiryEmail).toHaveBeenCalledTimes(2);
    expect(lastUpdate()).toMatchObject({ deliveryStatus: "SENT", attempts: { increment: 2 } });
  });

  it("gives up after 3 temporary failures and records FAILED with the provider response", async () => {
    sms.sendEnquirySms.mockResolvedValue({ status: "FAILED", response: "timeout", retryable: true });
    await deliver("SMS", payload, instant);
    expect(sms.sendEnquirySms).toHaveBeenCalledTimes(3);
    expect(lastUpdate()).toMatchObject({ deliveryStatus: "FAILED", providerResponse: "timeout" });
  });

  it("does not retry permanent failures", async () => {
    sms.sendEnquirySms.mockResolvedValue({ status: "FAILED", response: "invalid template", retryable: false });
    await deliver("SMS", payload, instant);
    expect(sms.sendEnquirySms).toHaveBeenCalledTimes(1);
  });

  it("records SKIPPED honestly when a provider is not configured", async () => {
    email.sendEnquiryEmail.mockResolvedValue({ status: "SKIPPED", response: "not configured" });
    await deliver("EMAIL", payload, instant);
    expect(lastUpdate().deliveryStatus).toBe("SKIPPED");
  });
});

describe("notifyDealer", () => {
  it("tracks email and SMS independently: one throwing does not stop the other", async () => {
    email.sendEnquiryEmail.mockRejectedValue(new Error("boom"));
    sms.sendEnquirySms.mockResolvedValue({ status: "SENT", response: "ok" });
    await notifyDealer(payload);
    const updates = db.notificationLog.update.mock.calls.map((c) => [c[0].where.enquiryId_notificationType.notificationType, c[0].data.deliveryStatus]);
    expect(updates).toContainEqual(["EMAIL", "FAILED"]);
    expect(updates).toContainEqual(["SMS", "SENT"]);
  });
});

describe("MSG91 client", () => {
  afterEach(() => { vi.unstubAllGlobals(); vi.unstubAllEnvs(); });

  async function run(response: Response | Error) {
    vi.stubEnv("MSG91_AUTH_KEY", "key"); vi.stubEnv("MSG91_TEMPLATE_ID", "tpl");
    const fetchMock = vi.fn(async () => { if (response instanceof Error) throw response; return response; });
    vi.stubGlobal("fetch", fetchMock);
    const actual = await vi.importActual<typeof import("@/services/sms")>("@/services/sms");
    return { result: await actual.sendEnquirySms(payload, "+918074179519"), fetchMock };
  }

  it("sends the DLT template variables and treats type=success as SENT", async () => {
    const { result, fetchMock } = await run(new Response(JSON.stringify({ type: "success", message: "req123" }), { status: 200 }));
    expect(result.status).toBe("SENT");
    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe("https://control.msg91.com/api/v5/flow/");
    const body = JSON.parse(init.body as string);
    expect(body.template_id).toBe("tpl");
    expect(body.recipients[0]).toMatchObject({ mobiles: "918074179519", customer: "Priya", mobile: "9876543210", product: "Shirt", enquiry_id: "ENQ-1" });
  });

  it("does not report success when HTTP 200 carries type=error", async () => {
    const { result } = await run(new Response(JSON.stringify({ type: "error", message: "template not found" }), { status: 200 }));
    expect(result).toMatchObject({ status: "FAILED", retryable: false });
  });

  it("marks 5xx and network errors retryable", async () => {
    expect((await run(new Response("bad gateway", { status: 502 }))).result).toMatchObject({ status: "FAILED", retryable: true });
    expect((await run(new Error("ECONNRESET"))).result).toMatchObject({ status: "FAILED", retryable: true });
  });

  it("is SKIPPED when credentials are missing", async () => {
    vi.stubEnv("MSG91_AUTH_KEY", ""); vi.stubEnv("MSG91_TEMPLATE_ID", "");
    const actual = await vi.importActual<typeof import("@/services/sms")>("@/services/sms");
    expect((await actual.sendEnquirySms(payload, "+918074179519")).status).toBe("SKIPPED");
  });
});
