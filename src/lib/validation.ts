import { z } from "zod";
import { normalizeIndianMobile } from "./phone";

const imageRef = z
  .string()
  .max(500)
  .refine((v) => /^https:\/\//.test(v) || /^\/(uploads|seed)\//.test(v), "Image must be an https URL or an uploaded file");

const tagList = z
  .array(z.string().trim().min(1).max(30))
  .max(20)
  .transform((a) => [...new Set(a)]);

export const enquirySchema = z.object({
  productId: z.string().trim().min(1, "Missing product").max(64),
  customerName: z
    .string()
    .trim()
    .min(2, "Enter your full name")
    .max(80, "Name is too long")
    .regex(/^[\p{L}\p{M}][\p{L}\p{M}\s.'’-]*$/u, "Name can only contain letters, spaces and . ' -"),
  customerMobile: z
    .string()
    .trim()
    .min(1, "Enter your mobile number")
    .refine((v) => normalizeIndianMobile(v) !== null, "Enter a valid 10-digit Indian mobile number (starts with 6-9)"),
  consent: z.literal(true, { errorMap: () => ({ message: "Please tick the box to share your details with the dealer" }) }),
  website: z.string().max(0).optional(), // honeypot: must stay empty
});
export type EnquiryInput = z.infer<typeof enquirySchema>;

export const productSchema = z.object({
  name: z.string().trim().min(2, "Name is required").max(120),
  description: z.string().trim().min(10, "Add a short description").max(4000),
  categoryId: z.string().trim().min(1, "Choose a category"),
  price: z.number().int().min(1).max(10_000_000).nullable().optional(),
  images: z.array(imageRef).min(1, "Add at least one image").max(10),
  sizes: tagList,
  colors: tagList,
  isAvailable: z.boolean().default(true),
  isFeatured: z.boolean().default(false),
});
export type ProductInput = z.infer<typeof productSchema>;

export const categorySchema = z.object({ name: z.string().trim().min(2, "Name is required").max(40) });

export const loginSchema = z.object({
  email: z.string().trim().email().max(200),
  password: z.string().min(1).max(200),
});

export const enquiryStatusSchema = z.object({ status: z.enum(["NEW", "CONTACTED", "CONVERTED", "CLOSED"]) });

export const productQuerySchema = z.object({
  category: z.string().trim().max(60).optional(),
  q: z.string().trim().max(80).optional(),
  sort: z.enum(["newest", "price-asc", "price-desc"]).default("newest"),
  featured: z.enum(["1", "true"]).optional(),
  availableOnly: z.enum(["1", "true"]).optional(),
  page: z.coerce.number().int().min(1).max(500).default(1),
  limit: z.coerce.number().int().min(1).max(60).default(24),
});

/** Field-level messages for forms: { customerName: "…" } */
export function fieldErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path[0]?.toString() ?? "form";
    if (!out[key]) out[key] = issue.message;
  }
  return out;
}
