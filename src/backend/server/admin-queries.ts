import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";

const STATUSES = ["NEW", "CONTACTED", "CONVERTED", "CLOSED"] as const;
const PAGE_SIZE = 25;

export async function listEnquiries(opts: { q?: string; status?: string; page?: number }) {
  const where: Prisma.EnquiryWhereInput = {
    ...(opts.status && (STATUSES as readonly string[]).includes(opts.status) ? { enquiryStatus: opts.status as (typeof STATUSES)[number] } : {}),
    ...(opts.q
      ? {
          OR: [
            { customerName: { contains: opts.q, mode: "insensitive" } },
            { customerMobile: { contains: opts.q.replace(/\s/g, "") } },
            { productName: { contains: opts.q, mode: "insensitive" } },
            { id: { contains: opts.q, mode: "insensitive" } },
          ],
        }
      : {}),
  };
  const page = Math.max(1, opts.page ?? 1);
  const [enquiries, total] = await Promise.all([
    prisma.enquiry.findMany({
      where,
      orderBy: { createdAt: "desc" },
      take: PAGE_SIZE,
      skip: (page - 1) * PAGE_SIZE,
      include: { notifications: { select: { notificationType: true, deliveryStatus: true, providerResponse: true } } },
    }),
    prisma.enquiry.count({ where }),
  ]);
  return { enquiries, total, page, pageSize: PAGE_SIZE };
}

export async function dashboardStats() {
  const [totalProducts, availableProducts, totalEnquiries, newEnquiries, recent] = await Promise.all([
    prisma.product.count(),
    prisma.product.count({ where: { isAvailable: true } }),
    prisma.enquiry.count(),
    prisma.enquiry.count({ where: { enquiryStatus: "NEW" } }),
    prisma.enquiry.findMany({
      orderBy: { createdAt: "desc" },
      take: 8,
      include: { notifications: { select: { notificationType: true, deliveryStatus: true } } },
    }),
  ]);
  return { totalProducts, availableProducts, unavailableProducts: totalProducts - availableProducts, totalEnquiries, newEnquiries, recent };
}
