import { prisma } from "@/lib/db";
import { getDealer } from "@/lib/dealer";
import { sendEnquiryEmail } from "./email";
import { sendEnquirySms } from "./sms";
import type { EnquiryPayload } from "./email-template";
import type { SendResult } from "./types";

export type Channel = "EMAIL" | "SMS";
const MAX_ATTEMPTS = 3;
const BACKOFF_MS = [1000, 3000];
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function sendOnce(channel: Channel, p: EnquiryPayload, recipient: string): Promise<SendResult> {
  try {
    return channel === "EMAIL" ? await sendEnquiryEmail(p, recipient) : await sendEnquirySms(p, recipient);
  } catch (e) {
    return { status: "FAILED", response: `Unexpected error: ${(e as Error).message}`, retryable: false };
  }
}

/** Sends one channel with retry on temporary failures and records the outcome in NotificationLog. */
export async function deliver(channel: Channel, p: EnquiryPayload, sleep: (ms: number) => Promise<unknown> = wait) {
  const dealer = getDealer();
  // If multiple admin emails are configured, notify all of them separated by commas or dealer.email
  const adminEmails = process.env.ADMIN_EMAILS || dealer.email;
  const recipient = channel === "EMAIL" ? adminEmails : dealer.phone;
  const key = { enquiryId_notificationType: { enquiryId: p.enquiryId, notificationType: channel } };

  await prisma.notificationLog.upsert({
    where: key,
    create: { enquiryId: p.enquiryId, notificationType: channel, recipient, deliveryStatus: "PENDING" },
    update: { deliveryStatus: "PENDING", recipient },
  });

  let result: SendResult = { status: "FAILED", response: "not attempted" };
  let attempts = 0;
  while (attempts < MAX_ATTEMPTS) {
    attempts++;
    result = await sendOnce(channel, p, recipient);
    if (result.status !== "FAILED" || !result.retryable || attempts === MAX_ATTEMPTS) break;
    await sleep(BACKOFF_MS[attempts - 1] ?? 3000);
  }

  await prisma.notificationLog.update({
    where: key,
    data: {
      deliveryStatus: result.status,
      providerResponse: result.response.slice(0, 1000),
      attempts: { increment: attempts },
    },
  });
  return result;
}

/** Email and SMS run independently: one failing never blocks or hides the other. */
export async function notifyDealer(p: EnquiryPayload) {
  const [email, sms] = await Promise.allSettled([deliver("EMAIL", p), deliver("SMS", p)]);
  return { email, sms };
}

/** Admin action: re-send whichever channels have not been accepted by their provider. */
export async function retryNotifications(enquiryId: string) {
  const enquiry = await prisma.enquiry.findUnique({
    where: { id: enquiryId },
    include: { notifications: true, product: { include: { category: true } } },
  });
  if (!enquiry) return null;

  const payload: EnquiryPayload = {
    enquiryId: enquiry.id,
    customerName: enquiry.customerName,
    customerMobile: enquiry.customerMobile,
    productId: enquiry.productId,
    productName: enquiry.productName,
    productCategory: enquiry.product?.category.name ?? "—",
    createdAt: enquiry.createdAt,
  };
  const pending = (["EMAIL", "SMS"] as Channel[]).filter(
    (c) => enquiry.notifications.find((n) => n.notificationType === c)?.deliveryStatus !== "SENT",
  );
  await Promise.allSettled(pending.map((c) => deliver(c, payload)));
  return pending;
}
